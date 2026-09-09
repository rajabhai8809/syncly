"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Hash,
  LockKeyhole,
  Music2,
  Sparkles,
  Users,
} from "lucide-react";

import JoinRoomForm from "@/components/room/JoinRoomForm";

const ease = [0.22, 1, 0.36, 1];

export default function JoinRoomPage() {
  return (
    <main className="relative min-h-[100svh] overflow-x-hidden bg-[#050505] text-white selection:bg-[#A6FF00] selection:text-black">
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <motion.div
          aria-hidden="true"
          animate={{
            x: [0, 35, -20, 0],
            y: [0, -25, 20, 0],
            scale: [1, 1.08, 0.97, 1],
          }}
          transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -left-40 -top-40 h-[520px] w-[520px] rounded-full bg-[#A6FF00]/[0.05] blur-[130px]"
        />
        <motion.div
          aria-hidden="true"
          animate={{
            x: [0, -30, 25, 0],
            y: [0, 25, -20, 0],
            scale: [1, 0.95, 1.05, 1],
          }}
          transition={{ duration: 24, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -bottom-44 -right-40 h-[500px] w-[500px] rounded-full bg-[#A6FF00]/[0.028] blur-[130px]"
        />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_42%,transparent_0%,#050505_72%)]" />
        <div
          className="absolute inset-0 opacity-[0.018]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,.8) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.8) 1px,transparent 1px)",
            backgroundSize: "52px 52px",
          }}
        />
      </div>

      <header className="relative z-20 mx-auto flex min-h-[72px] w-full max-w-7xl items-center justify-between px-5 py-4 sm:px-8 lg:px-10">
        <Link
          href="/dashboard"
          aria-label="Back to dashboard"
          className="group inline-flex items-center gap-2.5 text-white/45 transition-colors hover:text-white"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.025] transition-all duration-300 group-hover:border-white/[0.16] group-hover:bg-white/[0.05]">
            <ArrowLeft size={15} />
          </span>
          <span className="hidden text-[11px] font-semibold tracking-[0.08em] sm:inline">
            Back to dashboard
          </span>
        </Link>

        <Link
          href="/dashboard"
          aria-label="Syncly dashboard"
          className="group flex items-center gap-[10px] text-[#f1f2ef]"
        >
          <span aria-hidden="true" className="flex h-[20px] w-[18px] shrink-0 items-end gap-[3px]">
            <span className="block h-[12px] w-[5px] rounded-full bg-[#A6FF00] shadow-[0_0_10px_rgba(201,255,56,.3)]" />
            <span className="block h-[19px] w-[5px] rounded-full bg-[#A6FF00] shadow-[0_0_10px_rgba(201,255,56,.3)]" />
          </span>
          <span className="text-[17px] font-bold leading-none tracking-[-0.04em]">
            syncly
          </span>
        </Link>
      </header>

      <section className="relative z-10 mx-auto flex w-full max-w-7xl items-center justify-center px-5 pb-12 pt-7 sm:px-8 sm:pb-16 sm:pt-12 lg:px-10">
        <div className="w-full max-w-5xl">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease }}
            className="mx-auto max-w-2xl text-center"
          >
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#A6FF00]/10 bg-[#A6FF00]/[0.04] px-3 py-1.5">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#A6FF00] shadow-[0_0_10px_rgba(166,255,0,.6)]" />
              <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#A6FF00]/75">
                Enter a listening space
              </span>
            </div>

            <h1 className="text-[clamp(2.25rem,8vw,4.5rem)] font-semibold leading-[0.94] tracking-[-0.065em]">
              Join the
              <span className="block text-white/30">listening room.</span>
            </h1>

            <p className="mx-auto mt-5 max-w-lg text-[13px] leading-6 text-white/35 sm:text-[15px]">
              Paste the room code, connect with everyone inside, and start
              listening together.
            </p>
          </motion.div>

          <div className="mt-9 grid gap-5 lg:mt-11 lg:grid-cols-[280px_minmax(0,1fr)] lg:items-start">
            <motion.aside
              initial={{ opacity: 0, x: -18 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.12, duration: 0.7, ease }}
              className="hidden rounded-[28px] border border-white/[0.07] bg-white/[0.018] p-5 lg:block"
            >
              <div className="flex items-center gap-2 text-[#A6FF00]/75">
                <Sparkles size={15} />
                <span className="text-[9px] font-bold uppercase tracking-[0.18em]">
                  Quick join
                </span>
              </div>

              <div className="mt-6 space-y-5">
                <InfoRow icon={Hash} title="Use your room code" text="Enter the 8-character code shared by the room owner." />
                <InfoRow icon={Users} title="Listen together" text="Your presence appears to other connected members." />
                <InfoRow icon={LockKeyhole} title="Private by design" text="Private rooms require the correct invitation code." />
              </div>

              <div className="mt-7 rounded-2xl border border-white/[0.07] bg-white/[0.025] p-4">
                <div className="flex items-center gap-2 text-white/45">
                  <CheckCircle2 size={14} className="text-[#A6FF00]/70" />
                  <span className="text-[10px] font-bold uppercase tracking-[0.16em]">
                    Ready when you are
                  </span>
                </div>
                <p className="mt-2 text-[11px] leading-5 text-white/25">
                  No room search needed. Just enter the code.
                </p>
              </div>
            </motion.aside>

            <motion.div
              initial={{ opacity: 0, y: 28 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.12, duration: 0.75, ease }}
              className="relative overflow-hidden rounded-[28px] border border-white/[0.08] bg-white/[0.025] p-4 shadow-[0_30px_100px_rgba(0,0,0,.35)] sm:rounded-[32px] sm:p-6"
            >
              <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#A6FF00]/25 to-transparent" />
              <div className="pointer-events-none absolute right-0 top-0 h-40 w-40 rounded-full bg-[#A6FF00]/[0.035] blur-[70px]" />

              <div className="relative mb-5 flex items-center justify-between px-1">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/25">
                    Room access
                  </p>
                  <p className="mt-1 text-sm font-medium text-white/70">
                    Enter your invitation
                  </p>
                </div>
                <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/[0.07] bg-white/[0.025] text-[#A6FF00]/70">
                  <Music2 size={15} />
                </div>
              </div>

              <JoinRoomForm />

              <div className="mt-6 flex flex-col items-center gap-3 border-t border-white/[0.06] pt-5 sm:flex-row sm:justify-between">
                <p className="text-center text-[10px] text-white/20 sm:text-left">
                  Need your own listening space?
                </p>

                <Link
                  href="/room/create"
                  className="group inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.025] px-4 text-[10px] font-bold uppercase tracking-[0.14em] text-white/50 transition-all duration-300 hover:border-[#A6FF00]/20 hover:bg-[#A6FF00] hover:text-black"
                >
                  Create a room
                  <ArrowRight size={13} className="transition-transform duration-300 group-hover:translate-x-0.5" />
                </Link>
              </div>
            </motion.div>
          </div>
        </div>
      </section>
    </main>
  );
}

function InfoRow({ icon: Icon, title, text }) {
  return (
    <div className="flex gap-3">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/[0.07] bg-white/[0.025] text-white/45">
        <Icon size={15} />
      </span>
      <div>
        <p className="text-xs font-semibold text-white/65">{title}</p>
        <p className="mt-1 text-[11px] leading-5 text-white/25">{text}</p>
      </div>
    </div>
  );
}
