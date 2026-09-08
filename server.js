const { createServer } = require("http");
const next = require("next");
const { Server } = require("socket.io");

const dev = process.env.NODE_ENV !== "production";
const hostname = "0.0.0.0";
const port = Number(process.env.PORT) || 3000;
const ROOM_CODE_PATTERN = /^[A-Z2-9]{8}$/;
const MAX_SOCKET_ROOMS_PER_CONNECTION = 5;

const app = next({ dev, hostname, port });
const handle = app.getRequestHandler();

app.prepare().then(async () => {
  const { authenticateSocket } = await import("./lib/socketAuth.js");
  const { default: Room } = await import("./models/Room.js");
  const {
    applyPlaybackControl,
    applyQueueAction,
    serializePlaybackState,
    serializeRoomQueue,
  } = await import("./lib/roomPlayback.js");

  const httpServer = createServer((req, res) => handle(req, res));

  const io = new Server(httpServer, {
    cors: { origin: true, credentials: true },
    maxHttpBufferSize: 1e6,
  });

  globalThis.io = io;
  console.log("SOCKET.IO_INITIALIZED");

  io.use(async (socket, next) => {
    try {
      const result = await authenticateSocket(socket);
      if (!result.authenticated || !result.user?.id) {
        const error = new Error(result.message || "Authentication required.");
        error.data = { code: result.code || "AUTHENTICATION_REQUIRED" };
        console.warn("SOCKET_AUTH_REJECTED:", {
          socketId: socket.id,
          code: error.data.code,
        });
        return next(error);
      }

      socket.data.user = Object.freeze({
        id: result.user.id,
        name: result.user.name || "",
        email: result.user.email || "",
        image: result.user.image || null,
      });
      socket.data.roomCodes = new Set();
      next();
    } catch (error) {
      console.error("SOCKET_AUTH_MIDDLEWARE_ERROR:", error);
      const authError = new Error("Unable to authenticate Socket.IO connection.");
      authError.data = { code: "AUTHENTICATION_FAILED" };
      next(authError);
    }
  });

  async function authorizeRoom(socket, roomCode) {
    const room = await Room.findOne({
      roomCode,
      isActive: true,
    })
      .select("_id owner members capacity isActive playback queue queueVersion")
      .lean();

    if (!room) {
      return {
        ok: false,
        code: "ROOM_NOT_FOUND",
        message: "Room not found or no longer active.",
      };
    }

    const userId = socket.data.user.id;
    const isOwner = String(room.owner) === String(userId);
    const isMember = Array.isArray(room.members)
      && room.members.some((member) => String(member?.user) === String(userId));

    if (!isOwner && !isMember) {
      return {
        ok: false,
        code: "NOT_A_MEMBER",
        message: "You are not authorized to join this room.",
      };
    }

    return { ok: true, room };
  }

  async function sendRoomSnapshot(socket, roomCode, room, roomSize, ack) {
    const playback = serializePlaybackState(room);
    const queue = await serializeRoomQueue(room);

    socket.emit("room:state", {
      roomCode,
      playback,
      queue,
      roomSize,
      serverTime: new Date().toISOString(),
    });

    if (typeof ack === "function") {
      ack({
        success: true,
        roomCode,
        roomSize,
        userId: socket.data.user.id,
        playback,
        queue,
      });
    }
  }

  async function joinRoom(socket, rawRoomCode, ack) {
    const respond = (payload) => {
      if (typeof ack === "function") ack(payload);
    };

    if (
      typeof rawRoomCode !== "string" ||
      !ROOM_CODE_PATTERN.test(rawRoomCode.trim().toUpperCase())
    ) {
      respond({
        success: false,
        code: "INVALID_ROOM_CODE",
        message: "Invalid room code.",
      });
      return;
    }

    const roomCode = rawRoomCode.trim().toUpperCase();

    if (
      !socket.data.roomCodes.has(roomCode) &&
      socket.data.roomCodes.size >= MAX_SOCKET_ROOMS_PER_CONNECTION
    ) {
      respond({
        success: false,
        code: "ROOM_LIMIT_REACHED",
        message: "This connection has reached its active room limit.",
      });
      return;
    }

    try {
      const authorization = await authorizeRoom(socket, roomCode);
      if (!authorization.ok) {
        respond({
          success: false,
          code: authorization.code,
          message: authorization.message,
        });
        return;
      }

      const roomName = `room:${roomCode}`;
      const alreadyJoined = socket.data.roomCodes.has(roomCode);

      if (!alreadyJoined) {
        const connectedCount = io.sockets.adapter.rooms.get(roomName)?.size || 0;
        const capacity = Number(authorization.room.capacity) || 0;

        if (capacity > 0 && connectedCount >= capacity) {
          respond({
            success: false,
            code: "ROOM_SOCKET_CAPACITY_REACHED",
            message: "This room is currently full.",
          });
          return;
        }

        await socket.join(roomName);
        socket.data.roomCodes.add(roomCode);
      }

      const roomSize = io.sockets.adapter.rooms.get(roomName)?.size || 0;
      await sendRoomSnapshot(socket, roomCode, authorization.room, roomSize, ack);

      console.log("SOCKET_ROOM_JOINED:", {
        socketId: socket.id,
        userId: socket.data.user.id,
        roomCode,
        roomSize,
        playbackVersion: Number(authorization.room.playback?.version) || 0,
        queueVersion: Number(authorization.room.queueVersion) || 0,
      });
    } catch (error) {
      console.error("SOCKET_JOIN_ROOM_ERROR:", error);
      respond({
        success: false,
        code: "ROOM_JOIN_FAILED",
        message: "Unable to join the room right now.",
      });
    }
  }

  function broadcastPlayback(roomCode, result) {
    io.to(`room:${roomCode}`).emit("room:playback", {
      roomCode,
      playback: result.playback,
      actorId: result.actorId,
      type: result.type || null,
      action: result.action || null,
      serverTime: new Date().toISOString(),
      serverTimeMs: Date.now(),
    });
  }

  function broadcastQueue(roomCode, result) {
    io.to(`room:${roomCode}`).emit("room:queue", {
      roomCode,
      queue: result.queue,
      actorId: result.actorId,
      action: result.action,
      serverTime: new Date().toISOString(),
      serverTimeMs: Date.now(),
    });
  }

  io.on("connection", (socket) => {
    const userId = socket.data.user.id;
    console.log("SOCKET_AUTHENTICATED:", { socketId: socket.id, userId });

    socket.on("clock:sync", (payload, ack) => {
      const clientSentAt = Number(payload?.clientSentAt);
      const serverTimeMs = Date.now();

      if (!Number.isFinite(clientSentAt)) {
        if (typeof ack === "function") {
          ack({
            success: false,
            code: "INVALID_CLOCK_SYNC",
            serverTimeMs,
          });
        }
        return;
      }

      if (typeof ack === "function") {
        ack({
          success: true,
          clientSentAt,
          serverTimeMs,
        });
      }
    });

    socket.on("join-room", (roomCode, ack) => joinRoom(socket, roomCode, ack));

    socket.on("room:control", async (payload, ack) => {
      const respond = (result) => {
        if (typeof ack === "function") ack(result);
      };

      try {
        const roomCode = typeof payload?.roomCode === "string"
          ? payload.roomCode.trim().toUpperCase()
          : "";

        if (!ROOM_CODE_PATTERN.test(roomCode)) {
          respond({
            success: false,
            code: "INVALID_ROOM_CODE",
            message: "Invalid room code.",
          });
          return;
        }

        if (!socket.data.roomCodes.has(roomCode)) {
          respond({
            success: false,
            code: "SOCKET_NOT_IN_ROOM",
            message: "Join the room before controlling playback.",
          });
          return;
        }

        const result = await applyPlaybackControl(roomCode, userId, payload);
        broadcastPlayback(roomCode, result);

        respond({
          success: true,
          roomCode,
          type: result.type,
          playback: result.playback,
        });

        console.log("SOCKET_PLAYBACK_UPDATED:", {
          roomCode,
          userId,
          type: result.type,
          version: result.playback.version,
        });
      } catch (error) {
        console.error("SOCKET_PLAYBACK_CONTROL_ERROR:", {
          socketId: socket.id,
          userId,
          error,
        });
        respond({
          success: false,
          code: error?.code || "PLAYBACK_CONTROL_FAILED",
          message: error?.message || "Unable to update playback.",
        });
      }
    });

    socket.on("room:queue", async (payload, ack) => {
      const respond = (result) => {
        if (typeof ack === "function") ack(result);
      };

      try {
        const roomCode = typeof payload?.roomCode === "string"
          ? payload.roomCode.trim().toUpperCase()
          : "";

        if (!ROOM_CODE_PATTERN.test(roomCode)) {
          respond({
            success: false,
            code: "INVALID_ROOM_CODE",
            message: "Invalid room code.",
          });
          return;
        }

        if (!socket.data.roomCodes.has(roomCode)) {
          respond({
            success: false,
            code: "SOCKET_NOT_IN_ROOM",
            message: "Join the room before changing the queue.",
          });
          return;
        }

        const result = await applyQueueAction(roomCode, userId, payload);

        if (result.playback) {
          broadcastPlayback(roomCode, result);
        }

        broadcastQueue(roomCode, result);

        respond({
          success: true,
          roomCode,
          action: result.action,
          playback: result.playback || null,
          queue: result.queue,
          exhausted: Boolean(result.exhausted),
        });

        console.log("SOCKET_QUEUE_UPDATED:", {
          roomCode,
          userId,
          action: result.action,
          queueVersion: result.queue?.version,
          playbackVersion: result.playback?.version || null,
        });
      } catch (error) {
        console.error("SOCKET_QUEUE_ACTION_ERROR:", {
          socketId: socket.id,
          userId,
          error,
        });

        respond({
          success: false,
          code: error?.code || "QUEUE_ACTION_FAILED",
          message: error?.message || "Unable to update the room queue.",
        });
      }
    });

    socket.on("leave-room", async (roomCode, ack) => {
      const respond = (payload) => {
        if (typeof ack === "function") ack(payload);
      };

      if (
        typeof roomCode !== "string" ||
        !ROOM_CODE_PATTERN.test(roomCode.trim().toUpperCase())
      ) {
        respond({ success: false, code: "INVALID_ROOM_CODE" });
        return;
      }

      const normalized = roomCode.trim().toUpperCase();
      if (!socket.data.roomCodes.has(normalized)) {
        respond({
          success: false,
          code: "SOCKET_NOT_IN_ROOM",
          message: "This connection is not in that room.",
        });
        return;
      }

      await socket.leave(`room:${normalized}`);
      socket.data.roomCodes.delete(normalized);
      respond({ success: true, roomCode: normalized });

      console.log("SOCKET_ROOM_LEFT:", {
        socketId: socket.id,
        userId,
        roomCode: normalized,
      });
    });

    socket.on("disconnect", (reason) => {
      console.log("SOCKET_DISCONNECTED:", {
        socketId: socket.id,
        userId,
        reason,
      });
    });

    socket.on("error", (error) => {
      console.error("SOCKET_ERROR:", {
        socketId: socket.id,
        userId,
        error,
      });
    });
  });

  httpServer.listen(port, hostname, () => {
    console.log(`> Syncly ready on http://${hostname}:${port}`);
    console.log(`> Socket.IO ready on port ${port}`);
  });
});