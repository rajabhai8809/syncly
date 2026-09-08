import { NextResponse } from "next/server";

import { auth } from "@/auth";
import connectDB from "@/lib/mongodb";
import Room from "@/models/Room";

export const runtime = "nodejs";

export async function DELETE(request, { params }) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json(
        {
          success: false,
          code: "AUTHENTICATION_REQUIRED",
          message: "Authentication required.",
        },
        { status: 401 }
      );
    }

    const userId = session.user.id;
    const { roomCode } = await params;

    const normalizedRoomCode =
      typeof roomCode === "string"
        ? roomCode.trim().toUpperCase()
        : "";

    if (!/^[A-Z2-9]{8}$/.test(normalizedRoomCode)) {
      return NextResponse.json(
        {
          success: false,
          code: "INVALID_ROOM_CODE",
          message: "Invalid room code.",
        },
        { status: 400 }
      );
    }

    await connectDB();

    const room = await Room.findOne({
      roomCode: normalizedRoomCode,
      isActive: true,
    });

    if (!room) {
      return NextResponse.json(
        {
          success: false,
          code: "ROOM_NOT_FOUND",
          message: "Room not found or no longer active.",
        },
        { status: 404 }
      );
    }

    const isOwner =
      room.owner?.toString() === userId.toString();

    const isMember = room.members?.some(
      (member) =>
        member.user?.toString() === userId.toString()
    );

    if (!isOwner && !isMember) {
      return NextResponse.json(
        {
          success: false,
          code: "NOT_A_MEMBER",
          message: "You are not a member of this room.",
        },
        { status: 403 }
      );
    }

    if (isOwner) {
      const closedRoom = await Room.findOneAndUpdate(
        {
          _id: room._id,
          roomCode: normalizedRoomCode,
          isActive: true,
          owner: userId,
        },
        {
          $set: {
            isActive: false,
          },
        },
        {
          new: true,
        }
      );

      if (!closedRoom) {
        return NextResponse.json(
          {
            success: false,
            code: "ROOM_CLOSE_FAILED",
            message:
              "Unable to close the room. Please try again.",
          },
          { status: 409 }
        );
      }

      const io = globalThis.io;
      const roomName = `room:${normalizedRoomCode}`;

      if (io) {
        const connectedUsers =
          io.sockets.adapter.rooms.get(roomName)?.size || 0;


        io.to(roomName).emit("ROOM_CLOSED", {
          roomCode: normalizedRoomCode,
          reason: "OWNER_LEFT",
          closedAt: new Date().toISOString(),
        });
      } else {
        console.warn(
          "ROOM_CLOSED_SOCKET_UNAVAILABLE:",
          normalizedRoomCode
        );
      }

      return NextResponse.json(
        {
          success: true,
          action: "ROOM_CLOSED",
          message:
            "You left and closed the room successfully.",
          room: {
            id: closedRoom._id.toString(),
            name: closedRoom.name,
            roomCode: closedRoom.roomCode,
            membersCount: closedRoom.members?.length || 0,
            capacity: closedRoom.capacity,
            isActive: closedRoom.isActive,
          },
        },
        { status: 200 }
      );
    }

    const updatedRoom = await Room.findOneAndUpdate(
      {
        _id: room._id,
        roomCode: normalizedRoomCode,
        isActive: true,
        members: {
          $elemMatch: {
            user: userId,
          },
        },
      },
      {
        $pull: {
          members: {
            user: userId,
          },
        },
      },
      {
        new: true,
      }
    );

    if (!updatedRoom) {
      return NextResponse.json(
        {
          success: false,
          code: "LEAVE_FAILED",
          message:
            "Unable to leave the room. You may have already left the room.",
        },
        { status: 409 }
      );
    }

    const io = globalThis.io;
    const roomName = `room:${normalizedRoomCode}`;

    if (io) {

      io.to(roomName).emit("MEMBER_LEFT", {
        roomCode: normalizedRoomCode,
        userId: userId.toString(),
        leftAt: new Date().toISOString(),
      });

    } else {
      console.warn(
        "MEMBER_LEFT_SOCKET_UNAVAILABLE:",
        normalizedRoomCode
      );
    }

    return NextResponse.json(
      {
        success: true,
        action: "MEMBER_LEFT",
        message: "You left the room successfully.",
        room: {
          id: updatedRoom._id.toString(),
          name: updatedRoom.name,
          roomCode: updatedRoom.roomCode,
          owner: updatedRoom.owner?.toString() || null,
          membersCount: updatedRoom.members?.length || 0,
          capacity: updatedRoom.capacity,
          isActive: updatedRoom.isActive,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("LEAVE_ROOM_ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        code: "INTERNAL_SERVER_ERROR",
        message:
          "Something went wrong while leaving the room. Please try again later.",
      },
      { status: 500 }
    );
  }
}