"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Compass,
  Home,
} from "lucide-react";

export default function NotFound() {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#050505] px-4 text-white sm:px-6">
      {/* Background */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <motion.div
          initial={{ opacity: 0, scale: 0.7 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{
            duration: 1.2,
            ease: "easeOut",
          }}
          className="absolute left-1/2 top-1/2 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#a6ff00]/[0.035] blur-[140px] sm:h-[600px] sm:w-[600px]"
        />

        <div
          className="absolute inset-0 opacity-[0.025]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.8) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.8) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />

        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,#050505_82%)]" />
      </div>

      {/* Header */}
      <header className="absolute inset-x-0 top-0 z-20">
        <div className="mx-auto flex h-[72px] max-w-[1200px] items-center justify-center px-4 sm:px-6">
          <Link
            href="/"
            className="group flex items-center gap-2"
          >
            <span className="relative flex h-7 w-7 items-center justify-center">
              <span className="absolute h-7 w-7 rounded-full border border-[#a6ff00]/25" />

              <span className="absolute h-4 w-4 rounded-full border border-[#a6ff00]/15" />

              <motion.span
                animate={{
                  scale: [1, 1.18, 1],
                  opacity: [0.8, 1, 0.8],
                }}
                transition={{
                  duration: 2.5,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className="absolute h-2 w-2 rounded-full bg-[#a6ff00] shadow-[0_0_14px_rgba(166,255,0,0.55)]"
              />
            </span>

            <span className="text-sm font-semibold tracking-[-0.02em]">
              syncly
            </span>
          </Link>
        </div>
      </header>

      {/* Content */}
      <motion.div
        initial={{
          opacity: 0,
          y: 24,
        }}
        animate={{
          opacity: 1,
          y: 0,
        }}
        transition={{
          duration: 0.65,
          ease: [0.22, 1, 0.36, 1],
        }}
        className="relative z-10 w-full max-w-xl text-center"
      >
        {/* Orb */}
        <div className="relative mx-auto h-36 w-36 sm:h-44 sm:w-44">
          <motion.div
            animate={{
              rotate: 360,
            }}
            transition={{
              duration: 20,
              repeat: Infinity,
              ease: "linear",
            }}
            className="absolute inset-0 rounded-full border border-white/[0.06]"
          />

          <motion.div
            animate={{
              rotate: -360,
            }}
            transition={{
              duration: 14,
              repeat: Infinity,
              ease: "linear",
            }}
            className="absolute inset-5 rounded-full border border-[#a6ff00]/10"
          />

          <div className="absolute inset-0 flex items-center justify-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-full border border-[#a6ff00]/10 bg-[#a6ff00]/[0.035] shadow-[0_0_70px_rgba(166,255,0,0.06)] sm:h-24 sm:w-24">
              <Compass
                size={30}
                strokeWidth={1.2}
                className="text-[#a6ff00]/60"
              />
            </div>
          </div>

          <span className="absolute left-1/2 top-0 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-[#a6ff00] shadow-[0_0_12px_rgba(166,255,0,0.7)]" />
        </div>

        <p className="mt-9 text-[9px] font-semibold uppercase tracking-[0.3em] text-[#a6ff00]/55">
          Signal not found
        </p>

        <h1 className="mt-4 text-[72px] font-semibold leading-none tracking-[-0.07em] text-white sm:text-[96px]">
          404
        </h1>

        <h2 className="mt-4 text-lg font-medium tracking-[-0.02em] text-white/65 sm:text-xl">
          This space doesn&apos;t exist.
        </h2>

        <p className="mx-auto mt-3 max-w-md text-xs leading-6 text-white/25 sm:text-sm">
          The page you&apos;re looking for may have moved,
          disappeared, or never existed in the first
          place.
        </p>

        {/* Actions */}
        <div className="mt-8 flex flex-col justify-center gap-2.5 sm:flex-row">
          <Link
            href="/"
            className="group inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#a6ff00] px-5 text-[10px] font-bold uppercase tracking-wider text-black transition hover:brightness-105 active:scale-[0.98]"
          >
            <Home size={13} />

            Back home

            <ArrowRight
              size={13}
              className="transition-transform group-hover:translate-x-0.5"
            />
          </Link>

          <Link
            href="/dashboard"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-white/[0.07] bg-white/[0.02] px-5 text-[10px] font-semibold uppercase tracking-wider text-white/35 transition hover:border-white/[0.12] hover:text-white/65"
          >
            Open dashboard
          </Link>
        </div>

        {/* Bottom line */}
        <div className="mt-10 flex items-center justify-center gap-2">
          <span className="h-px w-8 bg-white/[0.06]" />

          <span className="text-[8px] uppercase tracking-[0.2em] text-white/10">
            One song. Same moment.
          </span>

          <span className="h-px w-8 bg-white/[0.06]" />
        </div>
      </motion.div>

      {/* Bottom back */}
      <Link
        href="/"
        className="absolute bottom-6 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2 text-[9px] uppercase tracking-wider text-white/15 transition hover:text-white/40"
      >
        <ArrowLeft size={11} />
        Syncly
      </Link>
    </main>
  );
}