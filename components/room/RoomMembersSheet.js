"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  Crown,
  Headphones,
  Music2,
  UserPlus,
  Wifi,
  WifiOff,
  X,
} from "lucide-react";

const ACCENT = "#A6FF00";

function getMemberName(member) {
  return member?.name || member?.email?.split("@")[0] || "Listener";
}

function getInitials(name) {
  if (!name) return "?";
  const parts = String(name).trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function Avatar({ member, size = 44, current = false }) {
  const name = getMemberName(member);
  const image = member?.image || null;

  return (
    <div
      className="relative flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#202124] text-xs font-bold text-zinc-300"
      style={{
        width: size,
        height: size,
        boxShadow: current
          ? `0 0 0 2px #0A0A0B, 0 0 0 3px ${ACCENT}`
          : "0 0 0 1px rgba(255,255,255,.08)",
      }}
    >
      {image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={image} alt="" className="h-full w-full object-cover" />
      ) : (
        getInitials(name)
      )}
      <span
        className={`absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-[#111113] ${
          member?.online ? "bg-[#A6FF00]" : "bg-zinc-700"
        }`}
      />
    </div>
  );
}

function formatJoinedAt(value) {
  if (!value) return "Room member";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Room member";
  return `Joined ${date.toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  })}`;
}

export default function RoomMembersSheet({
  open,
  onClose,
  presence,
  room,
  currentUserId,
  playback,
  onInvite,
}) {
  const members = Array.isArray(presence?.members) ? presence.members : [];
  const onlineCount = Number(presence?.onlineCount ?? 0);
  const listeningCount = Number(presence?.listeningCount ?? onlineCount);
  const capacity = Number(room?.capacity || presence?.capacity || 0);
  const songTitle = playback?.title || "No song selected";
  const isPlaying = Boolean(playback?.isPlaying);

  return (
    <AnimatePresence>
      {open ? (
        <>
          <motion.button
            type="button"
            aria-label="Close listeners"
            onClick={onClose}
            className="fixed inset-0 z-[80] cursor-default bg-black/70 backdrop-blur-[3px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />

          <motion.section
            role="dialog"
            aria-modal="true"
            aria-labelledby="room-members-title"
            className="fixed inset-x-0 bottom-0 z-[81] mx-auto w-full max-w-[620px] overflow-hidden rounded-t-[28px] border border-white/[0.08] bg-[#101113] shadow-[0_-25px_80px_rgba(0,0,0,.65)] sm:bottom-5 sm:rounded-[28px]"
            initial={{ y: "100%", opacity: 0.7 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: "100%", opacity: 0.7 }}
            transition={{ type: "spring", stiffness: 360, damping: 32 }}
          >
            <div className="mx-auto mt-2 h-1 w-10 rounded-full bg-white/10 sm:hidden" />

            <div className="flex items-center justify-between gap-4 px-5 pb-4 pt-4 sm:px-6 sm:pt-5">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#A6FF00]/10 text-[#A6FF00]">
                    <Headphones size={15} />
                  </div>
                  <div className="min-w-0">
                    <h2 id="room-members-title" className="truncate text-[17px] font-bold tracking-[-0.02em] text-white">
                      Listening together
                    </h2>
                    <p className="mt-0.5 text-[10px] text-zinc-600">
                      {onlineCount} online · {members.length} member{members.length === 1 ? "" : "s"}
                    </p>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/[0.07] bg-white/[0.025] text-zinc-500 transition hover:bg-white/[0.06] hover:text-white active:scale-95"
              >
                <X size={17} />
              </button>
            </div>

            <div className="mx-5 mb-4 rounded-2xl border border-white/[0.06] bg-white/[0.025] p-3.5 sm:mx-6">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#A6FF00]/10 text-[#A6FF00]">
                  <Music2 size={17} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-zinc-600">
                    {isPlaying ? "Listening now" : "Room playback"}
                  </p>
                  <p className="mt-1 truncate text-[12px] font-semibold text-zinc-300">
                    {songTitle}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-1.5 text-[9px] text-zinc-600">
                  <span className={`h-1.5 w-1.5 rounded-full ${isPlaying ? "bg-[#A6FF00]" : "bg-zinc-700"}`} />
                  {isPlaying ? "Live" : "Paused"}
                </div>
              </div>
            </div>

            <div className="max-h-[48vh] overflow-y-auto px-5 pb-3 sm:px-6">
              <div className="mb-2 flex items-center justify-between">
                <p className="text-[9px] font-semibold uppercase tracking-[0.18em] text-zinc-600">
                  People in this room
                </p>
                {capacity > 0 ? (
                  <p className="font-mono text-[9px] text-zinc-600">
                    {onlineCount}/{capacity} live
                  </p>
                ) : null}
              </div>

              <div className="space-y-1.5">
                {members.map((member) => {
                  const id = String(member?.id || "");
                  const current = id === String(currentUserId || "");
                  const name = getMemberName(member);
                  const isOwner = Boolean(member?.isOwner);

                  return (
                    <div
                      key={id || name}
                      className="flex items-center gap-3 rounded-2xl border border-transparent px-2 py-2.5 transition hover:border-white/[0.05] hover:bg-white/[0.025]"
                    >
                      <Avatar member={member} current={current} />

                      <div className="min-w-0 flex-1">
                        <div className="flex min-w-0 items-center gap-1.5">
                          <p className="min-w-0 truncate text-[13px] font-semibold text-zinc-200">
                            {name}
                          </p>
                          {current ? (
                            <span className="shrink-0 rounded-full bg-[#A6FF00]/10 px-1.5 py-0.5 text-[7px] font-bold uppercase tracking-[0.12em] text-[#A6FF00]">
                              You
                            </span>
                          ) : null}
                          {isOwner ? (
                            <Crown size={12} className="shrink-0 text-[#A6FF00]/70" />
                          ) : null}
                        </div>
                        <p className="mt-0.5 truncate text-[9px] text-zinc-600">
                          {isOwner ? "Host" : formatJoinedAt(member?.joinedAt)}
                        </p>
                      </div>

                      <div className="flex shrink-0 items-center gap-1.5">
                        {member?.online ? (
                          <>
                            <Wifi size={12} className="text-[#A6FF00]/80" />
                            <span className="text-[9px] font-medium text-zinc-500">Online</span>
                          </>
                        ) : (
                          <>
                            <WifiOff size={12} className="text-zinc-700" />
                            <span className="text-[9px] font-medium text-zinc-700">Offline</span>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="border-t border-white/[0.06] bg-[#0d0e10] px-5 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-3.5 sm:px-6 sm:pb-4">
              <div className="mb-3 grid grid-cols-2 gap-2">
                <div className="rounded-xl border border-white/[0.05] bg-white/[0.02] px-3 py-2.5">
                  <p className="text-[8px] uppercase tracking-[0.16em] text-zinc-700">Listening</p>
                  <p className="mt-1 text-[13px] font-semibold text-zinc-300">{listeningCount}</p>
                </div>
                <div className="rounded-xl border border-white/[0.05] bg-white/[0.02] px-3 py-2.5">
                  <p className="text-[8px] uppercase tracking-[0.16em] text-zinc-700">Available seats</p>
                  <p className="mt-1 text-[13px] font-semibold text-zinc-300">
                    {capacity > 0 ? Math.max(0, capacity - onlineCount) : "—"}
                  </p>
                </div>
              </div>

              {onInvite ? (
                <button
                  type="button"
                  onClick={onInvite}
                  className="flex min-h-11 w-full items-center justify-center gap-2 rounded-2xl text-[12px] font-bold text-black transition hover:brightness-105 active:scale-[0.985]"
                  style={{ backgroundColor: ACCENT }}
                >
                  <UserPlus size={16} />
                  Invite people
                </button>
              ) : null}
            </div>
          </motion.section>
        </>
      ) : null}
    </AnimatePresence>
  );
}