import mongoose from "mongoose";

/*
 * Syncly Room — authoritative playback model.
 *
 * Rules:
 * - MongoDB stores the durable room state.
 * - Socket.IO will distribute validated state changes in real time.
 * - Playback position is stored in seconds.
 * - updatedAt is the server timestamp for the last authoritative
 *   playback mutation.
 * - version increases on every authoritative playback mutation.
 * - The client must never treat its local player state as the source
 *   of truth.
 */

const memberSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    joinedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    _id: false,
  }
);

const playbackSchema = new mongoose.Schema(
  {
    /*
     * String is intentionally kept for compatibility with the
     * existing Syncly room implementation and API responses.
     */
    songId: {
      type: String,
      default: null,
      trim: true,
      maxlength: 100,
    },

    /*
     * Snapshot metadata lets the room render the current track
     * without trusting client-provided song details.
     *
     * These values are written by the server after validating
     * the real Song document.
     */
    title: {
      type: String,
      default: null,
      trim: true,
      maxlength: 150,
    },

    artist: {
      type: String,
      default: null,
      trim: true,
      maxlength: 150,
    },

    artwork: {
      type: String,
      default: null,
      trim: true,
      maxlength: 2000,
    },

    /*
     * Duration is stored in seconds to match the current
     * HTMLAudioElement/player architecture.
     */
    duration: {
      type: Number,
      default: 0,
      min: 0,
    },

    /*
     * Position is the last authoritative position at updatedAt.
     * If isPlaying=true, effective position is:
     *
     * position + (serverNow - updatedAt)
     *
     * The server will clamp it to duration when applying
     * playback commands.
     */
    position: {
      type: Number,
      default: 0,
      min: 0,
    },

    isPlaying: {
      type: Boolean,
      default: false,
    },

    /*
     * Server timestamp of the last authoritative playback update.
     */
    updatedAt: {
      type: Date,
      default: Date.now,
    },

    /*
     * Monotonically increasing playback revision.
     * Every accepted playback mutation increments this.
     */
    version: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  {
    _id: false,
  }
);

const queueItemSchema = new mongoose.Schema(
  {
    /*
     * References the real Song document.
     * We keep the reference rather than copying the audio/storage data.
     */
    songId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Song",
      required: true,
    },

    /*
     * User who added the song.
     * Authorization will be checked from the room membership
     * and the authenticated session on the server.
     */
    addedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    addedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    _id: true,
  }
);

const roomSchema = new mongoose.Schema(
  {
    // ========================================
    // ROOM IDENTITY
    // ========================================

    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 100,
    },

    roomCode: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
      minlength: 8,
      maxlength: 8,
      index: true,
    },

    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    // ========================================
    // MEMBERS
    // ========================================

    members: {
      type: [memberSchema],
      default: [],
    },

    capacity: {
      type: Number,
      required: true,
      default: 10,
      min: 2,
      max: 100,
    },

    // ========================================
    // ROOM STATE
    // ========================================

    isPrivate: {
      type: Boolean,
      default: true,
    },

    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },

    // ========================================
    // AUTHORITATIVE PLAYBACK
    // ========================================

    /*
     * This object is the durable source of truth for the
     * currently selected track and its playback state.
     */
    playback: {
      type: playbackSchema,
      default: () => ({}),
    },

    // ========================================
    // ROOM QUEUE
    // ========================================

    /*
     * Ordered queue owned by the room.
     *
     * Queue mutations will be handled server-side in the
     * realtime phase. The array order is authoritative.
     */
    queue: {
      type: [queueItemSchema],
      default: [],
      validate: {
        validator(value) {
          return Array.isArray(value) && value.length <= 100;
        },
        message: "Room queue cannot contain more than 100 songs.",
      },
    },
  },
  {
    timestamps: true,
  }
);

// ============================================
// INDEXES
// ============================================

roomSchema.index({
  owner: 1,
  isActive: 1,
  updatedAt: -1,
});

roomSchema.index({
  "members.user": 1,
  isActive: 1,
});

roomSchema.index({
  isActive: 1,
  isPrivate: 1,
  updatedAt: -1,
});

const Room =
  mongoose.models.Room ||
  mongoose.model("Room", roomSchema);

export default Room;
