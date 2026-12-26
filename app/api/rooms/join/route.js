import { NextResponse } from "next/server";

import { auth } from "@/auth";
import connectDB from "@/lib/mongodb";
import Room from "@/models/Room";
import { rateLimitRequest } from "@/lib/apiRateLimit";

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

    const userId = session.user.id;
    const rate = rateLimitRequest(`room:join:${userId}`, {
      max: 20,
      windowMs: 60_000,
    });

    if (!rate.allowed) {
      return NextResponse.json(
        {
          success: false,
          message: "Too many room join attempts. Please try again later.",
        },
        {
          status: 429,
          headers: {
            "Retry-After": String(Math.ceil(rate.retryAfterMs / 1000)),
          },
        }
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
    // 3. Validate room code
    // --------------------------------

    const roomCode =
      typeof body.roomCode === "string"
        ? body.roomCode.trim().toUpperCase()
        : "";

    if (!roomCode) {
      return NextResponse.json(
        {
          success: false,
          message: "Room code is required.",
        },
        { status: 400 }
      );
    }

    if (!/^[A-Z2-9]{8}$/.test(roomCode)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid room code.",
        },
        { status: 400 }
      );
    }

    // --------------------------------
    // 4. Connect database
    // --------------------------------

    await connectDB();

    // --------------------------------
    // 5. Find active room
    // --------------------------------

    const room = await Room.findOne({
      roomCode,
      isActive: true,
    });

    if (!room) {
      return NextResponse.json(
        {
          success: false,
          message: "Room not found or no longer active.",
        },
        { status: 404 }
      );
    }

    // --------------------------------
    // 6. Check if already a member
    // --------------------------------

    const alreadyMember = room.members.some(
      (member) =>
        member.user.toString() === userId.toString()
    );

    if (alreadyMember) {
      return NextResponse.json(
        {
          success: true,
          message: "You are already a member of this room.",
          alreadyMember: true,

          room: {
            id: room._id.toString(),
            name: room.name,
            roomCode: room.roomCode,
            capacity: room.capacity,
            isPrivate: room.isPrivate,
            membersCount: room.members.length,
          },
        },
        { status: 200 }
      );
    }

    // --------------------------------
    // 7. Check room capacity
    // --------------------------------

    if (room.members.length >= room.capacity) {
      return NextResponse.json(
        {
          success: false,
          message: "This room is full.",
        },
        { status: 409 }
      );
    }

    // --------------------------------
    // 8. Add user to room
    // --------------------------------

    room.members.push({
      user: userId,
      joinedAt: new Date(),
    });

    await room.save();

    // --------------------------------
    // 9. Return safe response
    // --------------------------------

    return NextResponse.json(
      {
        success: true,
        message: "Joined room successfully.",
        alreadyMember: false,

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
            songId: room.playback?.songId || null,
            isPlaying: room.playback?.isPlaying || false,
            position: room.playback?.position || 0,
            version: room.playback?.version || 0,
          },
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("JOIN_ROOM_ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Something went wrong. Please try again later.",
      },
      { status: 500 }
    );
  }
}