"use client";

import { useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowRight,
  Home,
  RefreshCw,
} from "lucide-react";

export default function GlobalError({
  error,
  reset,
}) {
  useEffect(() => {
    console.error("SYNCly_APP_ERROR:", error);
  }, [error]);

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#050505] px-4 text-white sm:px-6">
      {/* Background */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <motion.div
          initial={{
            opacity: 0,
            scale: 0.75,
          }}
          animate={{
            opacity: 1,
            scale: 1,
          }}
          transition={{
            duration: 1,
            ease: "easeOut",
          }}
          className="absolute left-1/2 top-1/2 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-red-400/[0.025] blur-[140px] sm:h-[600px] sm:w-[600px]"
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
            className="flex items-center gap-2"
          >
            <span className="relative flex h-7 w-7 items-center justify-center">
              <span className="absolute h-7 w-7 rounded-full border border-[#a6ff00]/25" />

              <span className="absolute h-4 w-4 rounded-full border border-[#a6ff00]/15" />

              <span className="h-2 w-2 rounded-full bg-[#a6ff00] shadow-[0_0_14px_rgba(166,255,0,0.55)]" />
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
          duration: 0.6,
          ease: [0.22, 1, 0.36, 1],
        }}
        className="relative z-10 w-full max-w-lg text-center"
      >
        {/* Error icon */}
        <motion.div
          animate={{
            y: [0, -5, 0],
          }}
          transition={{
            duration: 3,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl border border-red-400/[0.1] bg-red-400/[0.025]"
        >
          <AlertTriangle
            size={27}
            strokeWidth={1.4}
            className="text-red-300/60"
          />
        </motion.div>

        <p className="mt-7 text-[9px] font-semibold uppercase tracking-[0.3em] text-red-300/40">
          Connection interrupted
        </p>

        <h1 className="mt-4 text-3xl font-semibold tracking-[-0.045em] text-white sm:text-4xl">
          Something went wrong.
        </h1>

        <p className="mx-auto mt-3 max-w-md text-xs leading-6 text-white/25 sm:text-sm">
          Syncly couldn&apos;t complete this request.
          Your account and listening spaces are safe.
          Try again or return to the dashboard.
        </p>

        {/* Actions */}
        <div className="mt-8 flex flex-col justify-center gap-2.5 sm:flex-row">
          <button
            type="button"
            onClick={() => reset()}
            className="group inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#a6ff00] px-5 text-[10px] font-bold uppercase tracking-wider text-black transition hover:brightness-105 active:scale-[0.98]"
          >
            <RefreshCw
              size={13}
              className="transition-transform group-hover:rotate-180"
            />

            Try again
          </button>

          <Link
            href="/dashboard"
            className="group inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-white/[0.07] bg-white/[0.02] px-5 text-[10px] font-semibold uppercase tracking-wider text-white/35 transition hover:border-white/[0.12] hover:text-white/65"
          >
            <Home size={13} />

            Dashboard

            <ArrowRight
              size={12}
              className="transition-transform group-hover:translate-x-0.5"
            />
          </Link>
        </div>

        {/* Status */}
        <div className="mx-auto mt-9 flex w-fit items-center gap-2 rounded-full border border-white/[0.05] bg-white/[0.015] px-3 py-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-red-300/50" />

          <span className="text-[8px] font-semibold uppercase tracking-[0.18em] text-white/20">
            Temporary system error
          </span>
        </div>

        {/* Brand line */}
        <div className="mt-9 flex items-center justify-center gap-2">
          <span className="h-px w-8 bg-white/[0.06]" />

          <span className="text-[8px] uppercase tracking-[0.2em] text-white/10">
            One song. Same moment.
          </span>

          <span className="h-px w-8 bg-white/[0.06]" />
        </div>
      </motion.div>
    </main>
  );
}