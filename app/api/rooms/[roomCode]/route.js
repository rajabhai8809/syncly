import { NextResponse } from "next/server";

import { auth } from "@/auth";
import connectDB from "@/lib/mongodb";
import Room from "@/models/Room";

export async function GET(request, { params }) {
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

    // --------------------------------
    // 2. Get room code
    // --------------------------------

    const { roomCode } = await params;

    const normalizedRoomCode =
      typeof roomCode === "string"
        ? roomCode.trim().toUpperCase()
        : "";

    if (!/^[A-Z2-9]{8}$/.test(normalizedRoomCode)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid room code.",
        },
        { status: 400 }
      );
    }

    // --------------------------------
    // 3. Connect database
    // --------------------------------

    await connectDB();

    // --------------------------------
    // 4. Find active room
    // --------------------------------

    const room = await Room.findOne({
      roomCode: normalizedRoomCode,
      isActive: true,
    })
      .populate("owner", "name email image")
      .populate("members.user", "name email image");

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
    // 5. Check membership
    // --------------------------------

    const isMember = room.members.some(
      (member) =>
        member.user?._id?.toString() === userId.toString()
    );

    if (!isMember) {
      return NextResponse.json(
        {
          success: false,
          message: "You are not a member of this room.",
        },
        { status: 403 }
      );
    }

    // --------------------------------
    // 6. Return safe room data
    // --------------------------------

    return NextResponse.json(
      {
        success: true,

        room: {
          id: room._id.toString(),

          name: room.name,

          roomCode: room.roomCode,

          capacity: room.capacity,

          isPrivate: room.isPrivate,

          isActive: room.isActive,

          owner: room.owner
            ? {
                id: room.owner._id.toString(),
                name: room.owner.name || "",
                image: room.owner.image || null,
              }
            : null,

          members: room.members.map((member) => ({
            id: member.user?._id?.toString(),
            name: member.user?.name || "",
            image: member.user?.image || null,
            joinedAt: member.joinedAt,
          })),

          membersCount: room.members.length,

          playback: {
            songId: room.playback?.songId || null,

            isPlaying:
              room.playback?.isPlaying || false,

            position:
              room.playback?.position || 0,

            updatedAt:
              room.playback?.updatedAt || null,

            version:
              room.playback?.version || 0,
          },

          createdAt: room.createdAt,
          updatedAt: room.updatedAt,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("GET_ROOM_ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Something went wrong. Please try again later.",
      },
      { status: 500 }
    );
  }
}