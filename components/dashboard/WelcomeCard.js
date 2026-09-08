import Link from "next/link";
import { ArrowUpRight, Headphones } from "lucide-react";

export default function WelcomeCard({ user }) {
  const firstName = user?.name?.split(" ")[0] || "User";

  return (
    <section className="relative overflow-hidden rounded-[28px] border border-white/[0.08] bg-[#0a0a0a] p-6 sm:p-8 lg:p-10">
      {/* Ambient glow */}
      <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-[#a6ff00]/[0.07] blur-[90px]" />

      <div className="pointer-events-none absolute bottom-[-100px] right-[15%] h-48 w-48 rounded-full bg-[#a6ff00]/[0.025] blur-[80px]" />

      {/* Decorative circle */}
      <div className="pointer-events-none absolute right-[-55px] top-1/2 hidden h-56 w-56 -translate-y-1/2 rounded-full border border-[#a6ff00]/[0.06] sm:block" />

      <div className="relative z-10 max-w-3xl">
        {/* Eyebrow */}
        <div className="mb-5 flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-[#a6ff00] shadow-[0_0_12px_rgba(166,255,0,0.7)]" />

          <p className="text-[9px] font-semibold uppercase tracking-[0.28em] text-[#a6ff00]/75">
            Your listening space
          </p>
        </div>

        {/* Heading */}
        <h1 className="text-[2.35rem] font-semibold leading-[0.98] tracking-[-0.06em] text-white sm:text-5xl lg:text-6xl">
          Welcome back,
          <br />
          <span className="text-white/35">{firstName}.</span>
        </h1>

        {/* Description */}
        <p className="mt-5 max-w-xl text-sm leading-6 text-white/40 sm:text-base sm:leading-7">
          Music feels different when you share the moment. Start a room and
          listen together, no matter how far apart you are.
        </p>

        {/* Actions */}
        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
          <Link
            href="/room/create"
            className="group inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#a6ff00] px-5 text-xs font-bold uppercase tracking-[0.08em] text-black transition hover:brightness-110 active:scale-[0.98]"
          >
            <Headphones size={16} strokeWidth={2.2} />

            Start listening

            <ArrowUpRight
              size={15}
              strokeWidth={2.2}
              className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            />
          </Link>

          <Link
            href="/dashboard/rooms"
            className="inline-flex h-11 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.02] px-5 text-xs font-semibold uppercase tracking-[0.08em] text-white/55 transition hover:border-white/[0.14] hover:bg-white/[0.04] hover:text-white"
          >
            View rooms
          </Link>
        </div>
      </div>

      {/* Bottom metadata */}
      <div className="relative z-10 mt-8 flex items-center gap-4 border-t border-white/[0.06] pt-5 sm:mt-10 sm:pt-6">
        <div className="flex -space-x-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#0a0a0a] bg-white/[0.08] text-[9px] text-white/30">
            +
          </div>

          <div className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#0a0a0a] bg-white/[0.05] text-[9px] text-white/20">
            +
          </div>
        </div>

        <p className="text-[10px] text-white/25">
          Your next shared moment starts here.
        </p>
      </div>
    </section>
  );
}