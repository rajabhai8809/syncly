"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  GripVertical,
  ListMusic,
  MoreHorizontal,
  Play,
  X,
} from "lucide-react";

const ease = [0.22, 1, 0.36, 1];

export default function RoomQueue({
  queue = [],
  currentSongId,
  onPlay,
  onRemove,
  onClear,
}) {
  const safeQueue = Array.isArray(queue) ? queue : [];

  return (
    <motion.section
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease }}
      className="overflow-hidden rounded-[26px] border border-white/[0.07] bg-white/[0.018] backdrop-blur-xl"
    >
      <div className="flex items-center justify-between border-b border-white/[0.05] px-5 py-4 sm:px-6">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/[0.06] bg-white/[0.025]">
            <ListMusic size={14} className="text-white/35" />
          </div>

          <div>
            <p className="text-[8px] font-semibold uppercase tracking-[0.22em] text-white/20">
              Up next
            </p>

            <p className="mt-0.5 text-xs font-medium text-white/60">
              {safeQueue.length}{" "}
              <span className="text-white/20">songs</span>
            </p>
          </div>
        </div>

        {safeQueue.length > 0 && (
          <motion.button
            whileTap={{ scale: 0.94 }}
            type="button"
            onClick={onClear}
            className="text-[8px] font-semibold uppercase tracking-[0.15em] text-white/20 transition hover:text-red-300/60"
          >
            Clear
          </motion.button>
        )}
      </div>

      <div className="p-3 sm:p-4">
        <AnimatePresence mode="popLayout">
          {safeQueue.length === 0 ? (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="rounded-2xl border border-dashed border-white/[0.06] px-5 py-9 text-center"
            >
              <ListMusic
                size={20}
                className="mx-auto text-white/10"
              />

              <p className="mt-3 text-xs text-white/25">
                Your queue is empty
              </p>

              <p className="mt-1 text-[9px] text-white/10">
                Add songs and everyone will see them here.
              </p>
            </motion.div>
          ) : (
            <div className="space-y-1.5">
              {safeQueue.map((song, index) => {
                const id =
                  song?.id ||
                  song?._id ||
                  `${song?.title}-${index}`;

                const isCurrent =
                  String(currentSongId || "") ===
                  String(id);

                return (
                  <motion.div
                    key={id}
                    layout
                    initial={{
                      opacity: 0,
                      x: -12,
                    }}
                    animate={{
                      opacity: 1,
                      x: 0,
                    }}
                    exit={{
                      opacity: 0,
                      x: 12,
                    }}
                    transition={{
                      duration: 0.35,
                      ease,
                    }}
                    className={`group flex items-center gap-2 rounded-2xl p-2 transition ${
                      isCurrent
                        ? "bg-[#a6ff00]/[0.035]"
                        : "hover:bg-white/[0.025]"
                    }`}
                  >
                    <GripVertical
                      size={13}
                      className="shrink-0 text-white/10"
                    />

                    <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-white/[0.06] bg-white/[0.035]">
                      {song?.artwork ? (
                        <img
                          src={song.artwork}
                          alt=""
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <ListMusic
                          size={14}
                          className="text-white/15"
                        />
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => onPlay?.(song)}
                      className="min-w-0 flex-1 text-left"
                    >
                      <p
                        className={`truncate text-[10px] font-medium ${
                          isCurrent
                            ? "text-[#a6ff00]/75"
                            : "text-white/55"
                        }`}
                      >
                        {song?.title ||
                          song?.name ||
                          "Untitled song"}
                      </p>

                      <p className="mt-0.5 truncate text-[8px] text-white/15">
                        {song?.artist ||
                          "Unknown artist"}
                      </p>
                    </button>

                    {isCurrent ? (
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg text-[#a6ff00]/60">
                        <Play
                          size={12}
                          fill="currentColor"
                        />
                      </div>
                    ) : (
                      <>
                        <motion.button
                          whileTap={{ scale: 0.9 }}
                          type="button"
                          onClick={() => onPlay?.(song)}
                          className="hidden h-8 w-8 items-center justify-center rounded-lg text-white/15 transition hover:bg-white/[0.04] hover:text-white/60 sm:flex"
                        >
                          <Play
                            size={12}
                            fill="currentColor"
                          />
                        </motion.button>

                        <motion.button
                          whileTap={{ scale: 0.9 }}
                          type="button"
                          onClick={() => onRemove?.(song)}
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-white/10 transition hover:bg-red-400/[0.05] hover:text-red-300/60"
                        >
                          <X size={13} />
                        </motion.button>
                      </>
                    )}
                  </motion.div>
                );
              })}
            </div>
          )}
        </AnimatePresence>
      </div>
    </motion.section>
  );
}