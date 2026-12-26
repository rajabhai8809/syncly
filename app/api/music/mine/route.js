import { NextResponse } from "next/server";
import { auth } from "@/auth";
import connectDB from "@/lib/mongodb";
import Song from "@/models/Song";
import User from "@/models/User";
import { rateLimitRequest } from "@/lib/apiRateLimit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const DEFAULT_LIMIT = 24;
const MAX_LIMIT = 50;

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

function serializeSong(song) {
    return {
        id: String(song._id),

        title: song.title || "Untitled",

        artist: song.artist || "Unknown Artist",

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

        status: song.status || "processing",

        visibility:
            song.visibility || "public",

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
        // ========================================
        // AUTH
        // ========================================

        const session = await auth();

        if (!session?.user?.id) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Authentication required.",
                },
                {
                    status: 401,
                }
            );
        }

        const rate = rateLimitRequest(
            `music:mine:${session.user.id}`,
            { max: 60, windowMs: 60_000 }
        );

        if (!rate.allowed) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Too many music requests. Please slow down.",
                },
                {
                    status: 429,
                    headers: {
                        "Retry-After": String(
                            Math.ceil(rate.retryAfterMs / 1000)
                        ),
                    },
                }
            );
        }

        // ========================================
        // QUERY PARAMETERS
        // ========================================

        const { searchParams } = new URL(
            request.url
        );

        const limit = parseLimit(
            searchParams.get("limit")
        );

        const page = parsePage(
            searchParams.get("page")
        );

        // ========================================
        // DATABASE
        // ========================================

        await connectDB();

        const userId = session.user.id;

        const currentUser = await User.findById(userId)
            .select("_id email name")
            .lean();

        const filter = {
            uploaderId: userId,
            status: {
                $ne: "deleted",
            },
        };

        const skip = (page - 1) * limit;

        // ========================================
        // FETCH USER SONGS
        // ========================================

        const [songs, total] = await Promise.all([
            Song.find(filter)
                .select(
                    [
                        "_id",
                        "title",
                        "artist",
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
                .sort({
                    createdAt: -1,
                    _id: -1,
                })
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

        // ========================================
        // RESPONSE
        // ========================================

        return NextResponse.json(
            {
                success: true,

                items,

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
                        "private, no-store",
                },
            }
        );
    } catch (error) {
        console.error(
            "SYNCly_MY_UPLOADS_ERROR:",
            error
        );

        return NextResponse.json(
            {
                success: false,
                message:
                    "Unable to load your uploaded songs.",
            },
            {
                status: 500,
            }
        );
    }
}