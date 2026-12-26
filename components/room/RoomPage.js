"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { getSession } from "next-auth/react";

import { useParams, useRouter, useSearchParams } from "next/navigation";

import { io } from "socket.io-client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

import {

  AlertTriangle,

  ArrowLeft,

  Check,

  Copy,

  DoorOpen,

  FastForward,

  LogOut,

  MessageCircle,

  MoreHorizontal,

  Music2,

  Pause,

  Play,

  Radio,

  Rewind,

  RotateCw,

  Share2,

  SkipBack,

  SkipForward,

  UserPlus,

  Users,

  X,

  ChevronDown,
  ChevronUp,
  ListMusic,
} from "lucide-react";

import RoomMembersSheet from "./RoomMembersSheet";

const ACCENT = "#A6FF00";

const ROOM_CODE_PATTERN = /^[A-Z2-9]{8}$/;

const POLL_INTERVAL = 8000;

/*

  IMPORTANT:

  This page uses the Socket.IO event names already supported by the

  current Syncly server.js:

    join-room

    leave-room

    ROOM_CLOSED

  Playback controls now use the authoritative Phase 3 room:control contract.

  The UI applies server snapshots from room:state and room:playback.

*/

function normalizeRoomCode(value) {

  return String(value || "").trim().toUpperCase();

}

function formatTime(value) {

  if (!Number.isFinite(value) || value < 0) return "0:00";

  const minutes = Math.floor(value / 60);

  const seconds = Math.floor(value % 60);

  return `${minutes}:${String(seconds).padStart(2, "0")}`;

}

function getInitials(name) {

  if (!name) return "?";

  const parts = String(name).trim().split(/\s+/);

  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();

  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();

}

function getMemberId(member) {

  return String(member?.id || member?._id || member?.user?.id || member?.user?._id || "");

}

function getMemberName(member) {

  return (

    member?.name ||

    member?.user?.name ||

    member?.email?.split("@")[0] ||

    "Listener"

  );

}

function getOwnerId(room) {

  return String(room?.owner?.id || room?.owner?._id || room?.owner || "");

}

function getSongFromPlayback(playback) {

  if (!playback) return null;

  if (playback.song && typeof playback.song === "object") return playback.song;

  if (playback.songId) {

    return {

      id: playback.songId,

      title: playback.title || "Current song",

      artist: playback.artist || "Syncly",

      artwork:

        playback.artwork ||

        playback.artworkUrl ||

        playback.image ||

        null,

      duration: Number(playback.duration || 0),

    };

  }

  return null;

}

function computeElapsed(playback, serverClockOffsetMs = 0, nowMs = Date.now()) {

  if (!playback) return 0;

  const position = Math.max(0, Number(playback.position || 0));

  if (!playback.isPlaying || !playback.updatedAt) {

    return position;

  }

  const updated = new Date(playback.updatedAt).getTime();

  if (!Number.isFinite(updated)) {

    return position;

  }

  const effectiveNow = nowMs + (Number(serverClockOffsetMs) || 0);

  const delta = Math.max(0, (effectiveNow - updated) / 1000);

  const duration = Math.max(0, Number(playback.duration || 0));

  const nextPosition = position + delta;

  return duration > 0 ? Math.min(duration, nextPosition) : nextPosition;

}

function SynclyMark({ size = 22, pulse = false }) {

  return (

    <motion.div

      className="flex shrink-0 items-center justify-center rounded-full"

      style={{

        width: size,

        height: size,

        backgroundColor: ACCENT,

      }}

      animate={pulse ? { scale: [1, 1.08, 1] } : { scale: 1 }}

      transition={{

        duration: 2.5,

        repeat: pulse ? Infinity : 0,

        ease: "easeInOut",

      }}

    >

      <Music2

        size={size * 0.52}

        strokeWidth={2.5}

        className="text-black"

      />

    </motion.div>

  );

}

function ConnectionStatus({ state }) {

  const config = {

    live: {

      label: "Live",

      dot: "bg-[#A6FF00]",

      spin: false,

    },

    connecting: {

      label: "Connecting",

      dot: "bg-zinc-500",

      spin: false,

    },

    reconnecting: {

      label: "Reconnecting",

      dot: "bg-amber-400",

      spin: true,

    },

    offline: {

      label: "Offline",

      dot: "bg-zinc-600",

      spin: false,

    },

  }[state] || {

    label: "Connecting",

    dot: "bg-zinc-500",

    spin: false,

  };

  return (

    <div className="flex items-center gap-1.5 text-[10px] font-medium text-zinc-500 sm:text-[11px]">

      {config.spin ? (

        <RotateCw size={10} className="animate-spin text-amber-400" />

      ) : (

        <span className="relative flex h-1.5 w-1.5">

          {state === "live" && (

            <span className="absolute inset-0 animate-ping rounded-full bg-[#A6FF00]/40" />

          )}

          <span

            className={`relative h-1.5 w-1.5 rounded-full ${config.dot}`}

          />

        </span>

      )}

      <span>{config.label}</span>

    </div>

  );

}

function Avatar({ member, size = 34, current = false }) {

  const image = member?.image || member?.user?.image;

  const name = getMemberName(member);

  return (

    <div

      className="relative flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#202124] text-[10px] font-bold text-zinc-300"

      style={{

        width: size,

        height: size,

        boxShadow: current

          ? `0 0 0 2px #0A0A0B, 0 0 0 3px ${ACCENT}`

          : "0 0 0 2px #0A0A0B",

      }}

      title={name}

    >

      {image ? (

        // eslint-disable-next-line @next/next/no-img-element

        <img src={image} alt="" className="h-full w-full object-cover" />

      ) : (

        getInitials(name)

      )}

      <span
        className={`absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-[#111113] ${
          member?.online === false ? "bg-zinc-700" : "bg-[#A6FF00]"
        }`}
      />

    </div>

  );

}

function Header({ connectionState, onBack, onMenu }) {

  return (

    <header className="mx-auto flex min-h-[60px] w-full max-w-[1100px] min-w-0 items-center justify-between gap-3 px-3 sm:min-h-[68px] sm:px-6 lg:px-0">

      <div className="flex min-w-0 items-center gap-2.5">

        <button

          type="button"

          onClick={onBack}

          aria-label="Back to dashboard"

          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-zinc-500 transition hover:bg-white/[0.06] hover:text-white active:scale-95"

        >

          <ArrowLeft size={18} />

        </button>

        <div className="flex min-w-0 items-center gap-2">

          <SynclyMark size={21} />

          <span className="text-[13px] font-bold tracking-tight text-zinc-300">

            Syncly

          </span>

        </div>

      </div>

      <div className="flex min-w-0 shrink-0 items-center gap-1.5 sm:gap-2.5">

        <ConnectionStatus state={connectionState} />

        <button

          type="button"

          onClick={onMenu}

          aria-label="Room options"

          className="flex h-9 w-9 items-center justify-center rounded-full text-zinc-500 transition hover:bg-white/[0.06] hover:text-white active:scale-95"

        >

          <MoreHorizontal size={19} />

        </button>

      </div>

    </header>

  );

}

function RoomInfo({ room, memberCount }) {

  return (

    <div className="min-w-0">

      <div className="flex flex-wrap items-center gap-2">

        <h1 className="min-w-0 max-w-full truncate text-[22px] font-bold tracking-[-0.035em] text-white sm:text-[28px]">

          {room?.name || "Untitled room"}

        </h1>

        <span className="rounded-full border border-white/[0.08] bg-white/[0.035] px-2 py-1 text-[8px] font-semibold uppercase tracking-[0.16em] text-zinc-500">

          {room?.isPrivate ? "Private" : "Public"}

        </span>

      </div>

      <div className="mt-2 flex items-center gap-2 text-[11px] text-zinc-600">

        <span className="flex items-center gap-1.5">

          <span className="h-1.5 w-1.5 rounded-full bg-[#A6FF00]" />

          Live

        </span>

        <span>·</span>

        <span>

          {memberCount} {memberCount === 1 ? "listener" : "listeners"}

        </span>

      </div>

    </div>

  );

}

function AlbumArt({ song, isPlaying, reducedMotion }) {

  const artwork = song?.artwork || song?.artworkUrl || song?.image || null;

  return (

    <div className="relative mx-auto w-full min-w-0 max-w-[360px] px-0 sm:max-w-[420px] sm:px-0">

      <motion.div

        aria-hidden

        className="pointer-events-none absolute -inset-7 rounded-[42px] blur-3xl sm:-inset-9"

        style={{

          background: `radial-gradient(circle at 50% 42%, ${ACCENT}26, ${ACCENT}08 38%, transparent 72%)`,

        }}

        animate={

          isPlaying && !reducedMotion

            ? {

              opacity: [0.4, 0.68, 0.4],

              scale: [0.98, 1.03, 0.98],

            }

            : { opacity: 0.26, scale: 1 }

        }

        transition={{

          duration: 4.5,

          repeat: isPlaying && !reducedMotion ? Infinity : 0,

          ease: "easeInOut",

        }}

      />

      <motion.div

        initial={{ opacity: 0, scale: 0.95, y: 8 }}

        animate={{

          opacity: 1,

          scale: 1,

          y: isPlaying && !reducedMotion ? [0, -3, 0] : 0,

        }}

        transition={{

          opacity: { duration: 0.45 },

          scale: { duration: 0.45 },

          y: {

            duration: 5,

            repeat: isPlaying && !reducedMotion ? Infinity : 0,

            ease: "easeInOut",

          },

        }}

        className="relative aspect-square w-full min-w-0 overflow-hidden rounded-[22px] border border-white/[0.08] bg-[#121316] shadow-[0_30px_90px_-30px_rgba(0,0,0,0.95)] sm:rounded-[32px]"

      >

        {artwork ? (

          <>

            {/* eslint-disable-next-line @next/next/no-img-element */}

            <img

              src={artwork}

              alt=""

              draggable="false"

              className="h-full w-full select-none object-cover"

            />

            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/40 to-transparent" />

            {isPlaying && (

              <div className="absolute right-4 top-4 flex items-center gap-1.5 rounded-full border border-white/10 bg-black/45 px-2.5 py-1.5 backdrop-blur-md">

                <span

                  className="h-1.5 w-1.5 rounded-full"

                  style={{

                    backgroundColor: ACCENT,

                    boxShadow: `0 0 10px ${ACCENT}`,

                  }}

                />

                <span className="text-[9px] font-semibold uppercase tracking-[0.12em] text-white/80">

                  Playing

                </span>

              </div>

            )}

          </>

        ) : (

          <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-[radial-gradient(circle_at_50%_40%,rgba(166,255,0,0.09),transparent_38%),linear-gradient(145deg,#17181b,#0d0e10)] px-6 text-center">

            <div className="absolute h-40 w-40 rounded-full bg-[#A6FF00]/[0.04] blur-3xl" />

            <motion.div

              animate={

                !reducedMotion && isPlaying

                  ? { scale: [1, 1.06, 1] }

                  : { scale: 1 }

              }

              transition={{

                duration: 2.5,

                repeat: !reducedMotion && isPlaying ? Infinity : 0,

                ease: "easeInOut",

              }}

              className="relative flex h-16 w-16 items-center justify-center rounded-full border border-[#A6FF00]/10 bg-[#A6FF00]/[0.07] sm:h-[72px] sm:w-[72px]"

            >

              <Music2 size={27} strokeWidth={1.7} style={{ color: ACCENT }} />

            </motion.div>

            <div className="relative mt-5">

              <p className="text-[15px] font-semibold text-zinc-200">

                Choose a song

              </p>

              <p className="mx-auto mt-1 max-w-[230px] text-[12px] leading-5 text-zinc-600">

                Pick something to start listening together.

              </p>

            </div>

          </div>

        )}

      </motion.div>

    </div>

  );

}

function ProgressBar({ elapsed, duration, onSeek, disabled }) {

  const percentage =

    duration > 0 ? Math.min(100, Math.max(0, (elapsed / duration) * 100)) : 0;

  function handleClick(event) {

    if (disabled || !duration || !onSeek) return;

    const rect = event.currentTarget.getBoundingClientRect();

    const ratio = Math.min(

      1,

      Math.max(0, (event.clientX - rect.left) / rect.width)

    );

    onSeek(ratio * duration);

  }

  return (

    <div>

      <button

        type="button"

        onClick={handleClick}

        disabled={disabled}

        aria-label="Seek through song"

        className="group relative block h-7 w-full cursor-pointer touch-none disabled:cursor-default"

      >

        <span className="absolute left-0 top-1/2 h-1 w-full -translate-y-1/2 rounded-full bg-white/[0.09]" />

        <span

          className="absolute left-0 top-1/2 h-1 -translate-y-1/2 rounded-full"

          style={{

            width: `${percentage}%`,

            backgroundColor: ACCENT,

          }}

        />

        <span

          className="absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white opacity-0 shadow-lg transition-opacity group-hover:opacity-100"

          style={{ left: `${percentage}%` }}

        />

      </button>

      <div className="mt-1 flex justify-between text-[10px] font-medium tabular-nums text-zinc-600">

        <span>{formatTime(elapsed)}</span>

        <span>{formatTime(duration)}</span>

      </div>

    </div>

  );

}

function Transport({

  isPlaying,

  onTogglePlay,

  onPrev,

  onNext,

  onSeekBack,

  onSeekForward,

  disabled,

}) {

  const buttonClass =

    "flex h-10 w-10 items-center justify-center rounded-full text-zinc-400 transition hover:bg-white/[0.05] hover:text-white active:scale-90 disabled:pointer-events-none disabled:opacity-25 sm:h-9 sm:w-9";

  return (

    <div className="flex items-center justify-center gap-1 sm:gap-4">

      <button

        type="button"

        aria-label="Previous track"

        onClick={onPrev}

        disabled={disabled}

        className={buttonClass}

      >

        <SkipBack size={18} fill="currentColor" />

      </button>

      <button

        type="button"

        aria-label="Seek backward 10 seconds"

        onClick={onSeekBack}

        disabled={disabled}

        className={buttonClass}

      >

        <Rewind size={17} />

      </button>

      <motion.button

        type="button"

        aria-label={isPlaying ? "Pause" : "Play"}

        onClick={onTogglePlay}

        disabled={disabled}

        whileTap={{ scale: 0.92 }}

        className="mx-1 flex h-14 w-14 items-center justify-center rounded-full shadow-[0_10px_30px_-8px_rgba(166,255,0,0.6)] disabled:opacity-30 sm:h-16 sm:w-16"

        style={{ backgroundColor: ACCENT }}

      >

        {isPlaying ? (

          <Pause size={25} className="text-black" fill="black" />

        ) : (

          <Play size={25} className="ml-0.5 text-black" fill="black" />

        )}

      </motion.button>

      <button

        type="button"

        aria-label="Seek forward 10 seconds"

        onClick={onSeekForward}

        disabled={disabled}

        className={buttonClass}

      >

        <FastForward size={17} />

      </button>

      <button

        type="button"

        aria-label="Next track"

        onClick={onNext}

        disabled={disabled}

        className={buttonClass}

      >

        <SkipForward size={18} fill="currentColor" />

      </button>

    </div>

  );

}

function ListenersBar({ members, ownerId, currentUserId, onInvite, onOpenMembers, onlineCount }) {

  const onlineMembers = members.filter((member) => member?.online !== false);
  const visible = onlineMembers.slice(0, 5);
  const overflow = Math.max(0, onlineMembers.length - visible.length);
  const owner = members.find((member) => getMemberId(member) === String(ownerId || ""));
  const liveCount = Number.isFinite(Number(onlineCount)) ? Number(onlineCount) : members.length;

  return (
    <div className="flex min-w-0 items-center gap-3">
      <button
        type="button"
        onClick={onOpenMembers}
        aria-label="View people listening together"
        className="flex min-w-0 flex-1 items-center gap-3 text-left"
      >
        <div className="flex shrink-0 -space-x-2.5">
          {visible.map((member, index) => {
            const id = getMemberId(member) || `member-${index}`;
            return (
              <Avatar
                key={id}
                member={member}
                size={34}
                current={id === String(currentUserId || "")}
              />
            );
          })}
          {overflow > 0 && (
            <div
              className="flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-full bg-[#191a1d] text-[10px] font-semibold text-zinc-400"
              style={{ boxShadow: "0 0 0 2px #0A0A0B" }}
            >
              +{overflow}
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <p className="truncate text-[13px] font-semibold text-zinc-200">
            {liveCount === 0
              ? "No one is listening"
              : liveCount === 1
                ? "Just you, for now"
                : `${liveCount} listening together`}
          </p>
          <p className="mt-0.5 truncate text-[10px] text-zinc-600 sm:text-[11px]">
            {owner ? `Hosted by ${getMemberName(owner)}` : "Tap to see everyone in the room"}
          </p>
        </div>
      </button>

      {onInvite && (
        <button
          type="button"
          onClick={onInvite}
          aria-label="Invite people"
          className="hidden h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/[0.07] text-zinc-500 transition hover:bg-white/[0.05] hover:text-white sm:flex"
        >
          <UserPlus size={14} />
        </button>
      )}
    </div>
  );
}

function ShareSheet({ open, onClose, room }) {

  const [copiedCode, setCopiedCode] = useState(false);

  const [copiedLink, setCopiedLink] = useState(false);

  const reducedMotion = useReducedMotion();

  const roomCode = normalizeRoomCode(room?.roomCode);

  const inviteLink = useMemo(() => {

    if (typeof window === "undefined" || !roomCode) return "";

    const configuredBase = process.env.NEXT_PUBLIC_APP_URL;

    const base = configuredBase || window.location.origin;

    return `${base.replace(/\/+$/, "")}/room/${roomCode}`;

  }, [roomCode]);

  const copy = useCallback(async (value, setter) => {

    if (!value) return;

    try {

      if (navigator.clipboard?.writeText) {

        await navigator.clipboard.writeText(value);

      } else {

        const textarea = document.createElement("textarea");

        textarea.value = value;

        textarea.setAttribute("readonly", "");

        textarea.style.position = "fixed";

        textarea.style.left = "-9999px";

        document.body.appendChild(textarea);

        textarea.select();

        document.execCommand("copy");

        textarea.remove();

      }

      setter(true);

      window.setTimeout(() => setter(false), 1600);

    } catch {

      // Clipboard can be unavailable on local HTTP.

    }

  }, []);

  const inviteMessage = useMemo(() => {

    if (!roomCode) return "";

    return `Join "${room?.name || "my room"}" on Syncly 🎧\nRoom code: ${roomCode}\n${inviteLink}`;

  }, [room, roomCode, inviteLink]);

  async function nativeShare() {

    if (!navigator.share || !inviteLink) return;

    try {

      await navigator.share({

        title: `Join ${room?.name || "my room"} on Syncly`,

        text: inviteMessage,

        url: inviteLink,

      });

    } catch {

      // User cancelled.

    }

  }

  function whatsappShare() {

    if (!inviteMessage) return;

    window.open(

      `https://wa.me/?text=${encodeURIComponent(inviteMessage)}`,

      "_blank",

      "noopener,noreferrer"

    );

  }

  return (

    <AnimatePresence>

      {open && (

        <div className="fixed inset-0 z-[100]">

          <motion.button

            type="button"

            aria-label="Close invite dialog"

            className="absolute inset-0 bg-black/70 backdrop-blur-[4px]"

            initial={{ opacity: 0 }}

            animate={{ opacity: 1 }}

            exit={{ opacity: 0 }}

            onClick={onClose}

          />

          <motion.div

            role="dialog"

            aria-modal="true"

            aria-labelledby="syncly-invite-title"

            initial={reducedMotion ? { opacity: 0 } : { y: "100%" }}

            animate={reducedMotion ? { opacity: 1 } : { y: 0 }}

            exit={reducedMotion ? { opacity: 0 } : { y: "100%" }}

            transition={{

              type: "spring",

              stiffness: 330,

              damping: 32,

            }}

            className="absolute inset-x-0 bottom-0 max-h-[90svh] overflow-y-auto rounded-t-[28px] border-t border-white/[0.08] bg-[#17181B] p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] shadow-[0_-25px_80px_-35px_rgba(0,0,0,0.9)] sm:bottom-8 sm:left-1/2 sm:right-auto sm:w-[min(520px,calc(100vw-2rem))] sm:-translate-x-1/2 sm:rounded-[28px] sm:border sm:p-6"

          >

            <div className="mx-auto mb-5 h-1 w-9 rounded-full bg-white/[0.12] sm:hidden" />

            <div className="flex items-center justify-between gap-4">

              <div>

                <h2

                  id="syncly-invite-title"

                  className="text-[18px] font-bold text-white"

                >

                  Invite people

                </h2>

                <p className="mt-1 text-[11px] text-zinc-600">

                  Listen together in the same moment.

                </p>

              </div>

              <button

                type="button"

                onClick={onClose}

                aria-label="Close"

                className="flex h-9 w-9 items-center justify-center rounded-full text-zinc-500 transition hover:bg-white/[0.06] hover:text-white"

              >

                <X size={18} />

              </button>

            </div>

            <div className="mt-5 flex items-center justify-between gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.025] p-3.5">

              <span className="truncate font-mono text-[17px] font-bold tracking-[0.18em] text-white">

                {roomCode || "--------"}

              </span>

              <button

                type="button"

                onClick={() => copy(roomCode, setCopiedCode)}

                className="flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-[#A6FF00]/[0.12] px-3 text-[12px] font-semibold text-[#A6FF00] transition hover:bg-[#A6FF00]/[0.18] active:scale-95"

              >

                {copiedCode ? <Check size={14} /> : <Copy size={14} />}

                {copiedCode ? "Copied" : "Copy"}

              </button>

            </div>

            <button

              type="button"

              onClick={() => copy(inviteLink, setCopiedLink)}

              className="mt-2 flex min-w-0 w-full items-center justify-between gap-3 rounded-2xl border border-white/[0.06] bg-black/10 px-3.5 py-3 text-left transition hover:bg-white/[0.03]"

            >

              <span className="min-w-0 flex-1 truncate text-[11px] text-zinc-500">

                {inviteLink || "Invite link unavailable"}

              </span>

              {copiedLink ? (

                <Check size={14} className="shrink-0 text-[#A6FF00]" />

              ) : (

                <Copy size={14} className="shrink-0 text-zinc-600" />

              )}

            </button>

            <div className="mt-4 grid grid-cols-2 gap-2.5">

              <button

                type="button"

                onClick={whatsappShare}

                className="flex h-12 items-center justify-center gap-2 rounded-2xl bg-white/[0.05] text-[13px] font-medium text-zinc-200 transition hover:bg-white/[0.08] active:scale-[0.98]"

              >

                <MessageCircle size={17} />

                WhatsApp

              </button>

              {typeof navigator !== "undefined" && navigator.share ? (

                <button

                  type="button"

                  onClick={nativeShare}

                  className="flex h-12 items-center justify-center gap-2 rounded-2xl bg-[#A6FF00] text-[13px] font-semibold text-black transition hover:brightness-105 active:scale-[0.98]"

                >

                  <Share2 size={17} />

                  Share

                </button>

              ) : (

                <button

                  type="button"

                  onClick={() => copy(inviteLink, setCopiedLink)}

                  className="flex h-12 items-center justify-center gap-2 rounded-2xl bg-[#A6FF00] text-[13px] font-semibold text-black transition hover:brightness-105 active:scale-[0.98]"

                >

                  <Copy size={17} />

                  Copy link

                </button>

              )}

            </div>

          </motion.div>

        </div>

      )}

    </AnimatePresence>

  );

}

function LeaveModal({ open, onClose, onConfirm, isOwner, busy }) {

  const reducedMotion = useReducedMotion();

  return (

    <AnimatePresence>

      {open && (

        <div className="fixed inset-0 z-[100]">

          <motion.button

            type="button"

            aria-label="Close dialog"

            className="absolute inset-0 bg-black/70 backdrop-blur-[4px]"

            initial={{ opacity: 0 }}

            animate={{ opacity: 1 }}

            exit={{ opacity: 0 }}

            onClick={() => !busy && onClose()}

          />

          <motion.div

            role="dialog"

            aria-modal="true"

            aria-label={isOwner ? "Close room" : "Leave room"}

            initial={reducedMotion ? { opacity: 0 } : { y: "100%" }}

            animate={reducedMotion ? { opacity: 1 } : { y: 0 }}

            exit={reducedMotion ? { opacity: 0 } : { y: "100%" }}

            transition={{

              type: "spring",

              stiffness: 330,

              damping: 32,

            }}

            className="absolute inset-x-0 bottom-0 rounded-t-[28px] border-t border-white/[0.08] bg-[#17181B] p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] shadow-[0_-25px_80px_-35px_rgba(0,0,0,0.9)] sm:bottom-8 sm:left-1/2 sm:right-auto sm:w-[min(460px,calc(100vw-2rem))] sm:-translate-x-1/2 sm:rounded-[28px] sm:border sm:p-6"

          >

            <div className="mx-auto mb-5 h-1 w-9 rounded-full bg-white/[0.12] sm:hidden" />

            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-red-500/[0.1] text-red-400">

              <DoorOpen size={19} />

            </div>

            <h2 className="mt-5 text-[18px] font-bold text-white">

              {isOwner ? "Close this room?" : "Leave this room?"}

            </h2>

            <p className="mt-2 text-[12px] leading-5 text-zinc-500">

              {isOwner

                ? "Closing the room will end this listening session for everyone."

                : "You will leave the session. The room can continue for everyone else."}

            </p>

            <div className="mt-6 grid grid-cols-2 gap-2.5">

              <button

                type="button"

                onClick={onClose}

                disabled={busy}

                className="h-12 rounded-2xl bg-white/[0.06] text-[13px] font-medium text-zinc-300 transition hover:bg-white/[0.09] disabled:opacity-40"

              >

                Cancel

              </button>

              <button

                type="button"

                onClick={onConfirm}

                disabled={busy}

                className="flex h-12 items-center justify-center gap-2 rounded-2xl bg-red-500 text-[13px] font-semibold text-white transition hover:bg-red-400 active:scale-[0.98] disabled:opacity-50"

              >

                {busy && <RotateCw size={15} className="animate-spin" />}

                {busy ? "Please wait" : isOwner ? "Close room" : "Leave room"}

              </button>

            </div>

          </motion.div>

        </div>

      )}

    </AnimatePresence>

  );

}

function OptionsMenu({ open, onClose, onShare, onLeave, isOwner }) {

  return (

    <AnimatePresence>

      {open && (

        <>

          <button

            type="button"

            aria-label="Close options"

            className="fixed inset-0 z-40 cursor-default"

            onClick={onClose}

          />

          <motion.div

            initial={{ opacity: 0, y: -6, scale: 0.97 }}

            animate={{ opacity: 1, y: 0, scale: 1 }}

            exit={{ opacity: 0, y: -6, scale: 0.97 }}

            transition={{ duration: 0.15 }}

            className="fixed right-4 top-[54px] z-50 w-48 overflow-hidden rounded-2xl border border-white/[0.08] bg-[#18181B] p-1.5 shadow-2xl sm:right-6"

          >

            <button

              type="button"

              onClick={() => {

                onClose();

                onShare();

              }}

              className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-[13px] text-zinc-300 transition hover:bg-white/[0.06] hover:text-white"

            >

              <UserPlus size={15} />

              Invite people

            </button>

            <button

              type="button"

              onClick={() => {

                onClose();

                onLeave();

              }}

              className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-[13px] text-red-300 transition hover:bg-red-500/[0.08]"

            >

              <LogOut size={15} />

              {isOwner ? "Close room" : "Leave room"}

            </button>

          </motion.div>

        </>

      )}

    </AnimatePresence>

  );

}

function LoadingScreen() {

  return (

    <main className="flex min-h-dvh flex-col items-center justify-center bg-[#08090A] px-6 text-center text-white">

      <SynclyMark size={42} pulse />

      <p className="mt-5 text-[14px] font-medium text-zinc-300">

        Preparing your listening room

      </p>

      <div className="mt-4 h-1 w-28 overflow-hidden rounded-full bg-white/[0.08]">

        <motion.div

          className="h-full w-1/3 rounded-full"

          style={{ backgroundColor: ACCENT }}

          animate={{ x: ["-120%", "330%"] }}

          transition={{

            duration: 1.15,

            repeat: Infinity,

            ease: "easeInOut",

          }}

        />

      </div>

    </main>

  );

}

function ErrorScreen({ title, message, onRetry, onDashboard }) {

  return (

    <main className="flex min-h-dvh items-center justify-center bg-[#08090A] px-5 text-center text-white">

      <div className="w-full max-w-[430px]">

        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-white/[0.05]">

          <AlertTriangle size={22} className="text-zinc-400" />

        </div>

        <p className="mt-5 text-[9px] font-semibold uppercase tracking-[0.22em] text-zinc-700">

          Room unavailable

        </p>

        <h1 className="mt-2 text-[27px] font-bold tracking-[-0.04em]">

          {title}

        </h1>

        <p className="mx-auto mt-3 max-w-[340px] text-[13px] leading-5 text-zinc-500">

          {message}

        </p>

        <div className="mt-7 grid grid-cols-2 gap-2.5">

          <button

            type="button"

            onClick={onRetry}

            className="h-12 rounded-2xl bg-[#A6FF00] text-[13px] font-semibold text-black transition hover:brightness-105 active:scale-[0.98]"

          >

            Try again

          </button>

          <button

            type="button"

            onClick={onDashboard}

            className="h-12 rounded-2xl bg-white/[0.06] text-[13px] font-medium text-zinc-300 transition hover:bg-white/[0.09] active:scale-[0.98]"

          >

            Dashboard

          </button>

        </div>

      </div>

    </main>

  );

}

function ClosedScreen({ onCreate, onJoin, onDashboard }) {

  return (

    <main className="flex min-h-dvh items-center justify-center bg-[#08090A] px-5 text-center text-white">

      <motion.div

        initial={{ opacity: 0, y: 10 }}

        animate={{ opacity: 1, y: 0 }}

        className="w-full max-w-[430px]"

      >

        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-white/[0.07] bg-white/[0.03]">

          <Users size={24} className="text-zinc-500" />

        </div>

        <p className="mt-6 text-[9px] font-semibold uppercase tracking-[0.22em] text-zinc-700">

          Syncly room

        </p>

        <h1 className="mt-2 text-[28px] font-bold tracking-[-0.04em]">

          This room has ended.

        </h1>

        <p className="mx-auto mt-3 max-w-[340px] text-[13px] leading-5 text-zinc-500">

          The listening session is no longer active. Create a new room or join

          another one.

        </p>

        <div className="mt-8 grid gap-2.5">

          <button

            type="button"

            onClick={onCreate}

            className="flex h-12 items-center justify-center gap-2 rounded-2xl bg-[#A6FF00] text-[13px] font-semibold text-black transition hover:brightness-105 active:scale-[0.98]"

          >

            <UserPlus size={17} />

            Create a room

          </button>

          <button

            type="button"

            onClick={onJoin}

            className="flex h-12 items-center justify-center gap-2 rounded-2xl bg-white/[0.06] text-[13px] font-medium text-zinc-300 transition hover:bg-white/[0.09] active:scale-[0.98]"

          >

            <Users size={17} />

            Join a room

          </button>

          <button

            type="button"

            onClick={onDashboard}

            className="mt-1 flex h-10 items-center justify-center gap-2 text-[12px] text-zinc-600 transition hover:text-zinc-300"

          >

            <ArrowLeft size={14} />

            Back to dashboard

          </button>

        </div>

      </motion.div>

    </main>

  );

}

function QueuePanel({
  items,
  open,
  onToggle,
  onRemove,
  onMove,
  onClear,
  currentSongId,
}) {
  return (
    <section className="mt-4 w-full min-w-0 max-w-full overflow-hidden rounded-2xl border border-white/[0.07] bg-white/[0.025]">
      <div className="flex items-center justify-between gap-3 px-4 py-3.5">
        <button
          type="button"
          onClick={onToggle}
          className="flex min-w-0 items-center gap-2.5 text-left"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white/[0.055]">
            <ListMusic size={15} className="text-white/55" />
          </span>
          <span className="min-w-0">
            <span className="block text-[12px] font-semibold text-white/80">
              Queue
            </span>
            <span className="mt-0.5 block text-[9px] uppercase tracking-[0.16em] text-zinc-600">
              {items.length} {items.length === 1 ? "song" : "songs"} up next
            </span>
          </span>
        </button>

        <div className="flex shrink-0 items-center gap-1.5">
          {items.length ? (
            <button
              type="button"
              onClick={onClear}
              className="rounded-full px-2.5 py-1.5 text-[9px] font-semibold uppercase tracking-[0.12em] text-zinc-600 transition hover:bg-white/[0.05] hover:text-white/60"
            >
              Clear
            </button>
          ) : null}
          <button
            type="button"
            onClick={onToggle}
            aria-label={open ? "Collapse queue" : "Expand queue"}
            className="flex h-8 w-8 items-center justify-center rounded-full text-zinc-600 transition hover:bg-white/[0.05] hover:text-white"
          >
            <ChevronDown
              size={15}
              className={`transition-transform ${open ? "rotate-180" : ""}`}
            />
          </button>
        </div>
      </div>

      <AnimatePresence initial={false}>
        {open ? (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <div className="border-t border-white/[0.05] px-2 pb-2 pt-1">
              {items.length ? (
                <div className="space-y-0.5">
                  {items.map((item, index) => {
                    const itemSong = item?.song || {};
                    const songId = String(item?.songId || itemSong?.id || "");
                    const isCurrent = songId && songId === String(currentSongId || "");

                    return (
                      <motion.div
                        layout
                        key={String(item?.id || `${songId}-${index}`)}
                        className={`group flex items-center gap-2 rounded-xl px-2 py-2 transition ${isCurrent ? "bg-[#A6FF00]/[0.06]" : "hover:bg-white/[0.035]"
                          }`}
                      >
                        <span className="w-4 shrink-0 text-center text-[9px] font-mono text-zinc-700">
                          {index + 1}
                        </span>

                        <div className="h-9 w-9 shrink-0 overflow-hidden rounded-lg bg-white/[0.05]">
                          {itemSong?.artwork ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={itemSong.artwork}
                              alt=""
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center">
                              <Music2 size={14} className="text-zinc-700" />
                            </div>
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[11px] font-medium text-white/75">
                            {itemSong?.title || "Unavailable song"}
                          </p>
                          <p className="mt-0.5 truncate text-[9px] text-zinc-600">
                            {itemSong?.artist || "Unknown artist"}
                            {item?.addedBy?.name ? ` · ${item.addedBy.name}` : ""}
                          </p>
                        </div>

                        <div className="flex shrink-0 items-center gap-0.5 opacity-100 sm:opacity-0 sm:transition-opacity sm:group-hover:opacity-100">
                          <button
                            type="button"
                            onClick={() => onMove(item.id, Math.max(0, index - 1))}
                            disabled={index === 0}
                            aria-label="Move song up"
                            className="flex h-7 w-7 items-center justify-center rounded-full text-zinc-600 transition hover:bg-white/[0.06] hover:text-white disabled:pointer-events-none disabled:opacity-20"
                          >
                            <ChevronUp size={13} />
                          </button>
                          <button
                            type="button"
                            onClick={() => onMove(item.id, Math.min(items.length - 1, index + 1))}
                            disabled={index === items.length - 1}
                            aria-label="Move song down"
                            className="flex h-7 w-7 items-center justify-center rounded-full text-zinc-600 transition hover:bg-white/[0.06] hover:text-white disabled:pointer-events-none disabled:opacity-20"
                          >
                            <ChevronDown size={13} />
                          </button>
                          <button
                            type="button"
                            onClick={() => onRemove(item.id)}
                            aria-label="Remove song from queue"
                            className="flex h-7 w-7 items-center justify-center rounded-full text-zinc-600 transition hover:bg-red-500/10 hover:text-red-300"
                          >
                            <X size={13} />
                          </button>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              ) : (
                <div className="px-3 py-7 text-center">
                  <ListMusic size={18} className="mx-auto text-zinc-700" />
                  <p className="mt-3 text-[11px] font-medium text-zinc-600">
                    Your queue is empty.
                  </p>
                  <p className="mt-1 text-[9px] leading-4 text-zinc-700">
                    Add songs from Discover to build the room playlist.
                  </p>
                </div>
              )}
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </section>
  );
}

export default function RoomPage() {

  const params = useParams();

  const router = useRouter();
  const searchParams = useSearchParams();
  const requestedSongId = String(searchParams.get("song") || "").trim();
  const requestedQueueAction = String(searchParams.get("queue") || "").trim().toLowerCase();
  const requestedQueueSongId = String(searchParams.get("queueSong") || "").trim();

  const reducedMotion = useReducedMotion();

  const roomCode = useMemo(

    () => normalizeRoomCode(params?.roomCode),

    [params?.roomCode]

  );

  const isValidRoomCode = ROOM_CODE_PATTERN.test(roomCode);

  const [session, setSession] = useState(null);

  const [authStatus, setAuthStatus] = useState("loading");

  const [pageStatus, setPageStatus] = useState(
    () => (isValidRoomCode ? "loading" : "error")
  );

  const [errorInfo, setErrorInfo] = useState(() =>
    isValidRoomCode
      ? null
      : {
          title: "Invalid room code",
          message: "This room code is not valid. Check the invite and try again.",
        }
  );

  const [room, setRoom] = useState(null);

  const [connectionState, setConnectionState] = useState("connecting");

  const [elapsed, setElapsed] = useState(0);

  const [shareOpen, setShareOpen] = useState(false);

  // Phase 7: realtime presence is separate from durable MongoDB membership.
  const [presence, setPresence] = useState(null);
  const [membersOpen, setMembersOpen] = useState(false);

  const [leaveOpen, setLeaveOpen] = useState(false);

  const [menuOpen, setMenuOpen] = useState(false);

  const [queueOpen, setQueueOpen] = useState(true);

  const [leaving, setLeaving] = useState(false);

  // Phase 4 audio engine. The room playback state remains authoritative;
  // this audio element is only the local renderer of that state.
  const audioRef = useRef(null);
  const streamRef = useRef({ songId: "", url: "", promise: null });
  const audioSyncRequestRef = useRef(0);
  const audioPlayRequestRef = useRef(0);
  const [audioStatus, setAudioStatus] = useState("idle");
  const [audioError, setAudioError] = useState("");

  const socketRef = useRef(null);

  // Phase 6: prevent duplicate in-flight local actions. Cross-user races are
  // protected by expected versions and MongoDB compare-and-swap on the server.
  const controlBusyRef = useRef(false);
  const queueBusyRef = useRef(false);

  const pollRef = useRef(null);

  const tickRef = useRef(null);

  // Phase 4: estimated server-client clock offset in milliseconds.
  // The server remains authoritative; this only corrects local clock differences.
  const clockOffsetRef = useRef(0);

  const [clockOffsetMs, setClockOffsetMs] = useState(0);

  const currentUserId = String(session?.user?.id || "");

  const members = Array.isArray(room?.members) ? room.members : [];

  const presenceMembers = Array.isArray(presence?.members) ? presence.members : [];
  const liveMembers = presenceMembers.length ? presenceMembers : members;
  const memberCount = Number.isFinite(Number(presence?.onlineCount))
    ? Number(presence.onlineCount)
    : members.length;

  const ownerId = getOwnerId(room);

  const isOwner = ownerId && ownerId === currentUserId;

  const playback = room?.playback || null;

  const song = getSongFromPlayback(playback);

  const duration = Number(song?.duration || playback?.duration || 0);

  const isPlaying = Boolean(playback?.isPlaying);

  const queueItems = useMemo(() => {
    if (Array.isArray(room?.queue?.items)) return room.queue.items;
    if (Array.isArray(room?.queue)) return room.queue;
    return [];
  }, [room?.queue]);

  const goDashboard = useCallback(() => {

    router.push("/dashboard");

  }, [router]);

  // ---------------------------------------------------------------------------

  // Authentication

  // ---------------------------------------------------------------------------

  useEffect(() => {

    let cancelled = false;

    async function resolveSession() {

      if (!roomCode) return;

      setAuthStatus("loading");

      try {

        const currentSession = await getSession();

        if (cancelled) return;

        if (currentSession?.user) {

          setSession(currentSession);

          setAuthStatus("authenticated");

        } else {

          setSession(null);

          setAuthStatus("unauthenticated");

          router.replace(

            `/login?callbackUrl=${encodeURIComponent(`/room/${roomCode}`)}`

          );

        }

      } catch (error) {

        if (cancelled) return;

        console.error("SYNCly_AUTH_ERROR:", error);

        setSession(null);

        setAuthStatus("unauthenticated");

        router.replace(

          `/login?callbackUrl=${encodeURIComponent(`/room/${roomCode}`)}`

        );

      }

    }

    resolveSession();

    return () => {

      cancelled = true;

    };

  }, [roomCode, router]);

  // ---------------------------------------------------------------------------

  // Room loading

  // ---------------------------------------------------------------------------

  const loadRoom = useCallback(async () => {

    if (!roomCode || !ROOM_CODE_PATTERN.test(roomCode)) return;

    if (authStatus !== "authenticated") return;

    try {

      let response = await fetch(

        `/api/rooms/${encodeURIComponent(roomCode)}`,

        {

          method: "GET",

          cache: "no-store",

          credentials: "include",

          headers: {

            Accept: "application/json",

          },

        }

      );

      if (response.status === 401) {

        router.replace(

          `/login?callbackUrl=${encodeURIComponent(`/room/${roomCode}`)}`

        );

        return;

      }

      if (response.status === 404) {

        setPageStatus("error");

        setErrorInfo({

          title: "Room not found",

          message: "We couldn't find a room with this code.",

        });

        return;

      }

      if (response.status === 410) {

        setPageStatus("closed");

        return;

      }

      /*

        If your GET route returns 403 for a valid authenticated user who

        hasn't joined yet, join first and fetch the room again.

      */

      if (response.status === 403) {

        const joinResponse = await fetch("/api/rooms/join", {

          method: "POST",

          credentials: "include",

          headers: {

            "Content-Type": "application/json",

            Accept: "application/json",

          },

          body: JSON.stringify({

            roomCode,

          }),

        });

        if (joinResponse.status === 409) {

          setPageStatus("error");

          setErrorInfo({

            title: "This room is full",

            message: "There is no space left in this listening room.",

          });

          return;

        }

        if (joinResponse.status === 410) {

          setPageStatus("closed");

          return;

        }

        if (!joinResponse.ok) {

          let joinData = null;

          try {

            joinData = await joinResponse.json();

          } catch {

            // Ignore invalid JSON.

          }

          setPageStatus("error");

          setErrorInfo({

            title: "Couldn't join this room",

            message:

              joinData?.message ||

              joinData?.error ||

              "Something went wrong while joining.",

          });

          return;

        }

        response = await fetch(

          `/api/rooms/${encodeURIComponent(roomCode)}`,

          {

            method: "GET",

            cache: "no-store",

            credentials: "include",

            headers: {

              Accept: "application/json",

            },

          }

        );

      }

      if (!response.ok) {

        let data = null;

        try {

          data = await response.json();

        } catch {

          // Ignore invalid JSON.

        }

        setPageStatus("error");

        setErrorInfo({

          title: "Something went wrong",

          message:

            data?.message ||

            data?.error ||

            "We couldn't load this room.",

        });

        return;

      }

      const data = await response.json();

      const roomData = data?.room || data;

      if (!roomData) {

        throw new Error("Room data missing from API response.");

      }

      if (roomData.isActive === false) {

        setPageStatus("closed");

        setRoom(null);

        return;

      }

      setRoom(roomData);

      setElapsed(computeElapsed(roomData.playback, clockOffsetRef.current));

      setPageStatus("ready");

    } catch (error) {

      console.error("SYNCly_ROOM_LOAD_ERROR:", error);

      setPageStatus("error");

      setErrorInfo({

        title: "Connection failed",

        message:

          "We couldn't reach the server. Check your connection and try again.",

      });

    }

  }, [authStatus, roomCode, router]);

  useEffect(() => {

    let cancelled = false;

    void Promise.resolve().then(() => {
      if (cancelled) return;

      if (!ROOM_CODE_PATTERN.test(roomCode)) {
        setPageStatus("error");
        setErrorInfo({
          title: "Invalid room code",
          message: "This room code is not valid. Check the invite and try again.",
        });
        return;
      }

      if (authStatus !== "authenticated") return;

      setPageStatus("loading");
      setErrorInfo(null);
      return loadRoom();
    });

    return () => {
      cancelled = true;
    };

  }, [authStatus, loadRoom, roomCode]);

  // ---------------------------------------------------------------------------
  // Phase 6 — authoritative conflict recovery
  // ---------------------------------------------------------------------------

  const applyAuthoritativePlaybackSnapshot = useCallback((nextPlayback) => {
    if (!nextPlayback) return;
    setRoom((previous) => {
      if (!previous) return previous;
      const incomingVersion = Number(nextPlayback.version) || 0;
      const currentVersion = Number(previous.playback?.version) || 0;
      if (incomingVersion < currentVersion) return previous;
      return { ...previous, playback: nextPlayback };
    });
    setElapsed(computeElapsed(nextPlayback, clockOffsetRef.current));
  }, []);

  const applyAuthoritativeQueueSnapshot = useCallback((nextQueue) => {
    if (!nextQueue) return;
    setRoom((previous) => {
      if (!previous) return previous;
      const incomingVersion = Number(nextQueue.version) || 0;
      const currentVersion = Number(previous.queue?.version) || 0;
      if (incomingVersion < currentVersion) return previous;
      return { ...previous, queue: nextQueue };
    });
  }, []);

  const applyConflictSnapshot = useCallback((ack) => {
    if (ack?.playback) applyAuthoritativePlaybackSnapshot(ack.playback);
    if (ack?.queue) applyAuthoritativeQueueSnapshot(ack.queue);
    if (ack?.conflict) {
      setAudioError(ack.message || "Room changed. Your action was not applied.");
    }
  }, [applyAuthoritativePlaybackSnapshot, applyAuthoritativeQueueSnapshot]);

  // ---------------------------------------------------------------------------

  // Socket.IO

  // ---------------------------------------------------------------------------

  useEffect(() => {

    if (

      pageStatus !== "ready" ||

      !roomCode ||

      typeof window === "undefined"

    ) {

      return undefined;

    }

    let disposed = false;

    const socket = io(window.location.origin, {

      // Keep realtime on Engine.IO polling for local/dev stability.
      // The WebSocket upgrade is currently being interrupted, which causes
      // the active polling session to be invalidated with HTTP 400.
      transports: ["polling"],
      upgrade: false,

      withCredentials: true,

      autoConnect: false,

      reconnection: true,

      reconnectionAttempts: Infinity,

      reconnectionDelay: 1000,

      reconnectionDelayMax: 5000,

    });
    socketRef.current = socket;

    function applyAuthoritativePlayback(nextPlayback) {

      if (disposed || !nextPlayback) return;

      setRoom((previous) => {

        if (!previous) return previous;

        const incomingVersion = Number(nextPlayback.version) || 0;

        const currentVersion = Number(previous.playback?.version) || 0;

        if (incomingVersion < currentVersion) return previous;

        return { ...previous, playback: nextPlayback };

      });

      setElapsed(computeElapsed(nextPlayback, clockOffsetRef.current));

    }

    function syncClock() {

      if (disposed || !socket.connected) return;

      const clientSentAt = Date.now();

      socket.emit("clock:sync", { clientSentAt }, (ack) => {

        if (disposed || !ack?.success) return;

        const clientReceivedAt = Date.now();

        const serverTimeMs = Number(ack.serverTimeMs);

        const echoedClientSentAt = Number(ack.clientSentAt);

        if (

          !Number.isFinite(serverTimeMs) ||

          !Number.isFinite(echoedClientSentAt)

        ) {

          return;

        }

        const midpoint =

          (echoedClientSentAt + clientReceivedAt) / 2;

        const sampleOffset = serverTimeMs - midpoint;

        const previousOffset = clockOffsetRef.current;

        const nextOffset =

          Math.abs(previousOffset) < 0.01

            ? sampleOffset

            : previousOffset * 0.8 + sampleOffset * 0.2;

        clockOffsetRef.current = nextOffset;

        setClockOffsetMs(nextOffset);

      });

    }

    function handleConnect() {

      if (disposed) return;

      setConnectionState("live");

      syncClock();

      socket.emit("join-room", roomCode, (ack) => {

        if (disposed) return;


        if (ack?.success && ack?.playback) {

          applyAuthoritativePlayback(ack.playback);

        }

        if (ack?.success && ack?.presence) {
          setPresence(ack.presence);
        }

        // A song selected from /music arrives through the URL once.
        // The server validates the song and broadcasts the authoritative state.
        if (
          ack?.success &&
          requestedSongId &&
          /^[a-fA-F0-9]{24}$/.test(requestedSongId)
        ) {
          socket.emit(
            "room:control",
            {
              roomCode,
              type: "song-change",
              songId: requestedSongId,
              expectedPlaybackVersion: Number(ack.playback?.version) || 0,
            },
            (songAck) => {
              if (disposed) return;

              if (!songAck?.success) {
                setAudioStatus("error");
                setAudioError(
                  songAck?.message ||
                  "We couldn't select this song. Please try again."
                );
                console.warn("SYNCly_ROOM_SONG_CHANGE_REJECTED:", songAck);
                return;
              }

              if (songAck.playback) {
                applyAuthoritativePlayback(songAck.playback);
              }

              setAudioError("");

              window.history.replaceState(
                window.history.state,
                "",
                `/room/${encodeURIComponent(roomCode)}`
              );
            }
          );
        } else if (
          ack?.success &&
          /^[a-fA-F0-9]{24}$/.test(requestedQueueSongId) &&
          (requestedQueueAction === "add" || requestedQueueAction === "add-next")
        ) {
          socket.emit(
            "room:queue",
            {
              roomCode,
              action: requestedQueueAction,
              songId: requestedQueueSongId,
              expectedQueueVersion: Number(ack.queue?.version) || 0,
            },
            (queueAck) => {
              if (disposed) return;

              if (!queueAck?.success) {
                setAudioStatus("error");
                setAudioError(
                  queueAck?.message ||
                  "We couldn't update the room queue. Please try again."
                );
                console.warn("SYNCly_ROOM_QUEUE_REQUEST_REJECTED:", queueAck);
                return;
              }

              if (queueAck.queue) {
                setRoom((previous) =>
                  previous ? { ...previous, queue: queueAck.queue } : previous
                );
              }

              setAudioError("");
              window.history.replaceState(
                window.history.state,
                "",
                `/room/${encodeURIComponent(roomCode)}`
              );
            }
          );
        }

        // Re-sync immediately after reconnect so the recovered snapshot
        // uses an up-to-date estimate of server time.
        window.setTimeout(syncClock, 250);

      });

    }

    function handleRoomState(payload) {

      if (disposed) return;

      const eventCode = normalizeRoomCode(payload?.roomCode);

      if (eventCode && eventCode !== roomCode) return;

      if (payload?.playback) applyAuthoritativePlayback(payload.playback);
      if (payload?.presence) setPresence(payload.presence);
      if (payload?.queue) {
        setRoom((previous) => (previous ? { ...previous, queue: payload.queue } : previous));
      }

    }

    function handleRoomPlayback(payload) {

      if (disposed) return;

      const eventCode = normalizeRoomCode(payload?.roomCode);

      if (eventCode && eventCode !== roomCode) return;

      if (payload?.playback) applyAuthoritativePlayback(payload.playback);

    }

    function handleRoomQueue(payload) {

      if (disposed) return;

      const eventCode = normalizeRoomCode(payload?.roomCode);
      if (eventCode && eventCode !== roomCode) return;

      if (payload?.queue) {
        setRoom((previous) => {
          if (!previous) return previous;
          const incomingVersion = Number(payload.queue.version) || 0;
          const currentVersion = Number(previous.queue?.version) || 0;
          if (incomingVersion < currentVersion) return previous;
          return { ...previous, queue: payload.queue };
        });
      }

    }

    function handleDisconnect(reason) {

      if (disposed) return;

      console.warn("SYNCly_SOCKET_DISCONNECTED:", reason);

      setConnectionState("offline");

    }

    function handleConnectError(error) {

      if (disposed) return;

      console.warn("SYNCly_SOCKET_CONNECTION_ERROR:", error);

      setConnectionState("offline");

    }

    function handleReconnectAttempt() {

      if (!disposed) {

        setConnectionState("reconnecting");

      }

    }

    function handleRoomClosed(payload) {

      if (disposed) return;

      const eventCode = normalizeRoomCode(payload?.roomCode);

      if (eventCode && eventCode !== roomCode) {

        return;

      }

      setShareOpen(false);

      setLeaveOpen(false);

      setMenuOpen(false);

      setRoom(null);

      setPageStatus("closed");

    }

    const clockSyncInterval = window.setInterval(syncClock, 15000);

    socket.on("connect", handleConnect);

    socket.on("disconnect", handleDisconnect);

    socket.on("connect_error", handleConnectError);

    socket.io.on("reconnect_attempt", handleReconnectAttempt);


    socket.on("room:state", handleRoomState);

    socket.on("room:playback", handleRoomPlayback);
    socket.on("room:queue", handleRoomQueue);

    function handleRoomPresence(payload) {
      if (disposed) return;
      const eventCode = normalizeRoomCode(payload?.roomCode);
      if (eventCode && eventCode !== roomCode) return;
      setPresence((previous) => {
        const incomingVersion = Number(payload?.version) || 0;
        const currentVersion = Number(previous?.version) || 0;
        if (incomingVersion && incomingVersion < currentVersion) return previous;
        return payload || previous;
      });
    }

    socket.on("room:presence", handleRoomPresence);

    socket.on("ROOM_CLOSED", handleRoomClosed);

    socket.connect();

    return () => {

      disposed = true;

      socket.off("connect", handleConnect);

      socket.off("disconnect", handleDisconnect);

      socket.off("connect_error", handleConnectError);

      socket.io.off("reconnect_attempt", handleReconnectAttempt);


      socket.off("room:state", handleRoomState);

      socket.off("room:playback", handleRoomPlayback);
      socket.off("room:queue", handleRoomQueue);
      socket.off("room:presence", handleRoomPresence);

      socket.off("ROOM_CLOSED", handleRoomClosed);

      window.clearInterval(clockSyncInterval);

      if (socket.connected) {

        socket.emit("leave-room", roomCode);

      }

      socket.disconnect();

      if (socketRef.current === socket) {

        socketRef.current = null;

      }

    };

  }, [
    pageStatus,
    roomCode,
    requestedSongId,
    requestedQueueAction,
    requestedQueueSongId,
    router,
    applyAuthoritativePlaybackSnapshot,
    applyAuthoritativeQueueSnapshot,
  ]);

  // ---------------------------------------------------------------------------

  // Polling fallback

  // ---------------------------------------------------------------------------

  useEffect(() => {

    if (

      pageStatus !== "ready" ||

      !roomCode ||

      (connectionState !== "offline" &&

        connectionState !== "reconnecting")

    ) {

      if (pollRef.current) {

        window.clearInterval(pollRef.current);

        pollRef.current = null;

      }

      return undefined;

    }

    const checkRoom = async () => {

      try {

        const response = await fetch(

          `/api/rooms/${encodeURIComponent(roomCode)}`,

          {

            method: "GET",

            cache: "no-store",

            credentials: "include",

            headers: {

              Accept: "application/json",

            },

          }

        );

        if (response.status === 410 || response.status === 404) {

          setRoom(null);

          setPageStatus("closed");

          return;

        }

        if (!response.ok) return;

        const data = await response.json();

        const roomData = data?.room || data;

        if (!roomData) return;

        if (roomData.isActive === false) {

          setRoom(null);

          setPageStatus("closed");

          return;

        }

        setRoom(roomData);

        setElapsed(computeElapsed(roomData.playback, clockOffsetRef.current));

      } catch {

        // Keep the existing room visible during temporary network failure.

      }

    };

    pollRef.current = window.setInterval(checkRoom, POLL_INTERVAL);

    return () => {

      if (pollRef.current) {

        window.clearInterval(pollRef.current);

        pollRef.current = null;

      }

    };

  }, [connectionState, pageStatus, roomCode]);

  // ---------------------------------------------------------------------------

  // Playback clock

  // ---------------------------------------------------------------------------

  // ---------------------------------------------------------------------------
  // Phase 4: authoritative clock + drift correction
  // ---------------------------------------------------------------------------

  useEffect(() => {

    if (!isPlaying) {

      if (tickRef.current) {

        window.clearInterval(tickRef.current);

        tickRef.current = null;

      }

      return undefined;

    }

    tickRef.current = window.setInterval(() => {

      const authoritative = computeElapsed(playback, clockOffsetRef.current);

      const durationLimit = duration > 0 ? duration : Number.MAX_SAFE_INTEGER;

      const target = Math.min(durationLimit, Math.max(0, authoritative));

      const audio = audioRef.current;
      if (audio && !audio.paused && Number.isFinite(audio.currentTime)) {
        const audioDrift = target - audio.currentTime;

        if (Math.abs(audioDrift) >= 0.75) {
          try {
            audio.currentTime = target;
          } catch { }
          audio.playbackRate = 1;
        } else {
          // Tiny drift is corrected gradually by slightly changing playback
          // speed. This avoids audible/jarring repeated seeks.
          audio.playbackRate = Math.max(0.95, Math.min(1.05, 1 + audioDrift * 0.04));
        }
      }

      setElapsed((current) => {

        const safeCurrent = Number.isFinite(current) ? current : 0;
        const drift = target - safeCurrent;

        // Large drift: hard correction. This is important after reconnects
        // or a temporarily suspended browser tab.
        if (Math.abs(drift) >= 0.75) {

          return target;

        }

        // Small drift: ease toward the authoritative position instead of
        // visibly jumping the progress indicator.
        return safeCurrent + drift * 0.35;

      });

    }, 250);

    return () => {

      if (tickRef.current) {

        window.clearInterval(tickRef.current);

        tickRef.current = null;

      }

    };

  }, [duration, isPlaying, playback]);

  // ---------------------------------------------------------------------------

  // Playback UI handlers

  //

  // Phase 4: playback is authoritative on the Syncly server, while the client
  // uses an estimated server clock offset to minimize timing drift.
  //
  // Phase 3: playback is authoritative on the Syncly server.

  // The existing UI/layout remains unchanged. Controls are sent through

  // room:control and the UI applies the resulting room:playback snapshot.

  // ---------------------------------------------------------------------------

  const emitControl = useCallback(
    (payload) => {
      const socket = socketRef.current;
      if (!socket || !socket.connected || !roomCode) {
        console.warn("SYNCly_PLAYBACK_CONTROL_UNAVAILABLE");
        return Promise.resolve(false);
      }

      if (controlBusyRef.current) return Promise.resolve(false);
      controlBusyRef.current = true;

      const expectedPlaybackVersion =
        payload?.expectedPlaybackVersion !== undefined
          ? Number(payload.expectedPlaybackVersion) || 0
          : Number(playback?.version) || 0;

      return new Promise((resolve) => {
        socket.emit(
          "room:control",
          { roomCode, ...payload, expectedPlaybackVersion },
          (ack) => {
            controlBusyRef.current = false;

            if (!ack?.success) {
              console.warn("SYNCly_PLAYBACK_CONTROL_REJECTED:", ack);
              applyConflictSnapshot(ack);
              resolve(false);
              return;
            }

            if (ack.playback) applyAuthoritativePlaybackSnapshot(ack.playback);
            setAudioError("");
            resolve(true);
          }
        );
      });
    },
    [applyAuthoritativePlaybackSnapshot, applyConflictSnapshot, playback?.version, roomCode]
  );

  const loadRoomStream = useCallback(async (songId) => {
    const id = String(songId || "").trim();
    if (!id) throw new Error("This song has no valid ID.");

    const cached = streamRef.current;
    if (cached.songId === id && cached.url) return cached.url;
    if (cached.songId === id && cached.promise) return cached.promise;

    const promise = (async () => {
      const response = await fetch(
        `/api/music/${encodeURIComponent(id)}/stream`,
        {
          method: "GET",
          cache: "no-store",
          credentials: "include",
          headers: { Accept: "application/json" },
        }
      );
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data?.success || !data?.streamUrl) {
        throw new Error(
          data?.message || data?.error || "Unable to prepare this song for playback."
        );
      }
      streamRef.current = { songId: id, url: data.streamUrl, promise: null };
      return data.streamUrl;
    })();

    streamRef.current = { songId: id, url: "", promise };
    try {
      return await promise;
    } catch (error) {
      if (streamRef.current.songId === id) {
        streamRef.current = { songId: "", url: "", promise: null };
      }
      throw error;
    }
  }, []);

  const playAudioSafely = useCallback(async (audio, requestId = null) => {
    if (!audio || !audio.isConnected) return false;

    const playRequestId = ++audioPlayRequestRef.current;

    try {
      await audio.play();
      if (!audio.isConnected) return false;
      if (playRequestId !== audioPlayRequestRef.current) return false;
      if (requestId !== null && requestId !== audioSyncRequestRef.current) return false;
      return true;
    } catch (error) {
      // Browser can abort a pending play() when pause()/load()/src changes.
      // That is an expected race, not a real media failure.
      if (error?.name === "AbortError") return false;
      throw error;
    }
  }, []);

  const syncAudioToPlayback = useCallback(async (nextPlayback, options = {}) => {
    const audio = audioRef.current;
    const nextSongId = String(nextPlayback?.songId || "").trim();
    if (!audio || !nextSongId) {
      if (audio) {
        audioPlayRequestRef.current += 1;
        audio.pause();
        audio.removeAttribute("src");
      }
      setAudioStatus("idle");
      return;
    }

    const requestId = ++audioSyncRequestRef.current;

    try {
      const url = await loadRoomStream(nextSongId);
      if (requestId !== audioSyncRequestRef.current) return;

      setAudioError("");
      setAudioStatus("loading");

      if (audio.src !== url) {
        audioPlayRequestRef.current += 1;
        audio.pause();
        audio.src = url;
        audio.load();
      }

      const target = Math.max(
        0,
        Math.min(
          Number(nextPlayback.duration) > 0 ? Number(nextPlayback.duration) : Number.MAX_SAFE_INTEGER,
          computeElapsed(nextPlayback, clockOffsetRef.current)
        )
      );

      if (Number.isFinite(target)) {
        try { audio.currentTime = target; } catch { }
      }

      if (nextPlayback.isPlaying) {
        try {
          const started = await playAudioSafely(audio, requestId);
          if (!started || requestId !== audioSyncRequestRef.current) return;
          setAudioStatus("playing");
          setAudioError("");
        } catch (playError) {
          if (requestId !== audioSyncRequestRef.current) return;
          setAudioStatus("blocked");
          setAudioError(
            playError?.name === "NotAllowedError"
              ? "Tap Play once to start synced audio on this device."
              : "This song could not be played right now."
          );
        }
      } else {
        audio.pause();
        setAudioStatus("ready");
      }
    } catch (error) {
      if (requestId !== audioSyncRequestRef.current) return;
      console.error("SYNCly_ROOM_AUDIO_LOAD_ERROR:", error);
      setAudioStatus("error");
      setAudioError(error?.message || "Unable to prepare this song for playback.");
    }
  }, [loadRoomStream, playAudioSafely]);

  useEffect(() => {
    void Promise.resolve().then(() => syncAudioToPlayback(playback));
    return () => {
      audioSyncRequestRef.current += 1;
    };
  }, [playback?.songId, syncAudioToPlayback]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !playback?.songId) return undefined;

    const target = computeElapsed(playback, clockOffsetRef.current);
    if (Number.isFinite(target) && Math.abs((audio.currentTime || 0) - target) > 0.75) {
      try { audio.currentTime = target; } catch { }
    }

    if (playback.isPlaying && audio.paused) {
      playAudioSafely(audio)
        .then((started) => {
          if (started) setAudioStatus("playing");
        })
        .catch(() => setAudioStatus("blocked"));
    }
    if (!playback.isPlaying) {
      audio.playbackRate = 1;
      if (!audio.paused) audio.pause();
    }

    return undefined;
  }, [playback?.isPlaying, playback?.position, playback?.updatedAt, playback?.version, clockOffsetMs, playAudioSafely]);

  const handleTogglePlay = useCallback(async () => {
    if (!song) return;
    const audio = audioRef.current;
    if (!audio) return;

    const expectedPlaybackVersion = Number(playback?.version) || 0;

    if (playback?.isPlaying) {
      audioPlayRequestRef.current += 1;
      audio.pause();
      setAudioStatus("ready");
      await emitControl({
        type: "pause",
        position: elapsed,
        expectedPlaybackVersion,
      });
      return;
    }

    try {
      const url = await loadRoomStream(song.id || playback?.songId);
      if (audio.src !== url) {
        audioPlayRequestRef.current += 1;
        audio.src = url;
        audio.load();
      }
      const target = computeElapsed(playback, clockOffsetRef.current);
      try { audio.currentTime = Math.max(0, target); } catch { }
      const started = await playAudioSafely(audio);
      if (!started) return;
      setAudioStatus("playing");
      setAudioError("");
      await emitControl({
        type: "play",
        position: target,
        expectedPlaybackVersion,
      });
    } catch (error) {
      console.error("SYNCly_ROOM_AUDIO_PLAY_ERROR:", error);
      setAudioStatus(error?.name === "NotAllowedError" ? "blocked" : "error");
      setAudioError(
        error?.name === "NotAllowedError"
          ? "Tap Play again to start synced audio."
          : error?.message || "Unable to play this song."
      );
    }
  }, [elapsed, emitControl, loadRoomStream, playback, song, playAudioSafely]);

  const handleSeek = useCallback(

    (position) => {

      if (!song) return;

      const safePosition = Math.max(

        0,

        Math.min(

          Number(position) || 0,

          duration || Number.MAX_SAFE_INTEGER

        )

      );

      const expectedPlaybackVersion = Number(playback?.version) || 0;

      const audio = audioRef.current;
      if (audio) {
        try { audio.currentTime = safePosition; } catch { }
      }

      emitControl({

        type: "seek",

        position: safePosition,
        expectedPlaybackVersion,

      });

    },

    [duration, emitControl, playback?.version, song]

  );

  const handleSeekBack = useCallback(() => {

    if (!song) return;

    handleSeek(Math.max(0, elapsed - 10));

  }, [elapsed, handleSeek, song]);

  const handleSeekForward = useCallback(() => {

    if (!song) return;

    const next = duration

      ? Math.min(duration, elapsed + 10)

      : elapsed + 10;

    handleSeek(next);

  }, [duration, elapsed, handleSeek, song]);

  const emitQueueAction = useCallback(
    (payload) => {
      const socket = socketRef.current;
      if (!socket || !socket.connected || !roomCode) {
        console.warn("SYNCly_QUEUE_ACTION_UNAVAILABLE");
        return Promise.resolve(false);
      }

      if (queueBusyRef.current) return Promise.resolve(false);
      queueBusyRef.current = true;

      const expectedQueueVersion = Number(room?.queue?.version) || 0;
      const expectedPlaybackVersion = Number(room?.playback?.version) || 0;
      const needsPlaybackVersion =
        payload?.action === "next" || payload?.action === "previous";

      return new Promise((resolve) => {
        socket.emit(
          "room:queue",
          {
            roomCode,
            ...payload,
            expectedQueueVersion,
            ...(needsPlaybackVersion ? { expectedPlaybackVersion } : {}),
          },
          (ack) => {
            queueBusyRef.current = false;

            if (!ack?.success) {
              console.warn("SYNCly_QUEUE_ACTION_REJECTED:", ack);
              applyConflictSnapshot(ack);
              resolve(false);
              return;
            }

            if (ack.queue) applyAuthoritativeQueueSnapshot(ack.queue);
            if (ack.playback) applyAuthoritativePlaybackSnapshot(ack.playback);
            setAudioError("");
            resolve(true);
          }
        );
      });
    },
    [applyAuthoritativePlaybackSnapshot, applyAuthoritativeQueueSnapshot, applyConflictSnapshot, room, roomCode]
  );

  const handleNext = useCallback(() => {
    if (!song || !queueItems.length) return;
    emitQueueAction({ action: "next" });
  }, [emitQueueAction, queueItems.length, song]);

  const handlePrev = useCallback(() => {
    if (!song) return;
    emitQueueAction({ action: "previous" });
  }, [emitQueueAction, song]);

  const handleAudioEnded = useCallback(() => {
    if (!playback?.songId) return;
    emitQueueAction({ action: "next", automatic: true });
  }, [emitQueueAction, playback?.songId]);

  const handleRemoveQueueItem = useCallback(
    (itemId) => {
      if (!itemId) return;
      emitQueueAction({ action: "remove", itemId });
    },
    [emitQueueAction]
  );

  const handleMoveQueueItem = useCallback(
    (itemId, toIndex) => {
      if (!itemId || !Number.isInteger(toIndex)) return;
      emitQueueAction({ action: "move", itemId, toIndex });
    },
    [emitQueueAction]
  );

  const handleClearQueue = useCallback(() => {
    if (!queueItems.length) return;
    emitQueueAction({ action: "clear" });
  }, [emitQueueAction, queueItems.length]);

  // Leave / close room

  // ---------------------------------------------------------------------------

  const handleConfirmLeave = useCallback(async () => {

    if (leaving || !roomCode) return;

    setLeaving(true);

    try {

      const response = await fetch(

        `/api/rooms/${encodeURIComponent(roomCode)}/leave`,

        {

          method: "DELETE",

          credentials: "include",

          headers: {

            Accept: "application/json",

          },

        }

      );

      if (response.ok || response.status === 410) {

        setLeaveOpen(false);

        router.replace("/dashboard");

        return;

      }

      let data = null;

      try {

        data = await response.json();

      } catch {

        // Ignore invalid JSON.

      }

      setErrorInfo({

        title: "Couldn't leave the room",

        message:

          data?.message ||

          data?.error ||

          "Please try again.",

      });

      setPageStatus("error");

    } catch (error) {

      console.error("SYNCly_LEAVE_ERROR:", error);

      setErrorInfo({

        title: "Couldn't leave the room",

        message: "Please check your connection and try again.",

      });

      setPageStatus("error");

    } finally {

      setLeaving(false);

      setLeaveOpen(false);

    }

  }, [leaving, roomCode, router]);

  // ---------------------------------------------------------------------------

  // Full-screen states

  // ---------------------------------------------------------------------------

  if (authStatus === "loading" || pageStatus === "loading") {

    return <LoadingScreen />;

  }

  if (pageStatus === "error") {

    return (

      <ErrorScreen

        title={errorInfo?.title || "Something went wrong"}

        message={

          errorInfo?.message || "We couldn't load this listening room."

        }

        onRetry={() => {
          if (!ROOM_CODE_PATTERN.test(roomCode)) return;
          setPageStatus("loading");
          setErrorInfo(null);
          loadRoom();
        }}

        onDashboard={goDashboard}

      />

    );

  }

  if (pageStatus === "closed") {

    return (

      <ClosedScreen

        onCreate={() => router.push("/room/create")}

        onJoin={() => router.push("/room/join")}

        onDashboard={goDashboard}

      />

    );

  }

  if (!room) {

    return <LoadingScreen />;

  }

  return (

    <div className="relative min-h-dvh overflow-x-hidden bg-[#08090A] text-white">

      {/* Background atmosphere */}

      <div

        aria-hidden

        className="pointer-events-none fixed inset-0"

        style={{

          background:

            "radial-gradient(circle at 50% -10%, rgba(166,255,0,0.055), transparent 34%), radial-gradient(circle at 90% 45%, rgba(255,255,255,0.025), transparent 30%)",

        }}

      />

      <div

        aria-hidden

        className="pointer-events-none fixed inset-0 opacity-[0.018]"

        style={{

          backgroundImage:

            "linear-gradient(rgba(255,255,255,.7) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.7) 1px, transparent 1px)",

          backgroundSize: "48px 48px",

        }}

      />

      <div className="relative z-10">

        <Header

          connectionState={connectionState}

          onBack={goDashboard}

          onMenu={() => setMenuOpen((value) => !value)}

        />

        <OptionsMenu

          open={menuOpen}

          onClose={() => setMenuOpen(false)}

          onShare={() => setShareOpen(true)}

          onLeave={() => setLeaveOpen(true)}

          isOwner={Boolean(isOwner)}

        />

        <main className="mx-auto w-full min-w-0 max-w-[1100px] overflow-x-clip px-3 pb-[calc(1.5rem+env(safe-area-inset-bottom))] sm:px-6 sm:pb-12 lg:px-0 lg:pb-16">

          <div className="grid w-full min-w-0 grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,620px)_330px] lg:gap-16 xl:grid-cols-[minmax(0,620px)_350px] xl:gap-20">

            {/* Main music area */}

            <section className="w-full min-w-0 max-w-full">

              <div className="mb-5 w-full min-w-0 pt-1 sm:mb-8 lg:hidden">

                <RoomInfo room={room} memberCount={memberCount} />

              </div>

              <AlbumArt

                song={song}

                isPlaying={isPlaying}

                reducedMotion={Boolean(reducedMotion)}

              />

              <div className="mx-auto w-full min-w-0 max-w-[360px] pt-5 sm:max-w-[420px] sm:pt-7">

                <AnimatePresence mode="wait">

                  <motion.div

                    key={song?.id || "empty-song"}

                    initial={{ opacity: 0, y: 5 }}

                    animate={{ opacity: 1, y: 0 }}

                    exit={{ opacity: 0, y: -5 }}

                    transition={{ duration: 0.22 }}

                  >

                    <p className="truncate text-center text-[19px] font-bold tracking-[-0.025em] text-white sm:text-[21px]">

                      {song?.title || "Choose a song"}

                    </p>

                    <p className="mt-1 truncate text-center text-[13px] text-zinc-500">

                      {song?.artist || "Pick something to start listening together"}

                    </p>

                  </motion.div>

                </AnimatePresence>

                <div className="mt-4 flex justify-center">

                  <button
                    type="button"
                    onClick={() => router.push(`/music?room=${encodeURIComponent(roomCode)}`)}
                    className={`inline-flex h-9 items-center gap-2 rounded-full border px-3.5 text-[9px] font-semibold uppercase tracking-[0.16em] transition ${song
                        ? "border-white/[0.07] bg-white/[0.025] text-white/35 hover:border-[#A6FF00]/20 hover:text-[#A6FF00]/75"
                        : "border-[#A6FF00]/15 bg-[#A6FF00]/[0.045] text-[#A6FF00]/75 hover:bg-[#A6FF00]/[0.08]"
                      }`}
                  >
                    <Music2 className="h-3.5 w-3.5" />
                    {song ? "Change song" : "Choose a song"}
                  </button>

                </div>

                <div className="mt-6 sm:mt-7">

                  <ProgressBar

                    elapsed={elapsed}

                    duration={duration}

                    onSeek={handleSeek}

                    disabled={!song}

                  />

                </div>

                <div className="mt-4 sm:mt-5">

                  <Transport

                    isPlaying={isPlaying}

                    onTogglePlay={handleTogglePlay}

                    onPrev={handlePrev}

                    onNext={handleNext}

                    onSeekBack={handleSeekBack}

                    onSeekForward={handleSeekForward}

                    disabled={!song}

                  />

                </div>

                {song && audioError ? (

                  <p className="mt-4 text-center text-[10px] leading-5 text-amber-300/60">

                    {audioError}

                  </p>

                ) : null}

                {!song && (

                  <p className="mt-5 text-center text-[10px] leading-5 text-zinc-700">

                    Music controls become active when a song is selected.

                  </p>

                )}

              </div>

            </section>

            {/* Room side */}

            <aside className="mt-8 w-full min-w-0 max-w-full lg:mt-12 lg:border-l lg:border-white/[0.06] lg:pl-10 xl:pl-12">

              <div className="hidden lg:block">

                <RoomInfo room={room} memberCount={memberCount} />

              </div>

              <div className="mt-5 w-full min-w-0 rounded-2xl border border-white/[0.07] bg-white/[0.025] p-3.5 sm:p-4 lg:mt-8">

                <ListenersBar
                  members={liveMembers}
                  ownerId={ownerId}
                  currentUserId={currentUserId}
                  onlineCount={memberCount}
                  onOpenMembers={() => setMembersOpen(true)}
                  onInvite={() => setShareOpen(true)}
                />

              </div>

              <QueuePanel
                items={queueItems}
                open={queueOpen}
                onToggle={() => setQueueOpen((value) => !value)}
                onRemove={handleRemoveQueueItem}
                onMove={handleMoveQueueItem}
                onClear={handleClearQueue}
                currentSongId={playback?.songId}
              />

              <button

                type="button"

                onClick={() => setShareOpen(true)}

                className="mt-3 flex min-h-12 w-full min-w-0 items-center justify-center gap-2 rounded-2xl text-[13px] font-bold text-black shadow-[0_12px_35px_-18px_rgba(166,255,0,0.85)] transition hover:brightness-105 active:scale-[0.985]"

                style={{ backgroundColor: ACCENT }}

              >

                <UserPlus size={17} strokeWidth={2.3} />

                Invite people

              </button>

              <div className="mt-4 flex min-w-0 items-center justify-center gap-2 text-center text-[10px] text-zinc-700 lg:justify-start lg:text-left">

                <Radio size={12} />

                <span>

                  {connectionState === "live"

                    ? "Realtime connection active"

                    : "Trying to reconnect"}

                </span>

              </div>

              {room.capacity && (

                <div className="mt-5 rounded-2xl border border-white/[0.06] bg-white/[0.02] p-4">

                  <div className="flex items-center justify-between text-[10px]">

                    <span className="uppercase tracking-[0.16em] text-zinc-700">

                      Capacity

                    </span>

                    <span className="font-mono text-zinc-500">

                      {memberCount}/{room.capacity}

                    </span>

                  </div>

                  <div className="mt-3 h-1 overflow-hidden rounded-full bg-white/[0.07]">

                    <motion.div

                      initial={{ width: 0 }}

                      animate={{

                        width: `${Math.min(

                          100,

                          (memberCount / Number(room.capacity)) * 100

                        )}%`,

                      }}

                      transition={{ duration: 0.7 }}

                      className="h-full rounded-full"

                      style={{ backgroundColor: ACCENT }}

                    />

                  </div>

                </div>

              )}

            </aside>

          </div>

        </main>

        <RoomMembersSheet
          open={membersOpen}
          onClose={() => setMembersOpen(false)}
          presence={presence}
          room={room}
          currentUserId={currentUserId}
          playback={playback}
          onInvite={() => {
            setMembersOpen(false);
            setShareOpen(true);
          }}
        />

        <audio
          ref={audioRef}
          preload="metadata"
          className="hidden"
          onTimeUpdate={(event) => {
            const value = Number(event.currentTarget.currentTime);
            if (Number.isFinite(value)) setElapsed(value);
          }}
          onPlay={() => setAudioStatus("playing")}
          onPause={() => {
            if (!playback?.isPlaying) setAudioStatus("ready");
          }}
          onEnded={handleAudioEnded}
          onError={() => {
            setAudioStatus("error");
            setAudioError("This song could not be played right now.");
          }}
        />

      </div>

      <ShareSheet

        open={shareOpen}

        onClose={() => setShareOpen(false)}

        room={room}

      />

      <LeaveModal

        open={leaveOpen}

        onClose={() => !leaving && setLeaveOpen(false)}

        onConfirm={handleConfirmLeave}

        isOwner={Boolean(isOwner)}

        busy={leaving}

      />

    </div>

  );

}