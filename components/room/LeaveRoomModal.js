"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowRight,
  Loader2,
  X,
} from "lucide-react";

const ease = [0.22, 1, 0.36, 1];

export default function LeaveRoomModal({
  open = false,
  room,
  leaving = false,
  isOwner = false,
  onClose,
  onConfirm,
}) {
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.button
            type="button"
            aria-label="Close leave room dialog"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={leaving ? undefined : onClose}
            className="fixed inset-0 z-[90] bg-black/70 backdrop-blur-sm"
          />

          <motion.div
            initial={{
              opacity: 0,
              y: 22,
              scale: 0.97,
            }}
            animate={{
              opacity: 1,
              y: 0,
              scale: 1,
            }}
            exit={{
              opacity: 0,
              y: 22,
              scale: 0.97,
            }}
            transition={{
              duration: 0.4,
              ease,
            }}
            className="fixed left-1/2 top-1/2 z-[100] w-[calc(100%-32px)] max-w-md -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-[30px] border border-white/[0.08] bg-[#0a0a0a] p-6 shadow-2xl shadow-black/70 sm:p-7"
          >
            <div className="pointer-events-none absolute -right-20 -top-20 h-48 w-48 rounded-full bg-red-400/[0.04] blur-[80px]" />

            <div className="relative">
              <div className="flex items-start justify-between">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-red-300/10 bg-red-300/[0.045] text-red-300/70">
                  <AlertTriangle size={20} />
                </div>

                {!leaving && (
                  <motion.button
                    whileTap={{ scale: 0.9 }}
                    type="button"
                    onClick={onClose}
                    className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/[0.06] text-white/25 hover:text-white/60"
                  >
                    <X size={15} />
                  </motion.button>
                )}
              </div>

              <p className="mt-6 text-[8px] font-semibold uppercase tracking-[0.24em] text-red-300/45">
                {isOwner ? "Close room" : "Leave room"}
              </p>

              <h2 className="mt-2 text-2xl font-semibold tracking-[-0.045em] text-white">
                {isOwner
                  ? "End this listening room?"
                  : "Leave this room?"}
              </h2>

              <p className="mt-3 text-sm leading-6 text-white/25">
                {isOwner
                  ? "You are the room owner. Closing the room will end the session for everyone currently listening."
                  : "You will stop receiving the shared playback state from this room. You can join again later if the room remains active."}
              </p>

              {room?.roomCode && (
                <div className="mt-5 rounded-2xl border border-white/[0.06] bg-white/[0.02] px-4 py-3">
                  <p className="text-[8px] uppercase tracking-[0.2em] text-white/15">
                    Room
                  </p>

                  <p className="mt-1 font-mono text-xs tracking-[0.18em] text-white/45">
                    {room.roomCode}
                  </p>
                </div>
              )}

              <div className="mt-6 flex flex-col gap-2.5 sm:flex-row-reverse">
                <motion.button
                  whileTap={{ scale: 0.98 }}
                  type="button"
                  disabled={leaving}
                  onClick={onConfirm}
                  className="flex h-12 flex-1 items-center justify-center gap-2 rounded-2xl bg-red-400/90 px-5 text-[9px] font-bold uppercase tracking-[0.16em] text-black transition hover:bg-red-300 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {leaving ? (
                    <>
                      <Loader2
                        size={14}
                        className="animate-spin"
                      />
                      Processing
                    </>
                  ) : (
                    <>
                      {isOwner ? "Close room" : "Leave room"}
                      <ArrowRight size={14} />
                    </>
                  )}
                </motion.button>

                <motion.button
                  whileTap={{ scale: 0.98 }}
                  type="button"
                  disabled={leaving}
                  onClick={onClose}
                  className="h-12 flex-1 rounded-2xl border border-white/[0.07] bg-white/[0.02] px-5 text-[9px] font-semibold uppercase tracking-[0.16em] text-white/30 transition hover:text-white/65 disabled:opacity-50"
                >
                  Cancel
                </motion.button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}