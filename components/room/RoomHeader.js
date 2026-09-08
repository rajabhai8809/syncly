"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  Check,
  Copy,
  LogOut,
  MoreHorizontal,
  Share2,
  UserPlus,
} from "lucide-react";

const ease = [0.22, 1, 0.36, 1];

export default function RoomHeader({
  room,
  copied = false,
  onBack,
  onCopy,
  onShare,
  onLeave,
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    function handleOutside(event) {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target)
      ) {
        setMenuOpen(false);
      }
    }

    function handleEscape(event) {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    }

    if (menuOpen) {
      document.addEventListener("mousedown", handleOutside);
      document.addEventListener("keydown", handleEscape);
    }

    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [menuOpen]);

  async function handleCopy() {
    await onCopy?.();
    setMenuOpen(false);
  }

  async function handleShare() {
    await onShare?.();
    setMenuOpen(false);
  }

  function handleInvite() {
    setMenuOpen(false);
    onShare?.();
  }

  function handleLeave() {
    setMenuOpen(false);
    onLeave?.();
  }

  return (
    <header className="sticky top-0 z-50 border-b border-white/[0.05] bg-[#050505]/80 backdrop-blur-2xl">
      <div className="mx-auto flex h-[64px] w-full max-w-[1380px] items-center justify-between px-4 sm:h-[70px] sm:px-6 lg:px-8">
        {/* Back */}
        <motion.button
          whileTap={{ scale: 0.94 }}
          type="button"
          onClick={onBack}
          className="group flex h-10 items-center gap-2 rounded-xl px-2 text-white/35 transition hover:bg-white/[0.025] hover:text-white/75"
        >
          <ArrowLeft
            size={16}
            className="transition-transform duration-300 group-hover:-translate-x-1"
          />

          <span className="hidden text-[10px] font-semibold uppercase tracking-[0.16em] sm:block">
            Dashboard
          </span>

          <span className="text-[10px] font-semibold uppercase tracking-[0.16em] sm:hidden">
            Back
          </span>
        </motion.button>

        {/* Center logo */}
        <Link
          href="/dashboard"
          aria-label="Syncly dashboard"
          className="absolute left-1/2 flex -translate-x-1/2 items-center gap-2"
        >
          <span className="relative flex h-7 w-7 items-center justify-center">
            <motion.span
              animate={{
                scale: [1, 1.18, 1],
                opacity: [0.2, 0.5, 0.2],
              }}
              transition={{
                duration: 2.8,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="absolute inset-0 rounded-full border border-[#a6ff00]/30"
            />

            <span className="absolute h-4 w-4 rounded-full border border-[#a6ff00]/15" />

            <motion.span
              animate={{
                scale: [1, 1.25, 1],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="absolute h-2 w-2 rounded-full bg-[#a6ff00] shadow-[0_0_16px_rgba(166,255,0,.65)]"
            />
          </span>

          <span className="text-sm font-semibold tracking-[-0.02em]">
            syncly
          </span>
        </Link>

        {/* Right */}
        <div
          ref={menuRef}
          className="relative ml-auto flex items-center gap-1.5"
        >
          <motion.button
            whileTap={{ scale: 0.94 }}
            type="button"
            onClick={handleShare}
            className="hidden h-10 items-center gap-2 rounded-xl border border-white/[0.07] bg-white/[0.02] px-3.5 text-[10px] font-semibold uppercase tracking-[0.15em] text-white/35 transition hover:border-white/[0.13] hover:text-white/75 sm:flex"
          >
            <Share2 size={13} />
            Share
          </motion.button>

          <motion.button
            whileTap={{ scale: 0.92 }}
            type="button"
            onClick={() => setMenuOpen((value) => !value)}
            aria-label="Room actions"
            aria-expanded={menuOpen}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.07] bg-white/[0.02] text-white/35 transition hover:border-white/[0.13] hover:text-white/75"
          >
            <MoreHorizontal size={17} />
          </motion.button>

          <AnimatePresence>
            {menuOpen && (
              <motion.div
                initial={{
                  opacity: 0,
                  y: -6,
                  scale: 0.96,
                  filter: "blur(5px)",
                }}
                animate={{
                  opacity: 1,
                  y: 0,
                  scale: 1,
                  filter: "blur(0px)",
                }}
                exit={{
                  opacity: 0,
                  y: -6,
                  scale: 0.96,
                  filter: "blur(5px)",
                }}
                transition={{ duration: 0.22, ease }}
                className="absolute right-0 top-[calc(100%+10px)] w-[220px] overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0b0b0b]/95 p-1.5 shadow-2xl shadow-black/60 backdrop-blur-2xl"
              >
                <div className="px-3 pb-2 pt-2.5">
                  <p className="text-[8px] font-semibold uppercase tracking-[0.2em] text-white/20">
                    Room actions
                  </p>

                  <p className="mt-1 truncate font-mono text-[9px] tracking-[0.16em] text-white/30">
                    {room?.roomCode || "--------"}
                  </p>
                </div>

                <div className="my-1 h-px bg-white/[0.05]" />

                <MenuButton
                  icon={copied ? <Check size={14} /> : <Copy size={14} />}
                  label={copied ? "Code copied" : "Copy room code"}
                  onClick={handleCopy}
                  success={copied}
                />

                <MenuButton
                  icon={<Share2 size={14} />}
                  label="Share room"
                  onClick={handleShare}
                />

                <MenuButton
                  icon={<UserPlus size={14} />}
                  label="Invite people"
                  onClick={handleInvite}
                />

                <div className="my-1 h-px bg-white/[0.05]" />

                <MenuButton
                  icon={<LogOut size={14} />}
                  label="Leave room"
                  onClick={handleLeave}
                  danger
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Desktop live indicator */}
      <div className="absolute left-4 top-[76px] hidden sm:flex lg:left-6">
        <div className="flex items-center gap-2 rounded-full border border-[#a6ff00]/10 bg-[#a6ff00]/[0.035] px-2.5 py-1.5">
          <span className="relative flex h-1.5 w-1.5">
            <span className="absolute inset-0 animate-ping rounded-full bg-[#a6ff00]/50" />
            <span className="relative h-1.5 w-1.5 rounded-full bg-[#a6ff00]" />
          </span>

          <span className="text-[8px] font-semibold uppercase tracking-[0.18em] text-[#a6ff00]/60">
            Live
          </span>

          <span className="max-w-[100px] truncate font-mono text-[8px] tracking-[0.12em] text-white/15">
            {room?.roomCode}
          </span>
        </div>
      </div>
    </header>
  );
}

function MenuButton({
  icon,
  label,
  onClick,
  danger = false,
  success = false,
}) {
  return (
    <motion.button
      whileTap={{ scale: 0.98 }}
      type="button"
      onClick={onClick}
      className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition ${
        danger
          ? "text-red-300/55 hover:bg-red-400/[0.06] hover:text-red-300"
          : success
            ? "bg-[#a6ff00]/[0.04] text-[#a6ff00]/75"
            : "text-white/35 hover:bg-white/[0.035] hover:text-white/75"
      }`}
    >
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/[0.025]">
        {icon}
      </span>

      <span className="text-[10px] font-medium tracking-[0.01em]">
        {label}
      </span>
    </motion.button>
  );
}