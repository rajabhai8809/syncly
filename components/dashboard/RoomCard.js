import Link from "next/link";
import {
  ArrowRight,
  LockKeyhole,
  Users,
  Radio,
} from "lucide-react";

export default function RoomCard({ room }) {
  const memberCount = room?.memberCount ?? 0;
  const capacity = room?.capacity ?? 10;

  return (
    <Link
      href={`/room/${room.code}`}
      className="group relative block overflow-hidden rounded-2xl border border-white/[0.07] bg-white/[0.02] p-5 transition duration-300 hover:border-[#a6ff00]/15 hover:bg-white/[0.035]"
    >
      {/* Ambient glow */}
      <div className="pointer-events-none absolute -right-12 -top-12 h-32 w-32 rounded-full bg-[#a6ff00]/[0.045] blur-3xl opacity-0 transition duration-500 group-hover:opacity-100" />

      <div className="relative z-10">
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#a6ff00]/[0.08] text-[#a6ff00]">
            <Radio size={18} strokeWidth={1.8} />
          </div>

          <ArrowRight
            size={17}
            strokeWidth={1.8}
            className="mt-1 text-white/20 transition duration-300 group-hover:translate-x-1 group-hover:text-[#a6ff00]/70"
          />
        </div>

        {/* Room info */}
        <div className="mt-6">
          <div className="flex items-center gap-2">
            <h3 className="truncate text-sm font-semibold text-white/85">
              {room?.name || "Untitled room"}
            </h3>

            {room?.isPrivate && (
              <LockKeyhole
                size={13}
                strokeWidth={1.8}
                className="shrink-0 text-white/25"
              />
            )}
          </div>

          <p className="mt-1 text-[10px] uppercase tracking-[0.14em] text-white/20">
            {room?.code || "--------"}
          </p>
        </div>

        {/* Footer */}
        <div className="mt-6 flex items-center justify-between border-t border-white/[0.06] pt-4">
          <div className="flex items-center gap-1.5 text-white/30">
            <Users size={13} strokeWidth={1.8} />

            <span className="text-[10px]">
              {memberCount}/{capacity} listening
            </span>
          </div>

          <span
            className={`flex items-center gap-1.5 text-[9px] font-medium uppercase tracking-[0.12em] ${
              room?.isActive === false
                ? "text-white/20"
                : "text-[#a6ff00]/60"
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                room?.isActive === false
                  ? "bg-white/20"
                  : "bg-[#a6ff00]"
              }`}
            />

            {room?.isActive === false ? "Offline" : "Live"}
          </span>
        </div>
      </div>
    </Link>
  );
}