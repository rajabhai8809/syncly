"use client";

import Link from "next/link";
import {
  ArrowRight,
  Lock,
  Plus,
  Users,
} from "lucide-react";

import RoomCard from "@/components/dashboard/RoomCard";

export default function RoomSection({
  rooms = [],
}) {
  const safeRooms = Array.isArray(rooms)
    ? rooms
    : [];

  return (
    <section>
      <div className="mb-3 flex items-end justify-between gap-4">
        <div>
          <p className="text-[9px] font-semibold uppercase tracking-[0.22em] text-white/20">
            Shared spaces
          </p>

          <h2 className="mt-1 text-sm font-medium text-white/65">
            Your rooms
          </h2>
        </div>

        {safeRooms.length > 0 && (
          <Link
            href="/room/create"
            className="group inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-white/25 transition hover:text-[#a6ff00]"
          >
            New room
            <ArrowRight
              size={12}
              className="transition-transform group-hover:translate-x-0.5"
            />
          </Link>
        )}
      </div>

      {safeRooms.length === 0 ? (
        <div className="relative overflow-hidden rounded-2xl border border-dashed border-white/[0.08] bg-white/[0.012] px-5 py-12 text-center sm:px-8 sm:py-14">
          <div className="pointer-events-none absolute left-1/2 top-0 h-32 w-32 -translate-x-1/2 rounded-full bg-[#a6ff00]/[0.025] blur-3xl" />

          <div className="relative mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-white/[0.06] bg-white/[0.025] text-white/20">
            <Users size={18} />
          </div>

          <h3 className="relative mt-4 text-sm font-medium text-white/55">
            No rooms yet
          </h3>

          <p className="relative mx-auto mt-2 max-w-sm text-[11px] leading-5 text-white/20">
            Create your first listening room and
            invite someone to share the same song,
            at the same moment.
          </p>

          <div className="relative mt-5 flex flex-col items-center justify-center gap-2 sm:flex-row">
            <Link
              href="/room/create"
              className="inline-flex items-center gap-2 rounded-xl bg-white/[0.06] px-4 py-2.5 text-[10px] font-bold uppercase tracking-wider text-white/50 transition hover:bg-[#a6ff00] hover:text-black"
            >
              <Plus size={13} />
              Create your first room
            </Link>

            <Link
              href="/room/join"
              className="inline-flex items-center gap-2 rounded-xl border border-white/[0.06] px-4 py-2.5 text-[10px] font-bold uppercase tracking-wider text-white/25 transition hover:border-white/[0.12] hover:text-white/60"
            >
              <ArrowRight size={12} />
              Join a room
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {safeRooms.map((room) => (
            <RoomCard
              key={room.id}
              room={room}
            />
          ))}
        </div>
      )}
    </section>
  );
}