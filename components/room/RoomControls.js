"use client";

import { motion } from "framer-motion";
import {
  ListMusic,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  SkipBack,
  SkipForward,
  Volume2,
} from "lucide-react";

const ease = [0.22, 1, 0.36, 1];

export default function RoomControls({
  isPlaying = false,
  volume = 70,
  onPlay,
  onPause,
  onPrevious,
  onNext,
  onSeekBack,
  onSeekForward,
  onVolumeChange,
  onQueue,
}) {
  function handlePlayPause() {
    if (isPlaying) {
      onPause?.();
    } else {
      onPlay?.();
    }
  }

  return (
    <motion.section
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, ease }}
      className="rounded-[26px] border border-white/[0.07] bg-white/[0.018] p-4 backdrop-blur-xl sm:p-5"
    >
      <div className="flex flex-col gap-5">
        {/* Main controls */}
        <div className="flex items-center justify-center gap-2 sm:gap-3">
          <ControlButton
            label="Previous"
            onClick={onPrevious}
          >
            <SkipBack size={17} />
          </ControlButton>

          <ControlButton
            label="Back 10 seconds"
            onClick={onSeekBack}
          >
            <RotateCcw size={15} />
          </ControlButton>

          <motion.button
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.94 }}
            type="button"
            onClick={handlePlayPause}
            aria-label={isPlaying ? "Pause" : "Play"}
            className="flex h-14 w-14 items-center justify-center rounded-full bg-[#a6ff00] text-black shadow-[0_0_30px_rgba(166,255,0,.18)] sm:h-16 sm:w-16"
          >
            {isPlaying ? (
              <Pause size={21} fill="currentColor" />
            ) : (
              <Play
                size={21}
                fill="currentColor"
                className="translate-x-[1px]"
              />
            )}
          </motion.button>

          <ControlButton
            label="Forward 10 seconds"
            onClick={onSeekForward}
          >
            <RotateCw size={15} />
          </ControlButton>

          <ControlButton
            label="Next"
            onClick={onNext}
          >
            <SkipForward size={17} />
          </ControlButton>
        </div>

        {/* Bottom tools */}
        <div className="flex items-center justify-between gap-4 border-t border-white/[0.05] pt-4">
          <motion.button
            whileTap={{ scale: 0.95 }}
            type="button"
            onClick={onQueue}
            className="flex h-9 items-center gap-2 rounded-xl px-2 text-white/20 transition hover:bg-white/[0.025] hover:text-white/55"
          >
            <ListMusic size={14} />

            <span className="hidden text-[9px] font-semibold uppercase tracking-[0.15em] sm:block">
              Queue
            </span>
          </motion.button>

          <div className="flex items-center gap-2">
            <Volume2 size={13} className="text-white/20" />

            <input
              type="range"
              min="0"
              max="100"
              value={volume}
              onChange={(event) =>
                onVolumeChange?.(
                  Number(event.target.value)
                )
              }
              aria-label="Volume"
              className="h-1 w-24 cursor-pointer appearance-none rounded-full accent-[#a6ff00] sm:w-32"
            />
          </div>
        </div>
      </div>
    </motion.section>
  );
}

function ControlButton({ children, label, onClick }) {
  return (
    <motion.button
      whileHover={{ y: -1 }}
      whileTap={{ scale: 0.92 }}
      type="button"
      onClick={onClick}
      aria-label={label}
      className="flex h-10 w-10 items-center justify-center rounded-xl text-white/25 transition hover:bg-white/[0.035] hover:text-white/70 sm:h-11 sm:w-11"
    >
      {children}
    </motion.button>
  );
}