"use server";

import { NextResponse } from "next/server";
import { randomInt } from "crypto";

import { auth } from "@/auth";
import connectDB from "@/lib/mongodb";
import Room from "@/models/Room";
import { rateLimitRequest } from "@/lib/apiRateLimit";

const MAX_ACTIVE_ROOMS_PER_USER = 10;
const ROOM_CODE_LENGTH = 8;
const ROOM_CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export async function POST(request) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json(
        {
          success: false,
          message: "Authentication required.",
        },
        { status: 401 }
      );
    }

    const rate = rateLimitRequest(
      `room:create:${session.user.id}`,
      {
        max: 10,
        windowMs: 60 * 60 * 1000,
      }
    );

    if (!rate.allowed) {
      return NextResponse.json(
        {
          success: false,
          message: "Too many room creation attempts. Please try again later.",
        },
        {
          status: 429,
          headers: {
            "Retry-After": String(Math.ceil(rate.retryAfterMs / 1000)),
          },
        }
      );
    }

    let body;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid request body.",
        },
        { status: 400 }
      );
    }

    const name =
      typeof body?.name === "string"
        ? body.name.trim()
        : "";

    if (!name) {
      return NextResponse.json(
        {
          success: false,
          message: "Room name is required.",
        },
        { status: 400 }
      );
    }

    if (name.length > 100) {
      return NextResponse.json(
        {
          success: false,
          message: "Room name must be 100 characters or less.",
        },
        { status: 400 }
      );
    }

    const capacity =
      body?.capacity === undefined
        ? 10
        : Number(body.capacity);

    if (
      !Number.isInteger(capacity) ||
      capacity < 2 ||
      capacity > 100
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Room capacity must be between 2 and 100.",
        },
        { status: 400 }
      );
    }

    const isPrivate =
      body?.isPrivate === undefined
        ? true
        : body.isPrivate;

    if (typeof isPrivate !== "boolean") {
      return NextResponse.json(
        {
          success: false,
          message: "isPrivate must be a boolean.",
        },
        { status: 400 }
      );
    }

    await connectDB();

    const activeRoomCount = await Room.countDocuments({
      owner: session.user.id,
      isActive: true,
    });

    if (activeRoomCount >= MAX_ACTIVE_ROOMS_PER_USER) {
      return NextResponse.json(
        {
          success: false,
          code: "ACTIVE_ROOM_LIMIT_REACHED",
          message: `You can have up to ${MAX_ACTIVE_ROOMS_PER_USER} active rooms at a time.`,
          limit: MAX_ACTIVE_ROOMS_PER_USER,
          activeRooms: activeRoomCount,
        },
        { status: 409 }
      );
    }

    let room = null;

    for (let attempt = 0; attempt < 8; attempt += 1) {
      const roomCode = generateRoomCode();

      try {
        room = await Room.create({
          name,
          roomCode,
          owner: session.user.id,
          members: [
            {
              user: session.user.id,
              joinedAt: new Date(),
            },
          ],
          capacity,
          isPrivate,
          isActive: true,
          playback: {
            songId: null,
            title: "",
            artist: "",
            artwork: "",
            duration: 0,
            position: 0,
            isPlaying: false,
            updatedAt: new Date(),
            version: 0,
          },
          queueVersion: 0,
          queue: [],
        });

        break;
      } catch (error) {
        if (error?.code !== 11000) {
          throw error;
        }
      }
    }

    if (!room) {
      return NextResponse.json(
        {
          success: false,
          message: "Unable to create a unique room code. Please try again.",
        },
        { status: 409 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Room created successfully.",
        room: {
          id: room._id.toString(),
          name: room.name,
          roomCode: room.roomCode,
          capacity: room.capacity,
          isPrivate: room.isPrivate,
          isActive: room.isActive,
          owner: room.owner.toString(),
          membersCount: room.members.length,
          playback: {
            songId: room.playback.songId,
            title: room.playback.title,
            artist: room.playback.artist,
            artwork: room.playback.artwork,
            duration: room.playback.duration,
            isPlaying: room.playback.isPlaying,
            position: room.playback.position,
            version: room.playback.version,
          },
          queueVersion: room.queueVersion,
          createdAt: room.createdAt,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("CREATE_ROOM_ERROR:", error);

    if (error?.code === 11000) {
      return NextResponse.json(
        {
          success: false,
          message: "Unable to create room. Please try again.",
        },
        { status: 409 }
      );
    }

    return NextResponse.json(
      {
        success: false,
        message: "Something went wrong. Please try again later.",
      },
      { status: 500 }
    );
  }
}

function generateRoomCode(length = ROOM_CODE_LENGTH) {
  let code = "";

  for (let index = 0; index < length; index += 1) {
    code += ROOM_CODE_ALPHABET[randomInt(ROOM_CODE_ALPHABET.length)];
  }

  return code;
}
