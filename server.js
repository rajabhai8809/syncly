if (process.argv.includes("--production")) {
  process.env.NODE_ENV = "production";
}

const { createServer } = require("http");
const next = require("next");
const { Server } = require("socket.io");

const dev = process.env.NODE_ENV !== "production";
const hostname = "0.0.0.0";
const port = Number(process.env.PORT) || 3000;
const ROOM_CODE_PATTERN = /^[A-Z2-9]{8}$/;
const MAX_SOCKET_ROOMS_PER_CONNECTION = 5;

// Phase 8 security limits. These are intentionally conservative for the
// realtime layer and require no external dependency.
const RATE_LIMITS = {
  join: { max: 12, windowMs: 10_000 },
  control: { max: 40, windowMs: 10_000 },
  queue: { max: 40, windowMs: 10_000 },
  leave: { max: 12, windowMs: 10_000 },
  clock: { max: 8, windowMs: 30_000 },
};

const MAX_ROOM_NAME_LENGTH = 100;
const MAX_SOCKET_PAYLOAD_BYTES = 64 * 1024;

function getAllowedSocketOrigins() {
  return String(
    process.env.SYNCly_ALLOWED_ORIGINS ||
    process.env.NEXT_PUBLIC_APP_URL ||
    ""
  )
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);
}

const ALLOWED_SOCKET_ORIGINS = getAllowedSocketOrigins();

function isAllowedOrigin(origin) {
  if (!origin) return true;

  // Local development often uses localhost or a LAN IP. Keep development
  // friction-free; production must explicitly allow the public origin.
  if (dev) return true;

  return ALLOWED_SOCKET_ORIGINS.includes(origin);
}


function rateLimit(socket, bucket) {
  const config = RATE_LIMITS[bucket];
  if (!config) return { allowed: true, retryAfterMs: 0 };

  const now = Date.now();
  const userId = String(socket.data.user?.id || socket.id);
  const userKey = `${userId}:${bucket}`;
  const current = userRateLimits.get(userKey);

  if (!current || now - current.startedAt >= config.windowMs) {
    userRateLimits.set(userKey, { startedAt: now, count: 1 });
    return { allowed: true, retryAfterMs: 0 };
  }

  if (current.count >= config.max) {
    return {
      allowed: false,
      retryAfterMs: Math.max(250, config.windowMs - (now - current.startedAt)),
    };
  }

  current.count += 1;
  return { allowed: true, retryAfterMs: 0 };
}


function rejectRateLimit(socket, ack, bucket) {
  const result = rateLimit(socket, bucket);
  if (result.allowed) return false;

  if (typeof ack === "function") {
    ack({
      success: false,
      code: "RATE_LIMITED",
      message: "Too many requests. Please slow down and try again.",
      retryAfterMs: result.retryAfterMs,
    });
  }

  console.warn("SOCKET_RATE_LIMITED:", {
    socketId: socket.id,
    userId: socket.data.user?.id,
    bucket,
    retryAfterMs: result.retryAfterMs,
  });
  return true;
}

function safeAck(ack, payload) {
  if (typeof ack === "function") ack(payload);
}

// Phase 7: process-local presence metadata. Durable membership remains in MongoDB;
// Socket.IO determines who is currently connected to each room.
const presenceVersions = new Map();
const lastSeenByRoomUser = new Map();
const userRateLimits = new Map();

const app = next({ dev, hostname, port });
const handle = app.getRequestHandler();

app.prepare().then(async () => {
  const { authenticateSocket } = await import("./lib/socketAuth.mjs");
  const { default: Room } = await import("./models/Room.js");
  const { default: User } = await import("./models/User.js");
  const {
    applyPlaybackControl,
    applyQueueAction,
    serializePlaybackState,
    serializeRoomQueue,
    getAuthoritativeRoomState,
  } = await import("./lib/roomPlayback.js");

  // Create the HTTP server first without attaching Next.js as the first
  // request listener. Socket.IO/Engine.IO must receive /socket.io requests
  // before Next.js can handle application routes.
  const httpServer = createServer();

  const io = new Server(httpServer, {
    path: "/socket.io/",
    cors: {
      origin(origin, callback) {
        if (isAllowedOrigin(origin)) return callback(null, true);
        return callback(new Error("SOCKET_ORIGIN_NOT_ALLOWED"));
      },
      credentials: true,
    },
    maxHttpBufferSize: MAX_SOCKET_PAYLOAD_BYTES,
  });

  // Attach Next.js after Socket.IO so Engine.IO owns /socket.io/* requests.
  httpServer.on("request", (req, res) => {
    if (req.url?.startsWith("/socket.io/")) return;
    return handle(req, res);
  });

  // Extra diagnostics for Engine.IO handshake/session errors.
  io.engine.on("connection_error", (error) => {
    console.error("ENGINE_IO_CONNECTION_ERROR:", {
      code: error?.code,
      message: error?.message,
      context: error?.context || null,
    });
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
      socket.data.rateLimits = new Map();
      socket.data.connectedAt = Date.now();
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

  function validateRoomMutationPayload(payload) {
    if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
      return { ok: false, code: "INVALID_PAYLOAD", message: "Invalid request payload." };
    }

    const roomCode = typeof payload.roomCode === "string"
      ? payload.roomCode.trim().toUpperCase()
      : "";

    if (!ROOM_CODE_PATTERN.test(roomCode)) {
      return { ok: false, code: "INVALID_ROOM_CODE", message: "Invalid room code." };
    }

    return { ok: true, roomCode };
  }

  function getPresenceVersion(roomCode) {
    const nextVersion = (Number(presenceVersions.get(roomCode)) || 0) + 1;
    presenceVersions.set(roomCode, nextVersion);
    return nextVersion;
  }

  function getLastSeenKey(roomCode, userId) {
    return `${roomCode}:${String(userId)}`;
  }

  async function buildRoomPresence(roomCode) {
    const room = await Room.findOne({ roomCode, isActive: true })
      .select("owner members capacity")
      .lean();

    if (!room) return null;

    const roomName = `room:${roomCode}`;
    const socketIds = Array.from(io.sockets.adapter.rooms.get(roomName) || []);
    const connectedByUser = new Map();

    for (const socketId of socketIds) {
      const roomSocket = io.sockets.sockets.get(socketId);
      const uid = roomSocket?.data?.user?.id;
      if (!uid) continue;
      const key = String(uid);
      connectedByUser.set(key, (connectedByUser.get(key) || 0) + 1);
    }

    const durableMembers = Array.isArray(room.members) ? room.members : [];
    const memberMap = new Map();

    for (const member of durableMembers) {
      const id = String(member?.user || "");
      if (!id) continue;
      memberMap.set(id, {
        id,
        joinedAt: member.joinedAt || null,
        isOwner: String(room.owner) === id,
      });
    }

    const ownerId = String(room.owner || "");
    if (ownerId && !memberMap.has(ownerId)) {
      memberMap.set(ownerId, {
        id: ownerId,
        joinedAt: null,
        isOwner: true,
      });
    }

    const memberIds = Array.from(memberMap.keys());
    const users = memberIds.length
      ? await User.find({ _id: { $in: memberIds }, isActive: true })
          .select("_id name image")
          .lean()
      : [];

    const userMap = new Map(users.map((user) => [String(user._id), user]));

    const members = memberIds.map((id) => {
      const member = memberMap.get(id);
      const user = userMap.get(id);
      const socketCount = Number(connectedByUser.get(id) || 0);
      const online = socketCount > 0;
      const lastSeenAt = lastSeenByRoomUser.get(getLastSeenKey(roomCode, id)) || null;

      return {
        id,
        name: user?.name || "Listener",
        image: user?.image || null,
        joinedAt: member.joinedAt,
        isOwner: Boolean(member.isOwner),
        online,
        socketCount,
        lastSeenAt,
      };
    });

    const onlineCount = members.filter((member) => member.online).length;

    return {
      roomCode,
      version: getPresenceVersion(roomCode),
      members,
      onlineCount,
      listeningCount: onlineCount,
      capacity: Number(room.capacity) || 0,
      serverTimeMs: Date.now(),
    };
  }

  async function broadcastPresence(roomCode) {
    const presence = await buildRoomPresence(roomCode);
    if (!presence) return null;

    io.to(`room:${roomCode}`).emit("room:presence", presence);
    return presence;
  }

  async function sendRoomSnapshot(socket, roomCode, room, roomSize, ack) {
    const playback = serializePlaybackState(room);
    const queue = await serializeRoomQueue(room);
    const presence = await buildRoomPresence(roomCode);

    socket.emit("room:state", {
      roomCode,
      playback,
      queue,
      presence,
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
        presence,
      });
    }
  }

  async function respondWithConflict(ack, roomCode, error) {
    let snapshot = null;
    try {
      snapshot = await getAuthoritativeRoomState(roomCode);
    } catch (snapshotError) {
      console.error("SOCKET_CONFLICT_SNAPSHOT_ERROR:", snapshotError);
    }

    if (typeof ack === "function") {
      ack({
        success: false,
        conflict: true,
        retryable: true,
        code: error?.code || "STATE_CONFLICT",
        message: error?.message || "Room state changed. Your action was rejected.",
        roomCode,
        playback: snapshot?.playback || null,
        queue: snapshot?.queue || null,
        serverTimeMs: Date.now(),
      });
    }
  }

  async function joinRoom(socket, rawRoomCode, ack) {
    if (rejectRateLimit(socket, ack, "join")) return;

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

      lastSeenByRoomUser.delete(getLastSeenKey(roomCode, socket.data.user.id));
      const roomSize = io.sockets.adapter.rooms.get(roomName)?.size || 0;
      await sendRoomSnapshot(socket, roomCode, authorization.room, roomSize, ack);
      await broadcastPresence(roomCode);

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
      if (rejectRateLimit(socket, ack, "clock")) return;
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
      if (rejectRateLimit(socket, ack, "control")) return;
      const respond = (result) => {
        if (typeof ack === "function") ack(result);
      };
      let roomCode = "";

      try {
        const validation = validateRoomMutationPayload(payload);
        roomCode = validation.roomCode;

        if (!validation.ok) {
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
        if (error?.retryable || error?.code === "PLAYBACK_CONFLICT") {
          await respondWithConflict(ack, roomCode, error);
        } else {
          respond({
            success: false,
            code: error?.code || "PLAYBACK_CONTROL_FAILED",
            message: error?.message || "Unable to update playback.",
          });
        }
      }
    });

    socket.on("room:queue", async (payload, ack) => {
      if (rejectRateLimit(socket, ack, "queue")) return;
      const respond = (result) => {
        if (typeof ack === "function") ack(result);
      };
      let roomCode = "";

      try {
        const validation = validateRoomMutationPayload(payload);
        roomCode = validation.roomCode;

        if (!validation.ok) {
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

        if (error?.retryable || error?.code === "QUEUE_CONFLICT" || error?.code === "PLAYBACK_CONFLICT") {
          await respondWithConflict(ack, roomCode, error);
        } else {
          respond({
            success: false,
            code: error?.code || "QUEUE_ACTION_FAILED",
            message: error?.message || "Unable to update the room queue.",
          });
        }
      }
    });

    socket.on("leave-room", async (roomCode, ack) => {
      if (rejectRateLimit(socket, ack, "leave")) return;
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

      const roomName = `room:${normalized}`;
      const remainingSocketIds = Array.from(io.sockets.adapter.rooms.get(roomName) || []);
      const sameUserStillPresent = remainingSocketIds.some((socketId) => {
        const roomSocket = io.sockets.sockets.get(socketId);
        return String(roomSocket?.data?.user?.id || "") === String(userId);
      });
      if (!sameUserStillPresent) {
        lastSeenByRoomUser.set(getLastSeenKey(normalized, userId), new Date().toISOString());
      }

      respond({ success: true, roomCode: normalized });
      await broadcastPresence(normalized);

      console.log("SOCKET_ROOM_LEFT:", {
        socketId: socket.id,
        userId,
        roomCode: normalized,
      });
    });

    socket.on("disconnect", async (reason) => {
      const disconnectedRooms = Array.from(socket.data.roomCodes || []);

      for (const roomCode of disconnectedRooms) {
        const roomName = `room:${roomCode}`;
        const remainingSocketIds = Array.from(io.sockets.adapter.rooms.get(roomName) || []);
        const sameUserStillPresent = remainingSocketIds.some((socketId) => {
          const roomSocket = io.sockets.sockets.get(socketId);
          return String(roomSocket?.data?.user?.id || "") === String(userId);
        });

        if (!sameUserStillPresent) {
          lastSeenByRoomUser.set(getLastSeenKey(roomCode, userId), new Date().toISOString());
        }

        try {
          await broadcastPresence(roomCode);
        } catch (error) {
          console.error("SOCKET_PRESENCE_BROADCAST_ERROR:", { roomCode, userId, error });
        }
      }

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