import Link from "next/link";
import {
  ArrowRight,
  KeyRound,
  Plus,
  Radio,
} from "lucide-react";

export default function QuickActions() {
  return (
    <section>
      <div className="mb-3">
        <p className="text-[9px] font-semibold uppercase tracking-[0.22em] text-white/20">
          Get started
        </p>

        <h2 className="mt-1 text-sm font-medium text-white/65">
          Start listening together
        </h2>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {/* Create Room */}
        <Link
          href="/room/create"
          className="group relative overflow-hidden rounded-2xl border border-white/[0.07] bg-white/[0.018] p-5 transition duration-300 hover:border-[#a6ff00]/20 hover:bg-[#a6ff00]/[0.025]"
        >
          {/* Glow */}
          <div className="pointer-events-none absolute -right-12 -top-12 h-32 w-32 rounded-full bg-[#a6ff00]/[0.04] blur-3xl transition group-hover:bg-[#a6ff00]/[0.08]" />

          <div className="relative flex items-start justify-between">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#a6ff00]/10 bg-[#a6ff00]/[0.04] text-[#a6ff00]">
              <Plus size={17} />
            </div>

            <ArrowRight
              size={15}
              className="text-white/20 transition duration-300 group-hover:translate-x-1 group-hover:text-[#a6ff00]"
            />
          </div>

          <div className="relative mt-5">
            <p className="text-sm font-semibold text-white/70">
              Create a room
            </p>

            <p className="mt-1.5 max-w-sm text-[11px] leading-5 text-white/25">
              Start a shared listening session and
              invite your people.
            </p>
          </div>

          <div className="relative mt-5 flex items-center gap-2 text-[9px] font-semibold uppercase tracking-wider text-[#a6ff00]/50 transition group-hover:text-[#a6ff00]">
            <Radio size={11} />
            Start a session
          </div>
        </Link>

        {/* Join Room */}
        <Link
          href="/room/join"
          className="group relative overflow-hidden rounded-2xl border border-white/[0.07] bg-white/[0.018] p-5 transition duration-300 hover:border-white/[0.14] hover:bg-white/[0.025]"
        >
          <div className="pointer-events-none absolute -right-12 -top-12 h-32 w-32 rounded-full bg-white/[0.02] blur-3xl transition group-hover:bg-white/[0.04]" />

          <div className="relative flex items-start justify-between">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.07] bg-white/[0.025] text-white/40 transition group-hover:text-white/70">
              <KeyRound size={16} />
            </div>

            <ArrowRight
              size={15}
              className="text-white/20 transition duration-300 group-hover:translate-x-1 group-hover:text-white/60"
            />
          </div>

          <div className="relative mt-5">
            <p className="text-sm font-semibold text-white/70">
              Join a room
            </p>

            <p className="mt-1.5 max-w-sm text-[11px] leading-5 text-white/25">
              Have a room code? Enter it and jump
              straight into the session.
            </p>
          </div>

          <div className="relative mt-5 flex items-center gap-2 text-[9px] font-semibold uppercase tracking-wider text-white/25 transition group-hover:text-white/50">
            <KeyRound size={11} />
            Enter room code
          </div>
        </Link>
      </div>
    </section>
  );
}