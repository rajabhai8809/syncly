"use client";

import { motion } from "framer-motion";
import {
  Headphones,
  Music2,
  Radio,
} from "lucide-react";

const ease = [0.22, 1, 0.36, 1];

export default function RoomPlayer({
  room,
  song,
  isPlaying = false,
  position = 0,
  duration = 0,
  onPlay,
  onPause,
}) {
  const currentSong =
    song ||
    room?.playback?.song ||
    null;

  const title =
    currentSong?.title ||
    currentSong?.name ||
    "Nothing playing";

  const artist =
    currentSong?.artist ||
    currentSong?.artists?.join?.(", ") ||
    "Choose a song to begin";

  const progress =
    duration > 0
      ? Math.min(100, Math.max(0, (position / duration) * 100))
      : 0;

  return (
    <motion.section
      initial={{ opacity: 0, scale: 0.985, y: 16 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.7, ease }}
      className="relative min-h-[430px] overflow-hidden rounded-[30px] border border-white/[0.07] bg-[#090909] shadow-2xl shadow-black/30 sm:min-h-[520px]"
    >
      {/* Ambient artwork glow */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <motion.div
          animate={{
            scale: isPlaying ? [1, 1.12, 1] : 1,
            opacity: isPlaying ? [0.45, 0.65, 0.45] : 0.35,
          }}
          transition={{
            duration: 7,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="absolute left-1/2 top-[12%] h-[340px] w-[340px] -translate-x-1/2 rounded-full bg-[#a6ff00]/[0.055] blur-[110px]"
        />

        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_10%,#090909_78%)]" />

        <div
          className="absolute inset-0 opacity-[0.025]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,.8) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.8) 1px, transparent 1px)",
            backgroundSize: "44px 44px",
          }}
        />
      </div>

      {/* Top status */}
      <div className="relative z-10 flex items-center justify-between p-5 sm:p-7">
        <div className="flex items-center gap-2 rounded-full border border-[#a6ff00]/10 bg-[#a6ff00]/[0.035] px-3 py-1.5">
          <span className="relative flex h-1.5 w-1.5">
            <span
              className={`absolute inset-0 rounded-full bg-[#a6ff00]/50 ${
                isPlaying ? "animate-ping" : ""
              }`}
            />
            <span className="relative h-1.5 w-1.5 rounded-full bg-[#a6ff00]" />
          </span>

          <span className="text-[8px] font-semibold uppercase tracking-[0.2em] text-[#a6ff00]/60">
            {isPlaying ? "Synced live" : "Ready to sync"}
          </span>
        </div>

        <Radio size={14} className="text-white/15" />
      </div>

      {/* Center */}
      <div className="relative z-10 flex flex-col items-center px-5 pb-8 pt-8 text-center sm:pt-12">
        <motion.div
          animate={{
            rotate: isPlaying ? 360 : 0,
          }}
          transition={{
            duration: 18,
            repeat: isPlaying ? Infinity : 0,
            ease: "linear",
          }}
          className="relative flex h-44 w-44 items-center justify-center rounded-full border border-white/[0.08] bg-[#111]/90 shadow-[0_30px_100px_rgba(0,0,0,.65)] sm:h-56 sm:w-56"
        >
          <div className="absolute inset-3 rounded-full border border-white/[0.05]" />

          <div className="absolute inset-7 rounded-full border border-[#a6ff00]/10" />

          <div className="absolute inset-0 flex items-center justify-center">
            <Music2
              size={48}
              strokeWidth={1.2}
              className="text-white/20 sm:h-14 sm:w-14"
            />
          </div>

          <motion.div
            animate={{
              scale: isPlaying ? [1, 1.2, 1] : 1,
              opacity: isPlaying ? [0.25, 0.5, 0.25] : 0.25,
            }}
            transition={{
              duration: 2.2,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="absolute h-3 w-3 rounded-full bg-[#a6ff00] shadow-[0_0_24px_rgba(166,255,0,.75)]"
          />
        </motion.div>

        <div className="mt-8 max-w-[560px]">
          <p className="text-[8px] font-semibold uppercase tracking-[0.25em] text-[#a6ff00]/45">
            {isPlaying ? "Listening together" : "Your room"}
          </p>

          <h2 className="mt-2 truncate text-xl font-semibold tracking-[-0.04em] text-white sm:text-2xl">
            {title}
          </h2>

          <p className="mt-1 text-xs text-white/25">
            {artist}
          </p>
        </div>

        {/* Progress */}
        <div className="mt-8 w-full max-w-[620px]">
          <div className="relative h-1 overflow-hidden rounded-full bg-white/[0.07]">
            <motion.div
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.35, ease }}
              className="absolute inset-y-0 left-0 rounded-full bg-[#a6ff00] shadow-[0_0_14px_rgba(166,255,0,.4)]"
            />
          </div>

          <div className="mt-2 flex justify-between font-mono text-[8px] text-white/15">
            <span>{formatTime(position)}</span>
            <span>{formatTime(duration)}</span>
          </div>
        </div>

        {/* Status */}
        <div className="mt-7 flex items-center gap-2 text-[9px] text-white/15">
          <Headphones size={12} />

          <span>
            Everyone in this room hears the same moment.
          </span>
        </div>
      </div>

      {/* Play placeholder action */}
      {!currentSong && (
        <div className="absolute bottom-5 left-1/2 z-20 -translate-x-1/2">
          <motion.button
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.97 }}
            type="button"
            onClick={onPlay}
            className="rounded-full border border-white/[0.08] bg-white/[0.04] px-5 py-2.5 text-[9px] font-semibold uppercase tracking-[0.18em] text-white/35 transition hover:border-[#a6ff00]/15 hover:bg-[#a6ff00]/[0.04] hover:text-[#a6ff00]/70"
          >
            Choose a song
          </motion.button>
        </div>
      )}
    </motion.section>
  );
}

function formatTime(value) {
  const seconds = Number(value) || 0;

  const minutes = Math.floor(seconds / 60);
  const remaining = Math.floor(seconds % 60);

  return `${minutes}:${String(remaining).padStart(2, "0")}`;
}