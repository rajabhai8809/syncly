"use client";

import { motion } from "framer-motion";

export default function Loading() {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#050505] text-white">
      {/* Background */}
      <div className="pointer-events-none fixed inset-0">
        <div
          className="absolute inset-0 opacity-[0.025]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.8) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.8) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />

        <motion.div
          animate={{
            scale: [0.85, 1, 0.85],
            opacity: [0.02, 0.05, 0.02],
          }}
          transition={{
            duration: 3,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="absolute left-1/2 top-1/2 h-[360px] w-[360px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#a6ff00] blur-[120px]"
        />
      </div>

      <div className="relative z-10 flex flex-col items-center">
        {/* Syncly Orb */}
        <div className="relative flex h-24 w-24 items-center justify-center">
          {/* Outer ring */}
          <motion.div
            animate={{
              rotate: 360,
            }}
            transition={{
              duration: 3,
              repeat: Infinity,
              ease: "linear",
            }}
            className="absolute inset-0 rounded-full border border-[#a6ff00]/15 border-t-[#a6ff00]/70"
          />

          {/* Middle ring */}
          <motion.div
            animate={{
              rotate: -360,
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: "linear",
            }}
            className="absolute inset-4 rounded-full border border-white/[0.06] border-b-white/20"
          />

          {/* Core */}
          <motion.div
            animate={{
              scale: [0.85, 1.05, 0.85],
              opacity: [0.6, 1, 0.6],
            }}
            transition={{
              duration: 1.8,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="h-3 w-3 rounded-full bg-[#a6ff00] shadow-[0_0_24px_rgba(166,255,0,0.7)]"
          />
        </div>

        {/* Brand */}
        <motion.div
          initial={{
            opacity: 0,
            y: 8,
          }}
          animate={{
            opacity: 1,
            y: 0,
          }}
          transition={{
            delay: 0.15,
            duration: 0.4,
          }}
          className="mt-6"
        >
          <p className="text-sm font-semibold tracking-[-0.02em]">
            syncly
          </p>

          <p className="mt-2 text-center text-[8px] font-semibold uppercase tracking-[0.28em] text-white/20">
            Connecting moments
          </p>
        </motion.div>

        {/* Progress */}
        <div className="mt-7 h-px w-32 overflow-hidden bg-white/[0.06]">
          <motion.div
            initial={{
              x: "-100%",
            }}
            animate={{
              x: "100%",
            }}
            transition={{
              duration: 1.25,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="h-full w-1/2 bg-[#a6ff00]"
          />
        </div>
      </div>

      {/* Footer */}
      <div className="absolute bottom-7 left-1/2 -translate-x-1/2 whitespace-nowrap">
        <p className="text-[8px] uppercase tracking-[0.2em] text-white/10">
          One song. Same moment.
        </p>
      </div>
    </main>
  );
}