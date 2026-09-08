import { NextResponse } from "next/server";
import { isValidObjectId } from "mongoose";

import connectDB from "@/lib/mongodb";
import Song from "@/models/Song";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_ID_LENGTH = 100;

function serializeSong(song) {
  if (!song) return null;

  return {
    id: String(song._id),
    title: song.title || "Untitled",
    artist: song.artist || "Unknown Artist",
    description: song.description || "",
    artwork: song.artwork || song.artworkUrl || null,
    artworkUrl: song.artworkUrl || song.artwork || null,
    duration:
      typeof song.duration === "number" ? song.duration : null,
    codec: song.codec || "mp3",
    bitrate:
      typeof song.bitrate === "number" ? song.bitrate : null,
    fileSize:
      typeof song.fileSize === "number" ? song.fileSize : null,
    status: song.status || "active",
    visibility: song.visibility || "public",
    playCount:
      typeof song.playCount === "number" ? song.playCount : 0,
    uploaderId: song.uploaderId
      ? String(song.uploaderId)
      : null,
    createdAt: song.createdAt || null,
  };
}

export async function GET(request, { params }) {
  try {
    const resolvedParams = await params;
    const id =
      typeof resolvedParams?.id === "string"
        ? resolvedParams.id.trim()
        : "";

    if (!id || id.length > MAX_ID_LENGTH) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid song ID.",
        },
        { status: 400 }
      );
    }

    if (!isValidObjectId(id)) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid song ID.",
        },
        { status: 400 }
      );
    }

    await connectDB();

    /*
     * Only public, active songs are exposed.
     * storagePath and other internal fields are deliberately
     * excluded so the browser never receives the private
     * Supabase object path.
     */
    const song = await Song.findOne({
      _id: id,
      status: "active",
      visibility: "public",
    })
      .select(
        [
          "_id",
          "title",
          "artist",
          "description",
          "artwork",
          "artworkUrl",
          "duration",
          "codec",
          "bitrate",
          "fileSize",
          "status",
          "visibility",
          "playCount",
          "uploaderId",
          "createdAt",
        ].join(" ")
      )
      .lean();

    if (!song) {
      return NextResponse.json(
        {
          success: false,
          error: "Song not found.",
        },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        song: serializeSong(song),
      },
      {
        status: 200,
        headers: {
          "Cache-Control":
            "private, no-store, max-age=0",
        },
      }
    );
  } catch (error) {
    console.error("SYNCly_MUSIC_ID_GET_ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        error: "Unable to load the song.",
      },
      { status: 500 }
    );
  }
}
