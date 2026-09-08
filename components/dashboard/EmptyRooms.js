import Link from "next/link";
import { ArrowRight, Headphones, Plus, Users } from "lucide-react";

export default function EmptyRooms() {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-dashed border-white/[0.08] bg-white/[0.015] px-5 py-9 sm:px-8 sm:py-10">
      <div className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-[#a6ff00]/[0.04] blur-3xl" />

      <div className="pointer-events-none absolute -bottom-20 left-1/4 h-32 w-32 rounded-full bg-white/[0.02] blur-3xl" />

      <div className="relative z-10 mx-auto flex max-w-xl flex-col items-center text-center">
        <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl border border-white/[0.08] bg-white/[0.025]">
          <Users
            size={21}
            strokeWidth={1.5}
            className="text-white/30"
          />

          <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full border-2 border-[#080808] bg-[#a6ff00] text-black">
            <Plus size={10} strokeWidth={3} />
          </span>
        </div>

        <p className="mt-5 text-[9px] font-semibold uppercase tracking-[0.25em] text-[#a6ff00]/55">
          Nothing here yet
        </p>

        <h3 className="mt-2 text-base font-semibold tracking-[-0.03em] text-white/75 sm:text-lg">
          Your shared spaces are waiting.
        </h3>

        <p className="mt-2 max-w-md text-xs leading-5 text-white/25">
          Create a room and bring someone into your listening session. One
          room, one song, one shared moment.
        </p>

        <div className="mt-6 flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row">
          <Link
            href="/room/create"
            className="group inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[#a6ff00] px-5 text-[10px] font-bold uppercase tracking-[0.1em] text-black transition hover:brightness-110 active:scale-[0.98]"
          >
            <Headphones size={14} strokeWidth={2.2} />

            Create room

            <ArrowRight
              size={13}
              className="transition-transform group-hover:translate-x-0.5"
            />
          </Link>

          <Link
            href="/room/join"
            className="inline-flex h-10 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.02] px-5 text-[10px] font-semibold uppercase tracking-[0.1em] text-white/40 transition hover:border-white/[0.14] hover:bg-white/[0.04] hover:text-white/70"
          >
            Join a room
          </Link>
        </div>
      </div>
    </div>
  );
}