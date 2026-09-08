"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowLeft, Music2 } from "lucide-react";

import JoinRoomForm from "@/components/room/JoinRoomForm";

export default function JoinRoomPage() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-[#050505] text-white">
      {/* Ambient background */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <motion.div
          animate={{
            x: [0, 35, -20, 0],
            y: [0, -25, 20, 0],
            scale: [1, 1.08, 0.96, 1],
          }}
          transition={{
            duration: 18,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="absolute left-[-15%] top-[-10%] h-[420px] w-[420px] rounded-full bg-[#a6ff00]/[0.055] blur-[110px]"
        />

        <motion.div
          animate={{
            x: [0, -30, 25, 0],
            y: [0, 25, -20, 0],
            scale: [1, 0.94, 1.06, 1],
          }}
          transition={{
            duration: 22,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="absolute bottom-[-15%] right-[-10%] h-[380px] w-[380px] rounded-full bg-[#a6ff00]/[0.035] blur-[110px]"
        />

        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,#050505_72%)]" />

        <div
          className="absolute inset-0 opacity-[0.025]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,.8) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.8) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />
      </div>

      {/* Header */}
      <header className="relative z-10 mx-auto flex w-full max-w-7xl items-center justify-between px-5 py-5 sm:px-8 lg:px-10">
        <Link
          href="/dashboard"
          className="group inline-flex items-center gap-2.5 text-sm font-medium text-white/55 transition hover:text-white"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.025] transition group-hover:border-white/[0.15] group-hover:bg-white/[0.05]">
            <ArrowLeft size={16} />
          </span>

          <span className="hidden sm:inline">
            Back to dashboard
          </span>
        </Link>

        <Link
          href="/dashboard"
          className="group flex items-center gap-2"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#a6ff00] text-black shadow-[0_0_25px_rgba(166,255,0,0.12)]">
            <Music2 size={16} strokeWidth={2.5} />
          </span>

          <span className="text-sm font-bold tracking-tight">
            Syncly
          </span>
        </Link>
      </header>

      {/* Main */}
      <section className="relative z-10 mx-auto flex min-h-[calc(100vh-81px)] w-full max-w-7xl items-center justify-center px-5 pb-12 pt-8 sm:px-8 sm:pt-12 lg:px-10">
        <div className="w-full max-w-2xl">
          {/* Heading */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.65,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="mb-8 text-center"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{
                delay: 0.08,
                duration: 0.5,
              }}
              className="mx-auto mb-5 inline-flex items-center gap-2 rounded-full border border-[#a6ff00]/10 bg-[#a6ff00]/[0.04] px-3 py-1.5"
            >
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#a6ff00]" />

              <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#a6ff00]/80">
                Enter a listening space
              </span>
            </motion.div>

            <h1 className="text-3xl font-semibold tracking-[-0.04em] text-white sm:text-5xl">
              Join the
              <span className="block text-white/35">
                listening room.
              </span>
            </h1>

            <p className="mx-auto mt-4 max-w-md text-sm leading-6 text-white/35 sm:text-[15px]">
              Enter the room code and join everyone
              listening together.
            </p>
          </motion.div>

          <JoinRoomForm />

          {/* Create room fallback */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.35 }}
            className="mt-6 text-center text-xs text-white/25"
          >
            Don't have a room?

            <Link
              href="/room/create"
              className="ml-1.5 font-semibold text-[#a6ff00]/70 transition hover:text-[#a6ff00]"
            >
              Create one
            </Link>
          </motion.p>
        </div>
      </section>
    </main>
  );
}