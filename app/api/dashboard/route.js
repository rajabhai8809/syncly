import { NextResponse } from "next/server";

import { auth } from "@/auth";
import connectDB from "@/lib/mongodb";
import Room from "@/models/Room";

export async function GET() {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json(
        {
          success: false,
          error: "Authentication required.",
        },
        { status: 401 }
      );
    }

    const userId = session.user.id;

    await connectDB();

    /*
     * ---------------------------------------------------------
     * FIND ROOMS WHERE CURRENT USER IS A MEMBER
     * ---------------------------------------------------------
     *
     * We intentionally query membership on the backend.
     * Frontend never decides which rooms belong to the user.
     */
    const rooms = await Room.find({
      status: { $ne: "closed" },
      "members.user": userId,
    })
      .populate("owner", "name email image")
      .populate("members.user", "name email image")
      .sort({ updatedAt: -1 })
      .limit(50)
      .lean();

    const safeRooms = rooms.map((room) => {
      const members = Array.isArray(room.members)
        ? room.members
        : [];

      const onlineMembers = members.filter(
        (member) =>
          member?.connectionState === "online" ||
          member?.isOnline === true
      ).length;

      return {
        id: room._id.toString(),

        name:
          room.name ||
          room.title ||
          "Untitled room",

        code: room.roomCode,

        isPrivate:
          room.isPrivate !== false,

        status: room.status || "active",

        capacity:
          Number(room.capacity || room.maxMembers || 0) || null,

        memberCount: members.length,

        onlineMemberCount: onlineMembers,

        owner: room.owner
          ? {
              id: room.owner._id?.toString(),
              name: room.owner.name || "",
              image: room.owner.image || null,
            }
          : null,

        playback: {
          songId: room.playback?.songId || null,
          isPlaying: Boolean(
            room.playback?.isPlaying
          ),
          position: Number(
            room.playback?.position || 0
          ),
          version: Number(
            room.playback?.version || 0
          ),
          updatedAt:
            room.playback?.updatedAt || null,
        },

        updatedAt: room.updatedAt || null,
        createdAt: room.createdAt || null,
      };
    });

    /*
     * ---------------------------------------------------------
     * STATS
     * ---------------------------------------------------------
     *
     * Listening history will become a proper collection later.
     * For now we derive what is safely available from rooms.
     */

    const totalRooms = safeRooms.length;

    const activeRooms = safeRooms.filter(
      (room) =>
        room.status === "active" ||
        room.status === "open"
    ).length;

    const peopleSynced = safeRooms.reduce(
      (total, room) =>
        total +
        Math.max(
          0,
          room.memberCount - 1
        ),
      0
    );

    /*
     * Listening time / songs played need playback-event/history
     * data. We keep them at zero until that system exists instead
     * of showing fake numbers.
     */
    const stats = {
      listeningTimeMinutes: 0,
      songsPlayed: 0,
      roomsJoined: totalRooms,
      peopleSynced,
      activeRooms,
    };

    /*
     * Recently played will be connected to real playback history
     * in the next stage.
     */
    const recentlyPlayed = [];

    return NextResponse.json(
      {
        success: true,

        data: {
          user: {
            id: session.user.id,
            name: session.user.name || "",
            email: session.user.email || "",
            image: session.user.image || null,
          },

          stats,

          rooms: safeRooms,

          recentlyPlayed,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("DASHBOARD_GET_ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        error: "Unable to load dashboard.",
      },
      { status: 500 }
    );
  }
}