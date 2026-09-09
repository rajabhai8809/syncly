import { NextResponse } from "next/server";

import { auth } from "@/auth";
import connectDB from "@/lib/mongodb";
import Song from "@/models/Song";
import { rateLimitRequest } from "@/lib/apiRateLimit";
import {
  LANGUAGE_VALUES,
  GENRE_VALUES,
  MOOD_VALUES,
} from "@/models/Song";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const DEFAULT_LIMIT = 24;
const MAX_LIMIT = 50;
const MAX_SEARCH_LENGTH = 100;

const SORT_VALUES = ["latest", "popular"];

function parseLimit(value) {
  const number = Number.parseInt(value, 10);

  if (!Number.isFinite(number)) {
    return DEFAULT_LIMIT;
  }

  return Math.min(Math.max(number, 1), MAX_LIMIT);
}

function parsePage(value) {
  const number = Number.parseInt(value, 10);

  if (!Number.isFinite(number) || number < 1) {
    return 1;
  }

  return number;
}

function cleanSearch(value) {
  return String(value || "")
    .trim()
    .slice(0, MAX_SEARCH_LENGTH);
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function normalizeFilter(value, allowedValues) {
  if (!value) {
    return null;
  }

  const normalized = String(value)
    .trim()
    .toLowerCase();

  if (!normalized || normalized === "all") {
    return null;
  }

  return allowedValues.includes(normalized)
    ? normalized
    : undefined;
}

function serializeSong(song) {
  return {
    id: String(song._id),
    title: song.title || "Untitled",
    artist: song.artist || "Unknown Artist",

    language: song.language || "other",
    genre: song.genre || "other",
    mood: song.mood || "other",

    artworkPath: song.artworkPath || null,

    duration:
      typeof song.duration === "number"
        ? song.duration
        : 0,

    codec: song.codec || "mp3",

    bitrate:
      typeof song.bitrate === "number"
        ? song.bitrate
        : 0,

    fileSize:
      typeof song.fileSize === "number"
        ? song.fileSize
        : 0,

    status: song.status || "active",
    visibility: song.visibility || "public",

    playCount:
      typeof song.playCount === "number"
        ? song.playCount
        : 0,

    uploaderId: song.uploaderId
      ? String(song.uploaderId)
      : null,

    createdAt: song.createdAt || null,
    updatedAt: song.updatedAt || null,
  };
}

export async function GET(request) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json(
        {
          success: false,
          error: "Unauthorized.",
        },
        { status: 401 }
      );
    }

    const rate = rateLimitRequest(`music:${session.user.id}`, {
      max: 60,
      windowMs: 60_000,
    });

    if (!rate.allowed) {
      return NextResponse.json(
        {
          success: false,
          code: "RATE_LIMITED",
          error: "Too many music requests. Please slow down.",
          retryAfterMs: rate.retryAfterMs,
        },
        {
          status: 429,
          headers: {
            "Retry-After": String(Math.ceil(rate.retryAfterMs / 1000)),
          },
        }
      );
    }

    const { searchParams } = new URL(request.url);

    const query = cleanSearch(
      searchParams.get("q")
    );

    const language = normalizeFilter(
      searchParams.get("language"),
      LANGUAGE_VALUES
    );

    const genre = normalizeFilter(
      searchParams.get("genre"),
      GENRE_VALUES
    );

    const mood = normalizeFilter(
      searchParams.get("mood"),
      MOOD_VALUES
    );

    const sort = String(
      searchParams.get("sort") || "latest"
    )
      .trim()
      .toLowerCase();

    if (
      language === undefined ||
      genre === undefined ||
      mood === undefined
    ) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid music category filter.",
        },
        { status: 400 }
      );
    }

    const safeSort = SORT_VALUES.includes(sort)
      ? sort
      : "latest";

    const limit = parseLimit(
      searchParams.get("limit")
    );

    const page = parsePage(
      searchParams.get("page")
    );

    await connectDB();

    // ========================================
    // GLOBAL PUBLIC MUSIC LIBRARY
    // ========================================

    const filter = {
      status: "active",
      visibility: "public",
    };

    // ========================================
    // CATEGORY FILTERS
    // ========================================

    if (language) {
      filter.language = language;
    }

    if (genre) {
      filter.genre = genre;
    }

    if (mood) {
      filter.mood = mood;
    }

    // ========================================
    // SEARCH
    // ========================================

    if (query) {
      const safeQuery = escapeRegex(query);

      filter.$or = [
        {
          title: {
            $regex: safeQuery,
            $options: "i",
          },
        },
        {
          artist: {
            $regex: safeQuery,
            $options: "i",
          },
        },
      ];
    }

    // ========================================
    // SORT
    // ========================================

    const sortOrder =
      safeSort === "popular"
        ? {
            playCount: -1,
            createdAt: -1,
            _id: -1,
          }
        : {
            createdAt: -1,
            _id: -1,
          };

    // ========================================
    // PAGINATION
    // ========================================

    const skip = (page - 1) * limit;

    // ========================================
    // DATABASE QUERY
    // ========================================

    const [songs, total] = await Promise.all([
      Song.find(filter)
        .select(
          [
            "_id",
            "title",
            "artist",
            "language",
            "genre",
            "mood",
            "artworkPath",
            "duration",
            "codec",
            "bitrate",
            "fileSize",
            "status",
            "visibility",
            "playCount",
            "uploaderId",
            "createdAt",
            "updatedAt",
          ].join(" ")
        )
        .sort(sortOrder)
        .skip(skip)
        .limit(limit)
        .lean(),

      Song.countDocuments(filter),
    ]);

    const items = songs.map(serializeSong);

    const totalPages =
      total === 0
        ? 0
        : Math.ceil(total / limit);

    return NextResponse.json(
      {
        success: true,
        items,

        filters: {
          q: query || null,
          language: language || null,
          genre: genre || null,
          mood: mood || null,
          sort: safeSort,
        },

        pagination: {
          page,
          limit,
          total,
          totalPages,

          hasNextPage:
            totalPages > 0 &&
            page < totalPages,

          hasPreviousPage:
            page > 1,
        },
      },
      {
        status: 200,
        headers: {
          "Cache-Control":
            "private, max-age=15, stale-while-revalidate=30",
        },
      }
    );
  } catch (error) {
    console.error(
      "SYNCly_MUSIC_LIBRARY_ERROR:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        error:
          "Unable to load the Syncly music library.",
      },
      {
        status: 500,
      }
    );
  }
} 