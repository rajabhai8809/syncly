"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
  Copy,
  Link2,
  MessageCircle,
  Share2,
  X,
} from "lucide-react";

const ease = [0.22, 1, 0.36, 1];

export default function ShareSheet({
  open = false,
  room,
  onClose,
  onWhatsApp,
  onNativeShare,
  onCopyLink,
  onCopyCode,
  onCopyMessage,
  copiedCode = false,
  copiedLink = false,
  copiedMessage = false,
}) {
  if (!room) return null;

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.button
            type="button"
            aria-label="Close share sheet"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-[90] cursor-default bg-black/70 backdrop-blur-sm"
          />

          {/* Sheet */}
          <motion.div
            initial={{
              opacity: 0,
              y: 30,
              scale: 0.97,
            }}
            animate={{
              opacity: 1,
              y: 0,
              scale: 1,
            }}
            exit={{
              opacity: 0,
              y: 30,
              scale: 0.97,
            }}
            transition={{
              duration: 0.4,
              ease,
            }}
            className="fixed inset-x-3 bottom-3 z-[100] mx-auto max-w-lg overflow-hidden rounded-[30px] border border-white/[0.08] bg-[#0a0a0a]/95 p-5 shadow-2xl shadow-black/70 backdrop-blur-2xl sm:inset-x-auto sm:bottom-6 sm:w-[480px] sm:p-6"
          >
            {/* Glow */}
            <div className="pointer-events-none absolute -right-20 -top-24 h-52 w-52 rounded-full bg-[#a6ff00]/[0.045] blur-[80px]" />

            <div className="relative">
              {/* Header */}
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-[8px] font-semibold uppercase tracking-[0.24em] text-[#a6ff00]/55">
                    Invite to room
                  </p>

                  <h2 className="mt-2 text-xl font-semibold tracking-[-0.04em] text-white">
                    Share the moment
                  </h2>

                  <p className="mt-1 text-[10px] text-white/20">
                    Invite people to listen together.
                  </p>
                </div>

                <motion.button
                  whileTap={{ scale: 0.9 }}
                  type="button"
                  onClick={onClose}
                  className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/[0.06] bg-white/[0.025] text-white/25 hover:text-white/65"
                >
                  <X size={15} />
                </motion.button>
              </div>

              {/* Code */}
              <motion.button
                whileTap={{ scale: 0.985 }}
                type="button"
                onClick={onCopyCode}
                className="group mt-6 w-full rounded-[24px] border border-white/[0.07] bg-white/[0.018] p-5 text-left transition hover:border-[#a6ff00]/15 hover:bg-[#a6ff00]/[0.025]"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[8px] font-semibold uppercase tracking-[0.22em] text-white/20">
                      Room code
                    </p>

                    <p className="mt-2 font-mono text-xl font-semibold tracking-[0.22em] text-white/75">
                      {room.roomCode}
                    </p>
                  </div>

                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.06] bg-white/[0.025] text-white/25 group-hover:text-[#a6ff00]/70">
                    {copiedCode ? (
                      <Check size={15} />
                    ) : (
                      <Copy size={15} />
                    )}
                  </div>
                </div>

                <p className="mt-3 text-[9px] text-white/15">
                  {copiedCode
                    ? "Copied to clipboard"
                    : "Tap to copy the code"}
                </p>
              </motion.button>

              {/* Actions */}
              <div className="mt-4 grid grid-cols-2 gap-2.5">
                <ShareAction
                  icon={<MessageCircle size={15} />}
                  label="WhatsApp"
                  onClick={onWhatsApp}
                />

                <ShareAction
                  icon={<Share2 size={15} />}
                  label="Share"
                  onClick={onNativeShare}
                />

                <ShareAction
                  icon={
                    copiedLink ? (
                      <Check size={15} />
                    ) : (
                      <Link2 size={15} />
                    )
                  }
                  label={
                    copiedLink
                      ? "Link copied"
                      : "Copy link"
                  }
                  onClick={onCopyLink}
                />

                <ShareAction
                  icon={
                    copiedMessage ? (
                      <Check size={15} />
                    ) : (
                      <Copy size={15} />
                    )
                  }
                  label={
                    copiedMessage
                      ? "Message copied"
                      : "Copy message"
                  }
                  onClick={onCopyMessage}
                />
              </div>

              <p className="mt-5 text-center text-[8px] leading-4 text-white/10">
                Anyone with the room code can join while
                the room is active and has available space.
              </p>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

function ShareAction({
  icon,
  label,
  onClick,
}) {
  return (
    <motion.button
      whileHover={{ y: -1 }}
      whileTap={{ scale: 0.97 }}
      type="button"
      onClick={onClick}
      className="flex min-h-[54px] items-center justify-center gap-2 rounded-2xl border border-white/[0.07] bg-white/[0.02] text-[9px] font-semibold uppercase tracking-[0.13em] text-white/30 transition hover:border-[#a6ff00]/15 hover:bg-[#a6ff00]/[0.025] hover:text-[#a6ff00]/70"
    >
      {icon}
      {label}
    </motion.button>
  );
}