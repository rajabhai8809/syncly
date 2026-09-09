import mongoose from "mongoose";
import Room from "../models/Room.js";
import Song from "../models/Song.js";
import User from "../models/User.js";

const MAX_SEEK_SECONDS = 24 * 60 * 60;
const MAX_QUEUE_ITEMS = 100;
const MAX_RETRIES = 5;
const AUTO_NEXT_TOLERANCE_SECONDS = 1.5;

export const CONTROL_TYPES = new Set([
  "play",
  "pause",
  "seek",
  "song-change",
]);

export const QUEUE_ACTIONS = new Set([
  "add",
  "add-next",
  "remove",
  "move",
  "clear",
  "next",
  "previous",
]);

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function normalizeRoomCode(value) {
  return typeof value === "string" ? value.trim().toUpperCase() : "";
}

function normalizeObjectId(value) {
  const id = typeof value === "string" ? value.trim() : "";
  return mongoose.isValidObjectId(id) ? id : "";
}

function parseExpectedVersion(value) {
  if (value === undefined || value === null || value === "") return null;
  const version = Number(value);
  return Number.isInteger(version) && version >= 0 ? version : null;
}

function conflictError(code, message, expected, actual) {
  const error = new Error(message);
  error.code = code;
  error.retryable = true;
  error.expectedVersion = expected;
  error.actualVersion = actual;
  return error;
}

// Phase 5 was added after some rooms already existed. Older rooms may not
// have queueVersion/playback.version persisted yet, so version 0 must also
// match a missing field. This keeps existing rooms fully compatible.
function queueVersionFilter(version) {
  if (version === 0) {
    return {
      $or: [
        { queueVersion: 0 },
        { queueVersion: { $exists: false } },
      ],
    };
  }
  return { queueVersion: version };
}

function playbackVersionFilter(version) {
  if (version === 0) {
    return {
      $or: [
        { "playback.version": 0 },
        { "playback.version": { $exists: false } },
      ],
    };
  }
  return { "playback.version": version };
}

function roomVersionsFilter(playbackVersion, queueVersion) {
  return {
    $and: [
      playbackVersionFilter(playbackVersion),
      queueVersionFilter(queueVersion),
    ],
  };
}

export function getEffectivePosition(playback, now = Date.now()) {
  if (!playback) return 0;

  const base = Math.max(0, Number(playback.position) || 0);
  if (!playback.isPlaying || !playback.updatedAt) return base;

  const updatedAt = new Date(playback.updatedAt).getTime();
  if (!Number.isFinite(updatedAt)) return base;

  return base + Math.max(0, (now - updatedAt) / 1000);
}

function serializePlayback(playback, serverNowMs = Date.now()) {
  if (!playback) {
    return {
      songId: null,
      title: null,
      artist: null,
      artwork: null,
      duration: 0,
      position: 0,
      isPlaying: false,
      updatedAt: new Date().toISOString(),
      version: 0,
      serverNowMs,
    };
  }

  return {
    songId: playback.songId || null,
    title: playback.title || null,
    artist: playback.artist || null,
    artwork: playback.artwork || null,
    duration: Math.max(0, Number(playback.duration) || 0),
    position: Math.max(0, Number(playback.position) || 0),
    isPlaying: Boolean(playback.isPlaying),
    updatedAt: playback.updatedAt
      ? new Date(playback.updatedAt).toISOString()
      : new Date().toISOString(),
    version: Math.max(0, Number(playback.version) || 0),
    serverNowMs,
  };
}

export function serializePlaybackState(room) {
  return serializePlayback(room?.playback, Date.now());
}

function normalizeControl(payload) {
  if (!payload || typeof payload !== "object") return null;

  const type = typeof payload.type === "string"
    ? payload.type.trim().toLowerCase()
    : "";

  if (!CONTROL_TYPES.has(type)) return null;

  const expectedPlaybackVersion = parseExpectedVersion(
    payload.expectedPlaybackVersion ?? payload.playbackVersion
  );

  if (payload.expectedPlaybackVersion !== undefined && expectedPlaybackVersion === null) return null;
  if (payload.playbackVersion !== undefined && expectedPlaybackVersion === null) return null;

  if (type === "seek") {
    const position = Number(payload.position);
    if (!Number.isFinite(position) || position < 0 || position > MAX_SEEK_SECONDS) {
      return null;
    }
    return { type, position, expectedPlaybackVersion };
  }

  if (type === "song-change") {
    const songId = normalizeObjectId(payload.songId);
    if (!songId) return null;
    return { type, songId, expectedPlaybackVersion };
  }

  return { type, expectedPlaybackVersion };
}

function normalizeQueueAction(payload) {
  if (!payload || typeof payload !== "object") return null;

  const action = typeof payload.action === "string"
    ? payload.action.trim().toLowerCase()
    : "";

  if (!QUEUE_ACTIONS.has(action)) return null;

  const expectedQueueVersion = parseExpectedVersion(
    payload.expectedQueueVersion ?? payload.queueVersion
  );
  const expectedPlaybackVersion = parseExpectedVersion(
    payload.expectedPlaybackVersion ?? payload.playbackVersion
  );

  if (payload.expectedQueueVersion !== undefined && expectedQueueVersion === null) return null;
  if (payload.queueVersion !== undefined && expectedQueueVersion === null) return null;
  if (payload.expectedPlaybackVersion !== undefined && expectedPlaybackVersion === null) return null;
  if (payload.playbackVersion !== undefined && expectedPlaybackVersion === null) return null;

  if (action === "add" || action === "add-next") {
    const songId = normalizeObjectId(payload.songId);
    if (!songId) return null;
    return { action, songId, expectedQueueVersion, expectedPlaybackVersion };
  }

  if (action === "remove" || action === "move") {
    const itemId = normalizeObjectId(payload.itemId);
    if (!itemId) return null;
    if (action === "move") {
      const toIndex = Number(payload.toIndex);
      if (!Number.isInteger(toIndex) || toIndex < 0 || toIndex >= MAX_QUEUE_ITEMS) {
        return null;
      }
      return { action, itemId, toIndex, expectedQueueVersion, expectedPlaybackVersion };
    }
    return { action, itemId, expectedQueueVersion, expectedPlaybackVersion };
  }

  return {
    action,
    automatic: payload.automatic === true,
    expectedQueueVersion,
    expectedPlaybackVersion,
  };
}

async function assertRoomMember(roomCode, userId) {
  const normalizedRoomCode = normalizeRoomCode(roomCode);
  const room = await Room.findOne({
    roomCode: normalizedRoomCode,
    isActive: true,
  });

  if (!room) {
    const error = new Error("Room not found or inactive.");
    error.code = "ROOM_NOT_FOUND";
    throw error;
  }

  const isOwner = String(room.owner) === String(userId);
  const isMember = Array.isArray(room.members)
    && room.members.some((member) => String(member?.user) === String(userId));

  if (!isOwner && !isMember) {
    const error = new Error("You are not a member of this room.");
    error.code = "NOT_A_MEMBER";
    throw error;
  }

  return room;
}

async function getAvailableSong(songId) {
  const song = await Song.findOne({
    _id: songId,
    status: "active",
    visibility: "public",
  })
    .select("_id title artist artwork artworkUrl duration")
    .lean();

  if (!song) {
    const error = new Error("Song not found or unavailable.");
    error.code = "SONG_NOT_AVAILABLE";
    throw error;
  }

  return song;
}

async function serializeQueueItems(queue) {
  const items = Array.isArray(queue) ? queue : [];
  if (!items.length) return [];

  const songIds = items
    .map((item) => String(item?.songId || ""))
    .filter((id) => mongoose.isValidObjectId(id));

  const userIds = items
    .map((item) => String(item?.addedBy || ""))
    .filter((id) => mongoose.isValidObjectId(id));

  const [songs, users] = await Promise.all([
    Song.find({
      _id: { $in: songIds },
      status: "active",
      visibility: "public",
    })
      .select("_id title artist artwork artworkUrl duration")
      .lean(),
    User.find({ _id: { $in: userIds } })
      .select("_id name image email")
      .lean(),
  ]);

  const songMap = new Map(songs.map((song) => [String(song._id), song]));
  const userMap = new Map(users.map((user) => [String(user._id), user]));

  return items.map((item, index) => {
    const song = songMap.get(String(item.songId));
    const user = userMap.get(String(item.addedBy));

    return {
      id: String(item._id),
      songId: String(item.songId),
      addedBy: {
        id: String(item.addedBy),
        name: user?.name || user?.email?.split("@")[0] || "Listener",
        image: user?.image || null,
      },
      addedAt: item.addedAt ? new Date(item.addedAt).toISOString() : null,
      position: index,
      song: song
        ? {
            id: String(song._id),
            title: song.title || "Untitled",
            artist: song.artist || "Unknown artist",
            artwork: song.artwork || song.artworkUrl || null,
            duration: Math.max(0, Number(song.duration) || 0),
          }
        : null,
    };
  });
}

export async function serializeRoomQueue(room) {
  return {
    items: await serializeQueueItems(room?.queue),
    version: Math.max(0, Number(room?.queueVersion) || 0),
  };
}

async function buildNextPlayback(room, control) {
  const now = new Date();
  const current = room.playback || {};
  const currentPosition = clamp(
    getEffectivePosition(current, now.getTime()),
    0,
    Number(current.duration) > 0
      ? Number(current.duration)
      : Number.MAX_SAFE_INTEGER
  );

  if (control.type === "play") {
    return {
      songId: current.songId || null,
      title: current.title || null,
      artist: current.artist || null,
      artwork: current.artwork || null,
      duration: Math.max(0, Number(current.duration) || 0),
      position: currentPosition,
      isPlaying: true,
      updatedAt: now,
    };
  }

  if (control.type === "pause") {
    return {
      songId: current.songId || null,
      title: current.title || null,
      artist: current.artist || null,
      artwork: current.artwork || null,
      duration: Math.max(0, Number(current.duration) || 0),
      position: currentPosition,
      isPlaying: false,
      updatedAt: now,
    };
  }

  if (control.type === "seek") {
    const duration = Math.max(0, Number(current.duration) || 0);
    return {
      songId: current.songId || null,
      title: current.title || null,
      artist: current.artist || null,
      artwork: current.artwork || null,
      duration,
      position: duration > 0 ? clamp(control.position, 0, duration) : control.position,
      isPlaying: Boolean(current.isPlaying),
      updatedAt: now,
    };
  }

  const song = await getAvailableSong(control.songId);

  return {
    songId: String(song._id),
    title: song.title || "Untitled",
    artist: song.artist || "Unknown artist",
    artwork: song.artwork || song.artworkUrl || null,
    duration: Math.max(0, Number(song.duration) || 0),
    position: 0,
    isPlaying: false,
    updatedAt: now,
  };
}

export async function getAuthoritativeRoomState(roomCode) {
  const normalizedRoomCode = normalizeRoomCode(roomCode);
  const room = await Room.findOne({ roomCode: normalizedRoomCode, isActive: true })
    .select("_id roomCode playback queue queueVersion")
    .lean();
  if (!room) return null;
  return {
    roomId: String(room._id),
    roomCode: normalizedRoomCode,
    playback: serializePlayback(room.playback, Date.now()),
    queue: await serializeRoomQueue(room),
  };
}

export async function applyPlaybackControl(roomCode, userId, payload) {
  const control = normalizeControl(payload);
  if (!control) {
    const error = new Error("Invalid playback control.");
    error.code = "INVALID_PLAYBACK_CONTROL";
    throw error;
  }

  // Phase 8: every client-originated playback mutation must carry the
  // revision it was based on. This turns stale/replayed UI state into a
  // safe rejection instead of allowing an old client to overwrite newer state.
  if (control.expectedPlaybackVersion === null) {
    const error = new Error("Playback version is required for this action.");
    error.code = "PLAYBACK_VERSION_REQUIRED";
    throw error;
  }

  for (let attempt = 0; attempt < MAX_RETRIES; attempt += 1) {
    const room = await assertRoomMember(roomCode, userId);
    const currentVersion = Math.max(0, Number(room.playback?.version) || 0);

    if (control.expectedPlaybackVersion !== null && control.expectedPlaybackVersion !== currentVersion) {
      throw conflictError(
        "PLAYBACK_VERSION_CONFLICT",
        "Playback changed before your action was applied.",
        control.expectedPlaybackVersion,
        currentVersion
      );
    }

    const nextPlayback = await buildNextPlayback(room, control);

    const updated = await Room.findOneAndUpdate(
      {
        _id: room._id,
        isActive: true,
        ...playbackVersionFilter(currentVersion),
      },
      {
        $set: {
          playback: {
            ...nextPlayback,
            version: currentVersion + 1,
          },
        },
      },
      { new: true }
    ).lean();

    if (updated) {
      return {
        roomId: String(updated._id),
        roomCode: normalizeRoomCode(roomCode),
        actorId: String(userId),
        type: control.type,
        playback: serializePlayback(updated.playback, Date.now()),
      };
    }

    if (control.expectedPlaybackVersion !== null) {
      throw conflictError(
        "PLAYBACK_VERSION_CONFLICT",
        "Playback changed at the same time. Your stale action was rejected.",
        control.expectedPlaybackVersion,
        currentVersion
      );
    }
  }

  const error = new Error("Playback changed at the same time. Please retry.");
  error.code = "PLAYBACK_CONFLICT";
  throw error;
}

export async function applyQueueAction(roomCode, userId, payload) {
  const action = normalizeQueueAction(payload);
  if (!action) {
    const error = new Error("Invalid queue action.");
    error.code = "INVALID_QUEUE_ACTION";
    throw error;
  }

  // Phase 8: queue mutations must be based on an explicit queue revision.
  // Next/previous additionally require the playback revision because they
  // mutate both pieces of authoritative room state.
  if (action.expectedQueueVersion === null) {
    const error = new Error("Queue version is required for this action.");
    error.code = "QUEUE_VERSION_REQUIRED";
    throw error;
  }

  if (
    (action.action === "next" || action.action === "previous") &&
    action.expectedPlaybackVersion === null
  ) {
    const error = new Error("Playback version is required for this action.");
    error.code = "PLAYBACK_VERSION_REQUIRED";
    throw error;
  }

  for (let attempt = 0; attempt < MAX_RETRIES; attempt += 1) {
    const room = await assertRoomMember(roomCode, userId);
    const currentQueue = Array.isArray(room.queue) ? room.queue : [];
    const currentQueueVersion = Math.max(0, Number(room.queueVersion) || 0);
    const currentPlaybackVersion = Math.max(0, Number(room.playback?.version) || 0);

    if (action.expectedQueueVersion !== null && action.expectedQueueVersion !== currentQueueVersion) {
      throw conflictError(
        "QUEUE_VERSION_CONFLICT",
        "Queue changed before your action was applied.",
        action.expectedQueueVersion,
        currentQueueVersion
      );
    }

    if ((action.action === "next" || action.action === "previous") &&
        action.expectedPlaybackVersion !== null &&
        action.expectedPlaybackVersion !== currentPlaybackVersion) {
      throw conflictError(
        "PLAYBACK_VERSION_CONFLICT",
        "Playback changed before your queue action was applied.",
        action.expectedPlaybackVersion,
        currentPlaybackVersion
      );
    }

    if (action.action === "add" || action.action === "add-next") {
      if (currentQueue.length >= MAX_QUEUE_ITEMS) {
        const error = new Error("This room queue is full (100 songs max).");
        error.code = "QUEUE_FULL";
        throw error;
      }

      const song = await getAvailableSong(action.songId);
      const duplicate = currentQueue.some(
        (item) => String(item?.songId) === String(song._id)
      );

      if (duplicate) {
        const error = new Error("That song is already in the room queue.");
        error.code = "SONG_ALREADY_QUEUED";
        throw error;
      }

      const queueItem = {
        _id: new mongoose.Types.ObjectId(),
        songId: song._id,
        addedBy: new mongoose.Types.ObjectId(String(userId)),
        addedAt: new Date(),
      };

      const nextQueue = currentQueue.map((item) => item.toObject?.() || item);
      if (action.action === "add-next") {
        nextQueue.unshift(queueItem);
      } else {
        nextQueue.push(queueItem);
      }

      const updated = await Room.findOneAndUpdate(
        {
          _id: room._id,
          isActive: true,
          ...queueVersionFilter(currentQueueVersion),
        },
        {
          $set: { queue: nextQueue },
          $inc: { queueVersion: 1 },
        },
        { new: true }
      ).lean();

      if (updated) {
        return {
          roomId: String(updated._id),
          roomCode: normalizeRoomCode(roomCode),
          actorId: String(userId),
          action: action.action,
          queue: await serializeRoomQueue(updated),
        };
      }

      if (action.expectedQueueVersion !== null ||
          ((action.action === "next" || action.action === "previous") && action.expectedPlaybackVersion !== null)) {
        throw conflictError(
          action.expectedQueueVersion !== null ? "QUEUE_VERSION_CONFLICT" : "PLAYBACK_VERSION_CONFLICT",
          "Room state changed at the same time. Your stale action was rejected.",
          action.expectedQueueVersion !== null ? action.expectedQueueVersion : action.expectedPlaybackVersion,
          action.expectedQueueVersion !== null ? currentQueueVersion : currentPlaybackVersion
        );
      }
      continue;
    }

    if (action.action === "remove") {
      const nextQueue = currentQueue.filter(
        (item) => String(item?._id) !== action.itemId
      );

      if (nextQueue.length === currentQueue.length) {
        const error = new Error("Queue item not found.");
        error.code = "QUEUE_ITEM_NOT_FOUND";
        throw error;
      }

      const updated = await Room.findOneAndUpdate(
        {
          _id: room._id,
          isActive: true,
          ...queueVersionFilter(currentQueueVersion),
        },
        {
          $set: { queue: nextQueue },
          $inc: { queueVersion: 1 },
        },
        { new: true }
      ).lean();

      if (updated) {
        return {
          roomId: String(updated._id),
          roomCode: normalizeRoomCode(roomCode),
          actorId: String(userId),
          action: action.action,
          queue: await serializeRoomQueue(updated),
        };
      }

      if (action.expectedQueueVersion !== null ||
          ((action.action === "next" || action.action === "previous") && action.expectedPlaybackVersion !== null)) {
        throw conflictError(
          action.expectedQueueVersion !== null ? "QUEUE_VERSION_CONFLICT" : "PLAYBACK_VERSION_CONFLICT",
          "Room state changed at the same time. Your stale action was rejected.",
          action.expectedQueueVersion !== null ? action.expectedQueueVersion : action.expectedPlaybackVersion,
          action.expectedQueueVersion !== null ? currentQueueVersion : currentPlaybackVersion
        );
      }
      continue;
    }

    if (action.action === "move") {
      const fromIndex = currentQueue.findIndex(
        (item) => String(item?._id) === action.itemId
      );

      if (fromIndex < 0) {
        const error = new Error("Queue item not found.");
        error.code = "QUEUE_ITEM_NOT_FOUND";
        throw error;
      }

      const nextQueue = currentQueue.map((item) => item.toObject?.() || item);
      const [moved] = nextQueue.splice(fromIndex, 1);
      const safeIndex = Math.min(action.toIndex, nextQueue.length);
      nextQueue.splice(safeIndex, 0, moved);

      const updated = await Room.findOneAndUpdate(
        {
          _id: room._id,
          isActive: true,
          ...queueVersionFilter(currentQueueVersion),
        },
        {
          $set: { queue: nextQueue },
          $inc: { queueVersion: 1 },
        },
        { new: true }
      ).lean();

      if (updated) {
        return {
          roomId: String(updated._id),
          roomCode: normalizeRoomCode(roomCode),
          actorId: String(userId),
          action: action.action,
          queue: await serializeRoomQueue(updated),
        };
      }

      if (action.expectedQueueVersion !== null ||
          ((action.action === "next" || action.action === "previous") && action.expectedPlaybackVersion !== null)) {
        throw conflictError(
          action.expectedQueueVersion !== null ? "QUEUE_VERSION_CONFLICT" : "PLAYBACK_VERSION_CONFLICT",
          "Room state changed at the same time. Your stale action was rejected.",
          action.expectedQueueVersion !== null ? action.expectedQueueVersion : action.expectedPlaybackVersion,
          action.expectedQueueVersion !== null ? currentQueueVersion : currentPlaybackVersion
        );
      }
      continue;
    }

    if (action.action === "clear") {
      if (!currentQueue.length) {
        return {
          roomId: String(room._id),
          roomCode: normalizeRoomCode(roomCode),
          actorId: String(userId),
          action: action.action,
          queue: await serializeRoomQueue(room),
        };
      }

      const updated = await Room.findOneAndUpdate(
        {
          _id: room._id,
          isActive: true,
          ...queueVersionFilter(currentQueueVersion),
        },
        {
          $set: { queue: [] },
          $inc: { queueVersion: 1 },
        },
        { new: true }
      ).lean();

      if (updated) {
        return {
          roomId: String(updated._id),
          roomCode: normalizeRoomCode(roomCode),
          actorId: String(userId),
          action: action.action,
          queue: await serializeRoomQueue(updated),
        };
      }

      if (action.expectedQueueVersion !== null ||
          ((action.action === "next" || action.action === "previous") && action.expectedPlaybackVersion !== null)) {
        throw conflictError(
          action.expectedQueueVersion !== null ? "QUEUE_VERSION_CONFLICT" : "PLAYBACK_VERSION_CONFLICT",
          "Room state changed at the same time. Your stale action was rejected.",
          action.expectedQueueVersion !== null ? action.expectedQueueVersion : action.expectedPlaybackVersion,
          action.expectedQueueVersion !== null ? currentQueueVersion : currentPlaybackVersion
        );
      }
      continue;
    }

    if (action.action === "previous") {
      const current = room.playback || {};
      const currentPosition = clamp(
        getEffectivePosition(current),
        0,
        Number(current.duration) > 0 ? Number(current.duration) : Number.MAX_SAFE_INTEGER
      );

      const now = new Date();
      const currentPlayback = {
        songId: current.songId || null,
        title: current.title || null,
        artist: current.artist || null,
        artwork: current.artwork || null,
        duration: Math.max(0, Number(current.duration) || 0),
        // Phase 5 does not yet persist playback history. Until history is
        // introduced, Previous means “restart the current track”.
        position: 0,
        isPlaying: Boolean(current.isPlaying),
        updatedAt: now,
        version: Math.max(0, Number(current.version) || 0) + 1,
      };

      const updated = await Room.findOneAndUpdate(
        {
          _id: room._id,
          isActive: true,
          ...roomVersionsFilter(
            Math.max(0, Number(room.playback?.version) || 0),
            currentQueueVersion
          ),
        },
        {
          $set: { playback: currentPlayback },
        },
        { new: true }
      ).lean();

      if (updated) {
        return {
          roomId: String(updated._id),
          roomCode: normalizeRoomCode(roomCode),
          actorId: String(userId),
          action: action.action,
          playback: serializePlayback(updated.playback, Date.now()),
          queue: await serializeRoomQueue(updated),
        };
      }

      if (action.expectedQueueVersion !== null ||
          ((action.action === "next" || action.action === "previous") && action.expectedPlaybackVersion !== null)) {
        throw conflictError(
          action.expectedQueueVersion !== null ? "QUEUE_VERSION_CONFLICT" : "PLAYBACK_VERSION_CONFLICT",
          "Room state changed at the same time. Your stale action was rejected.",
          action.expectedQueueVersion !== null ? action.expectedQueueVersion : action.expectedPlaybackVersion,
          action.expectedQueueVersion !== null ? currentQueueVersion : currentPlaybackVersion
        );
      }
      continue;
    }

    // "next" handles both the user pressing Next and the audio element's
    // ended event. The queue itself is consumed atomically, so if several
    // clients report ended at once only one client can win the transition.
    if (action.action === "next") {
      const current = room.playback || {};
      const currentDuration = Math.max(0, Number(current.duration) || 0);
      const currentPosition = getEffectivePosition(current);

      if (action.automatic) {
        if (!current.songId || currentDuration <= 0) {
          const error = new Error("Automatic next is unavailable for this track.");
          error.code = "AUTO_NEXT_NOT_READY";
          throw error;
        }

        if (currentPosition < Math.max(0, currentDuration - AUTO_NEXT_TOLERANCE_SECONDS)) {
          const error = new Error("The current song has not finished yet.");
          error.code = "SONG_NOT_FINISHED";
          throw error;
        }
      }

      const availableQueue = [...currentQueue];
      let nextItem = null;
      let nextSong = null;

      while (availableQueue.length) {
        const candidate = availableQueue.shift();
        try {
          nextSong = await getAvailableSong(String(candidate.songId));
          nextItem = candidate;
          break;
        } catch (error) {
          if (error?.code !== "SONG_NOT_AVAILABLE") throw error;
        }
      }

      if (!nextItem || !nextSong) {
        const now = new Date();
        const stoppedPlayback = {
          songId: current.songId || null,
          title: current.title || null,
          artist: current.artist || null,
          artwork: current.artwork || null,
          duration: currentDuration,
          position: currentDuration > 0 ? currentDuration : Math.max(0, currentPosition),
          isPlaying: false,
          updatedAt: now,
          version: Math.max(0, Number(current.version) || 0) + 1,
        };

        const updated = await Room.findOneAndUpdate(
          {
            _id: room._id,
            isActive: true,
            ...roomVersionsFilter(
              Math.max(0, Number(current.version) || 0),
              currentQueueVersion
            ),
          },
          {
            $set: { playback: stoppedPlayback, queue: availableQueue },
            $inc: { queueVersion: availableQueue.length === currentQueue.length ? 0 : 1 },
          },
          { new: true }
        ).lean();

        if (updated) {
          return {
            roomId: String(updated._id),
            roomCode: normalizeRoomCode(roomCode),
            actorId: String(userId),
            action: action.action,
            playback: serializePlayback(updated.playback, Date.now()),
            queue: await serializeRoomQueue(updated),
            exhausted: true,
          };
        }

        continue;
      }

      const now = new Date();
      const currentPlaying = Boolean(current.isPlaying);
      const nextPlayback = {
        songId: String(nextSong._id),
        title: nextSong.title || "Untitled",
        artist: nextSong.artist || "Unknown artist",
        artwork: nextSong.artwork || nextSong.artworkUrl || null,
        duration: Math.max(0, Number(nextSong.duration) || 0),
        position: 0,
        isPlaying: action.automatic ? true : currentPlaying,
        updatedAt: now,
        version: Math.max(0, Number(current.version) || 0) + 1,
      };

      const updated = await Room.findOneAndUpdate(
        {
          _id: room._id,
          isActive: true,
          ...roomVersionsFilter(
            Math.max(0, Number(current.version) || 0),
            currentQueueVersion
          ),
        },
        {
          $set: {
            playback: nextPlayback,
            queue: availableQueue,
          },
          $inc: { queueVersion: 1 },
        },
        { new: true }
      ).lean();

      if (updated) {
        return {
          roomId: String(updated._id),
          roomCode: normalizeRoomCode(roomCode),
          actorId: String(userId),
          action: action.action,
          playback: serializePlayback(updated.playback, Date.now()),
          queue: await serializeRoomQueue(updated),
          consumedItemId: String(nextItem._id),
        };
      }
    }
  }

  const error = new Error("Room queue changed at the same time. Please retry.");
  error.code = "QUEUE_CONFLICT";
  throw error;
}