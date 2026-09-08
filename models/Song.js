import mongoose from "mongoose";

const LANGUAGE_VALUES = [
  "hindi",
  "bhojpuri",
  "punjabi",
  "english",
  "tamil",
  "telugu",
  "bengali",
  "marathi",
  "gujarati",
  "other",
];

const GENRE_VALUES = [
  "bollywood",
  "pop",
  "hip-hop",
  "indie",
  "devotional",
  "folk",
  "classical",
  "edm",
  "rock",
  "r&b",
  "lofi",
  "other",
];

const MOOD_VALUES = [
  "romantic",
  "chill",
  "sad",
  "party",
  "workout",
  "focus",
  "energetic",
  "happy",
  "other",
];

const songSchema = new mongoose.Schema(
  {
    // =========================
    // BASIC SONG INFO
    // =========================

    title: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 150,
    },

    artist: {
      type: String,
      default: "Unknown Artist",
      trim: true,
      maxlength: 150,
    },

    // =========================
    // DISCOVERY METADATA
    // =========================

    language: {
      type: String,
      enum: LANGUAGE_VALUES,
      default: "other",
      index: true,
    },

    genre: {
      type: String,
      enum: GENRE_VALUES,
      default: "other",
      index: true,
    },

    mood: {
      type: String,
      enum: MOOD_VALUES,
      default: "other",
      index: true,
    },

    // =========================
    // OWNER
    // =========================

    uploaderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    // =========================
    // STORAGE
    // =========================

    storagePath: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    fileHash: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },

    fileSize: {
      type: Number,
      required: true,
      min: 1,
    },

    mimeType: {
      type: String,
      required: true,
      enum: ["audio/mpeg"],
    },

    // =========================
    // AUDIO METADATA
    // =========================

    duration: {
      type: Number,
      default: 0,
      min: 0,
    },

    codec: {
      type: String,
      default: null,
      trim: true,
      maxlength: 50,
    },

    bitrate: {
      type: Number,
      default: 0,
      min: 0,
    },

    // =========================
    // ARTWORK
    // =========================

    artworkPath: {
      type: String,
      default: null,
      trim: true,
    },

    // =========================
    // PROCESSING / MODERATION
    // =========================

    status: {
      type: String,
      enum: [
        "processing",
        "active",
        "blocked",
        "rejected",
        "deleted",
      ],
      default: "processing",
      index: true,
    },

    processingError: {
      type: String,
      default: null,
      select: false,
    },

    // =========================
    // VISIBILITY
    // =========================

    visibility: {
      type: String,
      enum: ["public", "private"],
      default: "public",
      index: true,
    },

    // =========================
    // ANALYTICS
    // =========================

    playCount: {
      type: Number,
      default: 0,
      min: 0,
    },

    reportCount: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  {
    timestamps: true,
  }
);

// ========================================
// GLOBAL MUSIC LIBRARY
// ========================================

songSchema.index({
  status: 1,
  visibility: 1,
  createdAt: -1,
});

songSchema.index({
  status: 1,
  visibility: 1,
  language: 1,
  createdAt: -1,
});

songSchema.index({
  status: 1,
  visibility: 1,
  genre: 1,
  createdAt: -1,
});

songSchema.index({
  status: 1,
  visibility: 1,
  mood: 1,
  createdAt: -1,
});

// ========================================
// POPULAR MUSIC
// ========================================

songSchema.index({
  status: 1,
  visibility: 1,
  playCount: -1,
  createdAt: -1,
});

// ========================================
// USER'S UPLOADS
// ========================================

songSchema.index({
  uploaderId: 1,
  createdAt: -1,
});

// ========================================
// DUPLICATE / HASH LOOKUP
// ========================================

songSchema.index({
  fileHash: 1,
});

const Song =
  mongoose.models.Song ||
  mongoose.model("Song", songSchema);

export {
  LANGUAGE_VALUES,
  GENRE_VALUES,
  MOOD_VALUES,
};

export default Song;
