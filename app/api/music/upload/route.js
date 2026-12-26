import "server-only";

import { auth } from "@/auth";
import ffprobe from "@ffprobe-installer/ffprobe";
import connectDB from "@/lib/mongodb";
import getSupabaseAdmin from "@/lib/supabase-admin";
import Song, {
  LANGUAGE_VALUES,
  GENRE_VALUES,
  MOOD_VALUES,
} from "@/models/Song";

import crypto from "crypto";
import path from "path";
import os from "os";
import fs from "fs/promises";
import { spawn } from "child_process";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// ======================================================
// CONFIG
// ======================================================

const BUCKET_NAME = "music";
const ALLOWED_MIME = "audio/mpeg";

const MAX_FILE_SIZE = 20 * 1024 * 1024;
const MAX_UPLOADS_PER_HOUR = 10;
const MAX_USER_STORAGE = 250 * 1024 * 1024;

const MIN_DURATION_SECONDS = 5;
const MAX_DURATION_SECONDS = 30 * 60;

// ======================================================
// TEXT SANITIZATION
// ======================================================

function sanitizeText(value, fallback, maxLength) {
  if (typeof value !== "string") {
    return fallback;
  }

  const cleaned = value
    .trim()
    .replace(/[<>]/g, "")
    .replace(/\s+/g, " ");

  if (!cleaned) {
    return fallback;
  }

  return cleaned.slice(0, maxLength);
}

function normalizeCategory(value, allowedValues) {
  if (typeof value !== "string") {
    return "other";
  }

  const normalized = value
    .trim()
    .toLowerCase();

  if (!normalized) {
    return "other";
  }

  return allowedValues.includes(normalized)
    ? normalized
    : null;
}

// ======================================================
// MP3 MAGIC BYTE CHECK
// ======================================================

function isValidMp3Header(buffer) {
  if (!buffer || buffer.length < 3) {
    return false;
  }

  const hasId3 =
    buffer[0] === 0x49 &&
    buffer[1] === 0x44 &&
    buffer[2] === 0x33;

  if (hasId3) {
    return true;
  }

  if (buffer.length >= 2) {
    const first = buffer[0];
    const second = buffer[1];

    const hasFrameSync =
      first === 0xff &&
      (second & 0xe0) === 0xe0;

    if (hasFrameSync) {
      return true;
    }
  }

  return false;
}

// ======================================================
// SHA-256
// ======================================================

function createHash(buffer) {
  return crypto
    .createHash("sha256")
    .update(buffer)
    .digest("hex");
}

// ======================================================
// STORAGE PATH
// ======================================================

function createStoragePath(userId, songId) {
  return `songs/${userId}/${songId}/audio.mp3`;
}

// ======================================================
// SAFE TEMP FILE NAME
// ======================================================

function createTempFilePath() {
  const randomId =
    crypto.randomBytes(24).toString("hex");

  return path.join(
    os.tmpdir(),
    `syncly-audio-${randomId}.mp3`
  );
}

// ======================================================
// FFPROBE
// ======================================================

function runFfprobe(filePath) {
  return new Promise((resolve, reject) => {
    const args = [
      "-v",
      "error",
      "-show_entries",
      "format=duration:format_tags=title,artist",
      "-show_entries",
      "stream=codec_type,codec_name,bit_rate,sample_rate,channels",
      "-of",
      "json",
      filePath,
    ];

    const process = spawn(ffprobe.path, args, {
      shell: false,
      windowsHide: true,
    });

    let stdout = "";
    let stderr = "";

    process.stdout.on("data", (chunk) => {
      stdout += chunk.toString();
    });

    process.stderr.on("data", (chunk) => {
      stderr += chunk.toString();
    });

    process.on("error", (error) => {
      reject(error);
    });

    process.on("close", (code) => {
      if (code !== 0) {
        reject(
          new Error(
            stderr.trim() ||
              `ffprobe exited with code ${code}`
          )
        );
        return;
      }

      try {
        const parsed = JSON.parse(stdout);
        resolve(parsed);
      } catch {
        reject(
          new Error(
            "Unable to parse ffprobe output."
          )
        );
      }
    });
  });
}

// ======================================================
// AUDIO PROCESSING
// ======================================================

async function processAudio(buffer) {
  const tempFilePath = createTempFilePath();

  try {
    await fs.writeFile(
      tempFilePath,
      buffer
    );

    const metadata =
      await runFfprobe(tempFilePath);

    const streams = Array.isArray(
      metadata?.streams
    )
      ? metadata.streams
      : [];

    const audioStreams = streams.filter(
      (stream) =>
        stream?.codec_type === "audio"
    );

    if (audioStreams.length !== 1) {
      throw new Error(
        "Audio file must contain exactly one audio stream."
      );
    }

    const audioStream = audioStreams[0];

    if (audioStream.codec_name !== "mp3") {
      throw new Error(
        "The uploaded file does not contain a valid MP3 audio codec."
      );
    }

    const duration = Number(
      metadata?.format?.duration
    );

    if (
      !Number.isFinite(duration) ||
      duration <= 0
    ) {
      throw new Error(
        "Unable to determine audio duration."
      );
    }

    if (
      duration < MIN_DURATION_SECONDS
    ) {
      throw new Error(
        `Audio must be at least ${MIN_DURATION_SECONDS} seconds long.`
      );
    }

    if (
      duration > MAX_DURATION_SECONDS
    ) {
      throw new Error(
        "Audio cannot be longer than 30 minutes."
      );
    }

    const bitrate = Number(
      audioStream?.bit_rate || 0
    );

    const sampleRate = Number(
      audioStream?.sample_rate || 0
    );

    const channels = Number(
      audioStream?.channels || 0
    );

    if (
      sampleRate <= 0 ||
      channels <= 0
    ) {
      throw new Error(
        "Invalid audio stream metadata."
      );
    }

    return {
      duration:
        Math.round(duration * 1000) /
        1000,

      bitrate:
        Number.isFinite(bitrate)
          ? bitrate
          : 0,

      codec:
        audioStream.codec_name,

      sampleRate,
      channels,

      detectedTitle:
        metadata?.format?.tags?.title ||
        null,

      detectedArtist:
        metadata?.format?.tags?.artist ||
        null,
    };
  } finally {
    try {
      await fs.unlink(tempFilePath);
    } catch {
      // Ignore cleanup failure.
    }
  }
}

// ======================================================
// USER QUOTA
// ======================================================

async function checkUserUploadQuota(userId) {
  const now = new Date();

  const oneHourAgo = new Date(
    now.getTime() -
      60 * 60 * 1000
  );

  const usage = await Song.aggregate([
    {
      $match: {
        uploaderId: userId,
        status: {
          $nin: [
            "deleted",
            "rejected",
          ],
        },
      },
    },
    {
      $facet: {
        recentUploads: [
          {
            $match: {
              createdAt: {
                $gte: oneHourAgo,
              },
            },
          },
          {
            $count: "count",
          },
        ],

        totalStorage: [
          {
            $group: {
              _id: null,
              bytes: {
                $sum: "$fileSize",
              },
            },
          },
        ],
      },
    },
  ]);

  const result = usage?.[0];

  return {
    recentUploads:
      result?.recentUploads?.[0]?.count ||
      0,

    currentStorage:
      result?.totalStorage?.[0]?.bytes ||
      0,
  };
}

// ======================================================
// RESPONSE HELPERS
// ======================================================

function jsonError(
  error,
  status,
  extra = {}
) {
  return Response.json(
    {
      success: false,
      error,
      ...extra,
    },
    { status }
  );
}

function serializeCreatedSong(song) {
  return {
    id: String(song._id),
    title: song.title,
    artist: song.artist,

    language: song.language || "other",
    genre: song.genre || "other",
    mood: song.mood || "other",

    artworkPath:
      song.artworkPath || null,

    duration: song.duration || 0,
    bitrate: song.bitrate || 0,
    codec: song.codec || "mp3",
    fileSize: song.fileSize || 0,

    status: song.status,
    visibility: song.visibility,
    playCount: song.playCount || 0,

    uploaderId: song.uploaderId
      ? String(song.uploaderId)
      : null,

    createdAt: song.createdAt || null,
  };
}

// ======================================================
// POST
// ======================================================

export async function POST(request) {
  let uploadedStoragePath = null;

  try {
    // ==================================================
    // 1. AUTHENTICATION
    // ==================================================

    const session = await auth();

    if (!session?.user?.id) {
      return jsonError(
        "Unauthorized.",
        401
      );
    }

    const userId = String(
      session.user.id
    );

    // ==================================================
    // 2. DATABASE
    // ==================================================

    await connectDB();

    // ==================================================
    // 3. USER QUOTA
    // ==================================================

    const usage =
      await checkUserUploadQuota(
        userId
      );

    if (
      usage.recentUploads >=
      MAX_UPLOADS_PER_HOUR
    ) {
      return jsonError(
        "Upload limit reached. You can upload up to 10 songs per hour.",
        429,
        {
          code: "UPLOAD_RATE_LIMIT",
          retryAfterSeconds: 3600,
        }
      );
    }

    // ==================================================
    // 4. MULTIPART FORM
    // ==================================================

    const formData =
      await request.formData();

    const file =
      formData.get("file");

    const rawTitle =
      formData.get("title");

    const rawArtist =
      formData.get("artist");

    const rawLanguage =
      formData.get("language");

    const rawGenre =
      formData.get("genre");

    const rawMood =
      formData.get("mood");

    if (
      !file ||
      typeof file.arrayBuffer !==
        "function"
    ) {
      return jsonError(
        "MP3 file is required.",
        400
      );
    }

    // ==================================================
    // 5. CATEGORY VALIDATION
    // ==================================================

    const language =
      normalizeCategory(
        rawLanguage,
        LANGUAGE_VALUES
      );

    const genre =
      normalizeCategory(
        rawGenre,
        GENRE_VALUES
      );

    const mood =
      normalizeCategory(
        rawMood,
        MOOD_VALUES
      );

    if (
      language === null ||
      genre === null ||
      mood === null
    ) {
      return jsonError(
        "Invalid language, genre, or mood.",
        400,
        {
          code: "INVALID_MUSIC_CATEGORY",
        }
      );
    }

    // ==================================================
    // 6. FILE SIZE
    // ==================================================

    if (!Number.isFinite(file.size)) {
      return jsonError(
        "Invalid file.",
        400
      );
    }

    if (file.size <= 0) {
      return jsonError(
        "The uploaded file is empty.",
        400
      );
    }

    if (
      file.size > MAX_FILE_SIZE
    ) {
      return jsonError(
        "File size cannot exceed 20 MB.",
        413
      );
    }

    // ==================================================
    // 7. USER STORAGE QUOTA
    // ==================================================

    if (
      usage.currentStorage +
        file.size >
      MAX_USER_STORAGE
    ) {
      const remainingBytes =
        Math.max(
          0,
          MAX_USER_STORAGE -
            usage.currentStorage
        );

      return jsonError(
        "Your Syncly music storage quota has been reached.",
        413,
        {
          code: "USER_STORAGE_QUOTA",
          remainingBytes,
          maxStorageBytes:
            MAX_USER_STORAGE,
        }
      );
    }

    // ==================================================
    // 8. MIME TYPE
    // ==================================================

    if (
      file.type !== ALLOWED_MIME
    ) {
      return jsonError(
        "Only MP3 audio files are allowed.",
        415
      );
    }

    // ==================================================
    // 9. READ FILE
    // ==================================================

    const arrayBuffer =
      await file.arrayBuffer();

    const buffer =
      Buffer.from(arrayBuffer);

    if (!buffer.length) {
      return jsonError(
        "Unable to read uploaded file.",
        400
      );
    }

    // ==================================================
    // 10. MAGIC BYTE VALIDATION
    // ==================================================

    if (
      !isValidMp3Header(buffer)
    ) {
      return jsonError(
        "The uploaded file is not a valid MP3 file.",
        415
      );
    }

    // ==================================================
    // 11. HASH
    // ==================================================

    const fileHash =
      createHash(buffer);

    // ==================================================
    // 12. DUPLICATE CHECK
    // ==================================================

    const existingSong =
      await Song.findOne({
        fileHash,
        status: {
          $nin: [
            "deleted",
            "rejected",
          ],
        },
      })
        .select(
          "_id title artist language genre mood status uploaderId"
        )
        .lean();

    if (existingSong) {
      return jsonError(
        "This song is already available in Syncly.",
        409,
        {
          code: "DUPLICATE_SONG",
          song: {
            ...existingSong,
            _id: String(
              existingSong._id
            ),
            uploaderId:
              existingSong.uploaderId
                ? String(
                    existingSong.uploaderId
                  )
                : null,
          },
        }
      );
    }

    // ==================================================
    // 13. AUDIO PROCESSING
    // ==================================================

    let audioMetadata;

    try {
      audioMetadata =
        await processAudio(buffer);
    } catch (processingError) {
      console.warn(
        "SYNCly_AUDIO_PROCESSING_REJECTED:",
        processingError?.message
      );

      return jsonError(
        processingError?.message ||
          "The uploaded audio could not be processed.",
        415,
        {
          code: "INVALID_AUDIO",
        }
      );
    }

    // ==================================================
    // 14. METADATA
    // ==================================================

    const fallbackTitle =
      path
        .basename(
          file.name ||
            "Untitled MP3"
        )
        .replace(/\.[^/.]+$/, "");

    const title =
      sanitizeText(
        rawTitle ||
          audioMetadata.detectedTitle,
        fallbackTitle,
        150
      );

    const artist =
      sanitizeText(
        rawArtist ||
          audioMetadata.detectedArtist,
        "Unknown Artist",
        150
      );

    // ==================================================
    // 15. GENERATE STORAGE ID
    // ==================================================

    const songId =
      crypto.randomUUID();

    const storagePath =
      createStoragePath(
        userId,
        songId
      );

    // ==================================================
    // 16. UPLOAD TO PRIVATE SUPABASE
    // ==================================================

    const {
      error: uploadError,
    } = await getSupabaseAdmin().storage
      .from(BUCKET_NAME)
      .upload(
        storagePath,
        buffer,
        {
          contentType:
            ALLOWED_MIME,

          cacheControl:
            "3600",

          upsert: false,
        }
      );

    if (uploadError) {
      console.error(
        "SYNCly_SUPABASE_UPLOAD_ERROR:",
        uploadError
      );

      return jsonError(
        "Unable to store the audio file.",
        500
      );
    }

    uploadedStoragePath =
      storagePath;

    // ==================================================
    // 17. CREATE DATABASE RECORD
    // ==================================================

    const song =
      await Song.create({
        title,
        artist,

        language,
        genre,
        mood,

        uploaderId: userId,

        storagePath,
        fileHash,

        fileSize: file.size,

        mimeType:
          ALLOWED_MIME,

        duration:
          audioMetadata.duration,

        codec:
          audioMetadata.codec,

        bitrate:
          audioMetadata.bitrate,

        status: "active",
        visibility: "public",

        playCount: 0,
        reportCount: 0,

        processingError: null,
      });

    // ==================================================
    // 18. SUCCESS
    // ==================================================

    return Response.json(
      {
        success: true,

        message:
          "Song uploaded and processed successfully.",

        song:
          serializeCreatedSong(song),
      },
      {
        status: 201,
      }
    );
  } catch (error) {
    console.error(
      "SYNCly_MUSIC_UPLOAD_FATAL:",
      error
    );

    // ==================================================
    // STORAGE ROLLBACK
    // ==================================================

    if (uploadedStoragePath) {
      try {
        await getSupabaseAdmin().storage
          .from(BUCKET_NAME)
          .remove([
            uploadedStoragePath,
          ]);
      } catch (cleanupError) {
        console.error(
          "SYNCly_UPLOAD_CLEANUP_ERROR:",
          cleanupError
        );
      }
    }

    // ==================================================
    // DUPLICATE RACE CONDITION
    // ==================================================

    if (error?.code === 11000) {
      return jsonError(
        "This song already exists in Syncly.",
        409,
        {
          code: "DUPLICATE_SONG",
        }
      );
    }

    return jsonError(
      "Song upload failed.",
      500
    );
  }
}
