import { NextResponse } from "next/server";
import { auth } from "@/auth";
import connectDB from "@/lib/mongodb";
import Song from "@/models/Song";
import { createClient } from "@supabase/supabase-js";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const BUCKET_NAME = "music";
const SIGNED_URL_SECONDS = 60 * 5;

function getSupabaseAdmin() {
    const supabaseUrl = process.env.SUPABASE_URL;
    const serviceRoleKey = process.env.SUPABASE_SECRET_KEY;

    if (!supabaseUrl || !serviceRoleKey) {
        throw new Error(
            "Supabase server credentials are missing."
        );
    }

    return createClient(
        supabaseUrl,
        serviceRoleKey,
        {
            auth: {
                autoRefreshToken: false,
                persistSession: false,
            },
        }
    );
}

export async function GET(request, { params }) {
    try {
        // ========================================
        // AUTHENTICATION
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

        // ========================================
        // SONG ID
        // ========================================

        const { id } = await params;

        if (!id) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Song ID is required.",
                },
                {
                    status: 400,
                }
            );
        }

        // ========================================
        // DATABASE
        // ========================================

        await connectDB();

        const song = await Song.findOne({
            _id: id,
            status: "active",
            visibility: "public",
        })
            .select(
                "_id title artist storagePath mimeType duration fileSize"
            )
            .lean();

        if (!song) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Song not found.",
                },
                {
                    status: 404,
                }
            );
        }

        if (!song.storagePath) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Song file is unavailable.",
                },
                {
                    status: 404,
                }
            );
        }

        // ========================================
        // SUPABASE
        // ========================================

        const supabase = getSupabaseAdmin();

        const {
            data,
            error,
        } = await supabase.storage
            .from(BUCKET_NAME)
            .createSignedUrl(
                song.storagePath,
                SIGNED_URL_SECONDS
            );

        if (error || !data?.signedUrl) {
            console.error(
                "SUPABASE_SIGNED_URL_ERROR:",
                error
            );

            return NextResponse.json(
                {
                    success: false,
                    message: "Unable to prepare song playback.",
                },
                {
                    status: 500,
                }
            );
        }

        // ========================================
        // RESPONSE
        // ========================================

        return NextResponse.json(
            {
                success: true,

                song: {
                    id: String(song._id),
                    title: song.title,
                    artist: song.artist,
                    duration: song.duration,
                    mimeType: song.mimeType,
                    fileSize: song.fileSize,
                },

                streamUrl: data.signedUrl,

                expiresIn: SIGNED_URL_SECONDS,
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
            "SYNCly_STREAM_API_ERROR:",
            error
        );

        return NextResponse.json(
            {
                success: false,
                message:
                    "Unable to start song playback.",
            },
            {
                status: 500,
            }
        );
    }
}