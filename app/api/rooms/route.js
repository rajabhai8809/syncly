import { NextResponse } from "next/server";
import { randomBytes } from "crypto";

import { auth } from "@/auth";
import connectDB from "@/lib/mongodb";
import Room from "@/models/Room";

export async function POST(request) {
  try {
    // --------------------------------
    // 1. Authentication
    // --------------------------------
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

    // --------------------------------
    // 2. Read request body
    // --------------------------------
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

    // --------------------------------
    // 3. Validate room name
    // --------------------------------
    const name =
      typeof body.name === "string"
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

    // --------------------------------
    // 4. Validate capacity
    // --------------------------------
    const capacity =
      body.capacity === undefined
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

    // --------------------------------
    // 5. Validate privacy
    // --------------------------------
    const isPrivate =
      body.isPrivate === undefined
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

    // --------------------------------
    // 6. Connect database
    // --------------------------------
    await connectDB();

    // --------------------------------
    // 7. Generate secure unique code
    // --------------------------------
    let roomCode;
    let existingRoom;

    do {
      roomCode = generateRoomCode();

      existingRoom = await Room.findOne({
        roomCode,
      }).select("_id");
    } while (existingRoom);

    // --------------------------------
    // 8. Create room
    // --------------------------------
    const room = await Room.create({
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
        isPlaying: false,
        position: 0,
        updatedAt: new Date(),
        version: 0,
      },
    });

    // --------------------------------
    // 9. Return safe response
    // --------------------------------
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
            isPlaying: room.playback.isPlaying,
            position: room.playback.position,
            version: room.playback.version,
          },
          createdAt: room.createdAt,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("CREATE_ROOM_ERROR:", error);

    // Duplicate room code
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


// ========================================
// Secure room code generator
// ========================================

function generateRoomCode(length = 8) {
  const characters =
    "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

  const randomBytesBuffer = randomBytes(length);

  let code = "";

  for (let i = 0; i < length; i++) {
    const index =
      randomBytesBuffer[i] % characters.length;

    code += characters[index];
  }

  return code;
}