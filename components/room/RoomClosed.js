"use client";

import { motion } from "framer-motion";
import {
  ArrowRight,
  Home,
  Radio,
  RotateCcw,
} from "lucide-react";

const ease = [0.22, 1, 0.36, 1];

export default function RoomClosed({
  roomCode,
  onBack,
  onCreateRoom,
  onJoinRoom,
}) {
  return (
    <main className="relative flex min-h-[100svh] items-center justify-center overflow-hidden bg-[#050505] px-5 py-10 text-white">
      {/* Ambient background */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <motion.div
          animate={{
            scale: [1, 1.1, 1],
            opacity: [0.25, 0.45, 0.25],
          }}
          transition={{
            duration: 5,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="absolute left-1/2 top-1/2 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-red-400/[0.035] blur-[130px]"
        />

        <div
          className="absolute inset-0 opacity-[0.022]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,.8) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.8) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />

        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_10%,#050505_82%)]" />
      </div>

      <motion.div
        initial={{
          opacity: 0,
          y: 24,
          scale: 0.96,
          filter: "blur(8px)",
        }}
        animate={{
          opacity: 1,
          y: 0,
          scale: 1,
          filter: "blur(0px)",
        }}
        transition={{
          duration: 0.65,
          ease,
        }}
        className="relative z-10 w-full max-w-md rounded-[32px] border border-white/[0.07] bg-white/[0.018] p-7 text-center shadow-2xl shadow-black/50 backdrop-blur-2xl sm:p-9"
      >
        {/* Icon */}
        <motion.div
          initial={{
            opacity: 0,
            scale: 0.7,
            rotate: -10,
          }}
          animate={{
            opacity: 1,
            scale: 1,
            rotate: 0,
          }}
          transition={{
            delay: 0.12,
            duration: 0.5,
            ease,
          }}
          className="relative mx-auto flex h-20 w-20 items-center justify-center rounded-[26px] border border-red-300/10 bg-red-300/[0.045]"
        >
          <Radio
            size={29}
            className="text-red-300/65"
          />

          <motion.span
            animate={{
              scale: [1, 1.25, 1],
              opacity: [0.2, 0.5, 0.2],
            }}
            transition={{
              duration: 2.2,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="absolute inset-0 rounded-[26px] border border-red-300/10"
          />
        </motion.div>

        <p className="mt-7 text-[8px] font-semibold uppercase tracking-[0.26em] text-red-300/45">
          Room closed
        </p>

        <h1 className="mt-2 text-2xl font-semibold tracking-[-0.045em] sm:text-3xl">
          This room has ended
        </h1>

        <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-white/25">
          The listening session is no longer active.
          You can create a new room or join another
          session.
        </p>

        {roomCode && (
          <div className="mx-auto mt-5 inline-flex items-center gap-2 rounded-full border border-white/[0.06] bg-white/[0.02] px-3 py-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-red-300/60" />

            <span className="font-mono text-[8px] tracking-[0.18em] text-white/20">
              {roomCode}
            </span>
          </div>
        )}

        {/* Primary actions */}
        <div className="mt-7 grid gap-2.5">
          <motion.button
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.98 }}
            type="button"
            onClick={onCreateRoom}
            className="flex h-12 items-center justify-center gap-2 rounded-2xl bg-[#a6ff00] text-[9px] font-bold uppercase tracking-[0.16em] text-black shadow-[0_0_25px_rgba(166,255,0,.12)]"
          >
            Create new room
            <ArrowRight size={14} />
          </motion.button>

          <motion.button
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.98 }}
            type="button"
            onClick={onJoinRoom}
            className="flex h-12 items-center justify-center gap-2 rounded-2xl border border-white/[0.07] bg-white/[0.02] text-[9px] font-semibold uppercase tracking-[0.16em] text-white/35 transition hover:text-white/70"
          >
            <RotateCcw size={13} />
            Join another room
          </motion.button>

          <motion.button
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.98 }}
            type="button"
            onClick={onBack}
            className="flex h-11 items-center justify-center gap-2 rounded-2xl text-[9px] font-semibold uppercase tracking-[0.16em] text-white/15 transition hover:text-white/50"
          >
            <Home size={13} />
            Back to dashboard
          </motion.button>
        </div>

        <p className="mt-7 text-[8px] uppercase tracking-[0.22em] text-white/[0.08]">
          one song · same moment · syncly
        </p>
      </motion.div>
    </main>
  );
}