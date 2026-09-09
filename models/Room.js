import mongoose from "mongoose";

const memberSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    joinedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const playbackSchema = new mongoose.Schema(
  {
    songId: { type: String, default: null, trim: true, maxlength: 100 },
    title: { type: String, default: null, trim: true, maxlength: 150 },
    artist: { type: String, default: null, trim: true, maxlength: 150 },
    artwork: { type: String, default: null, trim: true, maxlength: 2000 },
    duration: { type: Number, default: 0, min: 0 },
    position: { type: Number, default: 0, min: 0 },
    isPlaying: { type: Boolean, default: false },
    updatedAt: { type: Date, default: Date.now },
    version: { type: Number, default: 0, min: 0 },
  },
  { _id: false }
);

const queueItemSchema = new mongoose.Schema(
  {
    songId: { type: mongoose.Schema.Types.ObjectId, ref: "Song", required: true },
    addedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    addedAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const roomSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 1, maxlength: 100 },
    roomCode: {
      type: String, required: true, unique: true, uppercase: true, trim: true,
      minlength: 8, maxlength: 8, index: true,
    },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    members: { type: [memberSchema], default: [] },
    capacity: { type: Number, required: true, default: 10, min: 2, max: 100 },
    isPrivate: { type: Boolean, default: true },
    isActive: { type: Boolean, default: true, index: true },
    playback: { type: playbackSchema, default: () => ({}) },
    queue: {
      type: [queueItemSchema],
      default: [],
      validate: {
        validator(value) { return Array.isArray(value) && value.length <= 100; },
        message: "Room queue cannot contain more than 100 songs.",
      },
    },
    // Phase 6: monotonic revision for every accepted queue mutation.
    queueVersion: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true }
);

roomSchema.index({ owner: 1, isActive: 1, updatedAt: -1 });
roomSchema.index({ "members.user": 1, isActive: 1 });
roomSchema.index({ isActive: 1, isPrivate: 1, updatedAt: -1 });

const Room = mongoose.models.Room || mongoose.model("Room", roomSchema);
export default Room;  