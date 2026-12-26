"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import DashboardMobileNav from "./DashboardMobileNav";
import {
  ArrowRight,
  Check,
  Clock3,
  Globe2,
  KeyRound,
  LockKeyhole,
  MoreHorizontal,
  Music2,
  Play,
  Plus,
  Radio,
  RefreshCw,
  Search,
  Users,
  Waves,
  X,
} from "lucide-react";

const ease = [0.22, 1, 0.36, 1];

const fadeUp = {
  hidden: { opacity: 0, y: 18, filter: "blur(7px)" },
  visible: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.6, ease },
  },
};

const stagger = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.06 },
  },
};

function normalizeRoom(room) {
  if (!room || typeof room !== "object") return null;

  const members = Array.isArray(room.members) ? room.members : [];
  const owner =
    room.owner && typeof room.owner === "object" ? room.owner : null;

  const roomCode = String(
    room.roomCode || room.code || room.id || ""
  )
    .trim()
    .toUpperCase();

  return {
    ...room,
    roomCode,
    name: room.name || "Untitled room",
    capacity: Number(room.capacity) > 0 ? Number(room.capacity) : null,
    members,
    owner,
    playback:
      room.playback && typeof room.playback === "object"
        ? room.playback
        : {},
    isPrivate: room.isPrivate !== false,
    isActive: room.isActive !== false,
  };
}

function extractRooms(data) {
  const candidates = [
    data?.rooms,
    data?.activeRooms,
    data?.data?.rooms,
    data?.data?.activeRooms,
    data?.dashboard?.rooms,
    data?.dashboard?.activeRooms,
    data?.result?.rooms,
    data?.result?.activeRooms,
  ];

  for (const candidate of candidates) {
    if (Array.isArray(candidate)) {
      return candidate.map(normalizeRoom).filter(Boolean);
    }
  }

  return [];
}

function getMemberUser(member) {
  if (!member) return null;

  return member.user && typeof member.user === "object"
    ? member.user
    : member;
}

function getMemberName(member) {
  const user = getMemberUser(member);
  return user?.name || member?.name || "Listener";
}

function getMemberImage(member) {
  const user = getMemberUser(member);
  return user?.image || member?.image || null;
}

function getInitial(name) {
  return String(name || "?").trim().charAt(0).toUpperCase() || "?";
}

function formatDuration(seconds) {
  const value = Number(seconds);

  if (!Number.isFinite(value) || value < 0) return "0:00";

  const mins = Math.floor(value / 60);
  const secs = Math.floor(value % 60);

  return `${mins}:${String(secs).padStart(2, "0")}`;
}

function getPlaybackPosition(playback) {
  const position = Number(playback?.position);

  if (!Number.isFinite(position) || position < 0) return 0;

  return position;
}

function getPlaybackProgress(playback) {
  const position = getPlaybackPosition(playback);
  const duration = Number(playback?.duration);

  if (!Number.isFinite(duration) || duration <= 0) return 0;

  return Math.min(100, Math.max(0, (position / duration) * 100));
}

function Avatar({ member, index = 0 }) {
  const name = getMemberName(member);
  const image = getMemberImage(member);

  return (
    <div
      title={name}
      className={[
        "relative flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full",
        "border-2 border-[#080a08] bg-[#151915]",
        index > 0 ? "-ml-2" : "",
      ].join(" ")}
    >
      {image ? (
        <img
          src={image}
          alt=""
          className="h-full w-full object-cover"
          loading="lazy"
        />
      ) : (
        <span className="text-[10px] font-bold text-[#a6ff00]/80">
          {getInitial(name)}
        </span>
      )}

      <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-[#080a08] bg-[#a6ff00]" />
    </div>
  );
}

function RoomCover({ room, compact = false }) {
  const isLive = room.playback?.isPlaying === true;
  const title = room.playback?.title || "Waiting for music";
  const artist = room.playback?.artist || "No track selected";

  return (
    <div
      className={[
        "relative shrink-0 overflow-hidden rounded-[20px] border border-white/[0.08]",
        "bg-[radial-gradient(circle_at_30%_20%,rgba(166,255,0,.18),transparent_32%),linear-gradient(145deg,#171c17,#0b0d0b_65%)]",
        compact ? "h-[76px] w-[76px] rounded-2xl" : "h-[96px] w-[96px] sm:h-[112px] sm:w-[112px]",
      ].join(" ")}
    >
      <div className="absolute inset-0 opacity-30 [background-image:linear-gradient(rgba(255,255,255,.08)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.08)_1px,transparent_1px)] [background-size:18px_18px]" />

      <div className="absolute inset-0 flex items-center justify-center">
        <motion.div
          animate={
            isLive
              ? { rotate: 360 }
              : { rotate: 0 }
          }
          transition={
            isLive
              ? { duration: 16, repeat: Infinity, ease: "linear" }
              : { duration: 0.3 }
          }
          className={[
            "flex items-center justify-center rounded-full border border-[#a6ff00]/25",
            "bg-[#0a0d0a]/80 shadow-[0_0_45px_rgba(166,255,0,.09)]",
            compact ? "h-11 w-11" : "h-14 w-14 sm:h-16 sm:w-16",
          ].join(" ")}
        >
          <span className="text-[8px] font-black tracking-[0.2em] text-[#a6ff00]/80">
            SYNC
          </span>
        </motion.div>
      </div>

      <div className="absolute bottom-2 left-2 right-2 flex items-center gap-1.5">
        <span
          className={[
            "h-1.5 w-1.5 rounded-full",
            isLive ? "bg-[#a6ff00] shadow-[0_0_8px_rgba(166,255,0,.7)]" : "bg-white/20",
          ].join(" ")}
        />
        <span className="min-w-0 truncate text-[7px] font-semibold uppercase tracking-[0.16em] text-white/45">
          {isLive ? "Live" : "Idle"}
        </span>
      </div>

      <span className="sr-only">
        {title} — {artist}
      </span>
    </div>
  );
}

function RoomCard({ room, index, onEnter, onCopy }) {
  const members = Array.isArray(room.members) ? room.members : [];
  const count = members.length;
  const isLive = room.playback?.isPlaying === true;
  const songTitle = room.playback?.title || "";
  const songArtist = room.playback?.artist || "";
  const progress = getPlaybackProgress(room.playback);
  const position = getPlaybackPosition(room.playback);
  const duration = Number(room.playback?.duration);
  const hasTrack = Boolean(room.playback?.songId || songTitle);

  return (
    <motion.article
      variants={fadeUp}
      whileHover={{ y: -3 }}
      transition={{ duration: 0.25, ease }}
      className="group relative overflow-hidden rounded-[26px] border border-white/[0.07] bg-[#0b0e0b]/85 p-3 shadow-[0_20px_80px_rgba(0,0,0,.18)] backdrop-blur-xl sm:p-4"
    >
      <div className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-[#a6ff00]/[0.045] blur-[90px] transition-opacity duration-500 group-hover:opacity-100" />

      <div className="relative">
        <div className="flex items-start gap-3">
          <RoomCover room={room} />

          <div className="min-w-0 flex-1 pt-1">
            <div className="flex items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2">
                <span
                  className={[
                    "h-1.5 w-1.5 shrink-0 rounded-full",
                    isLive
                      ? "bg-[#a6ff00] shadow-[0_0_8px_rgba(166,255,0,.55)]"
                      : "bg-white/15",
                  ].join(" ")}
                />
                <h2 className="truncate text-[15px] font-semibold tracking-[-0.025em] text-white/90 sm:text-base">
                  {room.name}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => onCopy(room.roomCode)}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/[0.07] bg-white/[0.025] text-white/25 transition hover:border-[#a6ff00]/20 hover:text-[#a6ff00]"
                aria-label={`Copy room code ${room.roomCode}`}
                title="Copy room code"
              >
                {room.roomCode ? (
                  <KeyRound size={13} />
                ) : (
                  <MoreHorizontal size={13} />
                )}
              </button>
            </div>

            <div className="mt-1.5 flex items-center gap-2">
              <span className="font-mono text-[8px] tracking-[0.18em] text-white/25">
                {room.roomCode || "--------"}
              </span>

              <span className="h-0.5 w-0.5 rounded-full bg-white/10" />

              <span className="flex items-center gap-1 text-[8px] uppercase tracking-[0.12em] text-white/25">
                {room.isPrivate ? (
                  <LockKeyhole size={9} />
                ) : (
                  <Globe2 size={9} />
                )}
                {room.isPrivate ? "Private" : "Public"}
              </span>
            </div>

            <div className="mt-4 flex items-center gap-2">
              <div className="flex min-w-0 -space-x-2">
                {members.slice(0, 3).map((member, memberIndex) => (
                  <Avatar
                    key={`${room.roomCode}-${memberIndex}`}
                    member={member}
                    index={memberIndex}
                  />
                ))}

                {count === 0 && (
                  <div className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#080a08] bg-white/[0.045]">
                    <Users size={12} className="text-white/20" />
                  </div>
                )}

                {count > 3 && (
                  <div className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#080a08] bg-[#171b17] text-[8px] font-bold text-white/35">
                    +{count - 3}
                  </div>
                )}
              </div>

              <span className="truncate text-[9px] text-white/30">
                {count} {count === 1 ? "listener" : "listeners"}
              </span>
            </div>
          </div>
        </div>

        <div className="mt-3 rounded-2xl border border-white/[0.055] bg-white/[0.018] p-3">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/[0.04]">
              {isLive ? (
                <Radio size={13} className="text-[#a6ff00]" />
              ) : (
                <Music2 size={13} className="text-white/25" />
              )}
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-[10px] font-medium text-white/60">
                {hasTrack ? songTitle || "Untitled track" : "Waiting for music"}
              </p>
              <p className="mt-0.5 truncate text-[8px] text-white/20">
                {hasTrack ? songArtist || "Unknown artist" : "Choose a song to start listening"}
              </p>
            </div>

            {isLive && (
              <span className="shrink-0 rounded-full border border-[#a6ff00]/15 bg-[#a6ff00]/[0.06] px-2 py-1 text-[7px] font-bold uppercase tracking-[0.15em] text-[#a6ff00]/70">
                Live
              </span>
            )}
          </div>

          {hasTrack && (
            <>
              <div className="mt-3 h-1 overflow-hidden rounded-full bg-white/[0.06]">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.7, ease }}
                  className="h-full rounded-full bg-[#a6ff00]/70"
                />
              </div>

              <div className="mt-1.5 flex justify-between font-mono text-[7px] text-white/15">
                <span>{formatDuration(position)}</span>
                <span>
                  {Number.isFinite(duration) && duration > 0
                    ? formatDuration(duration)
                    : "--:--"}
                </span>
              </div>
            </>
          )}
        </div>

        <div className="mt-3 flex items-center gap-2">
          <Link
            href={`/room/${encodeURIComponent(room.roomCode)}`}
            className="group/enter flex h-11 min-w-0 flex-1 items-center justify-center gap-2 rounded-xl bg-[#a6ff00] px-4 text-[9px] font-bold uppercase tracking-[0.17em] text-black transition hover:bg-[#b8ff38] active:scale-[0.985]"
          >
            {isLive ? <Play size={13} fill="currentColor" /> : <Radio size={13} />}
            {isLive ? "Continue listening" : "Open room"}
            <ArrowRight
              size={13}
              className="transition-transform group-hover/enter:translate-x-1"
            />
          </Link>

          <div className="hidden h-11 items-center gap-1.5 rounded-xl border border-white/[0.07] px-3 sm:flex">
            <Users size={12} className="text-white/20" />
            <span className="text-[8px] font-mono text-white/25">
              {room.capacity ? `${count}/${room.capacity}` : count}
            </span>
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between px-1">
          <span className="flex items-center gap-1.5 text-[7px] uppercase tracking-[0.17em] text-white/15">
            <Clock3 size={10} />
            {isLive ? "Listening now" : "Room ready"}
          </span>

          <span className="text-[7px] uppercase tracking-[0.16em] text-white/10">
            #{String(index + 1).padStart(2, "0")}
          </span>
        </div>
      </div>
    </motion.article>
  );
}

function EmptyRooms() {
  return (
    <motion.section
      variants={fadeUp}
      className="relative overflow-hidden rounded-[28px] border border-white/[0.07] bg-[#0b0e0b]/80 px-5 py-10 sm:px-10 sm:py-14"
    >
      <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-[#a6ff00]/[0.05] blur-[90px]" />

      <div className="relative">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#a6ff00]/15 bg-[#a6ff00]/[0.05]">
          <Waves size={20} className="text-[#a6ff00]/75" />
        </div>

        <p className="mt-6 text-[8px] font-semibold uppercase tracking-[0.28em] text-[#a6ff00]/55">
          Your listening space
        </p>

        <h2 className="mt-3 max-w-lg text-[2.15rem] font-light leading-[0.95] tracking-[-0.06em] text-white sm:text-4xl">
          Nothing here
          <span className="text-white/20"> yet.</span>
        </h2>

        <p className="mt-4 max-w-md text-[11px] leading-6 text-white/30">
          Create your first room and invite people into the same song,
          same moment, from anywhere.
        </p>

        <div className="mt-7 flex flex-col gap-2.5 sm:flex-row">
          <Link
            href="/room/create"
            className="group flex h-12 items-center justify-center gap-2 rounded-xl bg-[#a6ff00] px-5 text-[9px] font-bold uppercase tracking-[0.17em] text-black"
          >
            <Plus size={14} />
            Create a room
            <ArrowRight
              size={13}
              className="transition-transform group-hover:translate-x-1"
            />
          </Link>

          <Link
            href="/room/join"
            className="flex h-12 items-center justify-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.025] px-5 text-[9px] font-semibold uppercase tracking-[0.17em] text-white/45 hover:border-[#a6ff00]/20 hover:text-[#a6ff00]"
          >
            <KeyRound size={13} />
            Join with code
          </Link>
        </div>
      </div>
    </motion.section>
  );
}

function LoadingGrid() {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {[1, 2, 3].map((item) => (
        <div
          key={item}
          className="rounded-[26px] border border-white/[0.06] bg-[#0b0e0b]/70 p-3 sm:p-4"
        >
          <div className="flex gap-3">
            <div className="h-24 w-24 animate-pulse rounded-[20px] bg-white/[0.045]" />
            <div className="min-w-0 flex-1 pt-2">
              <div className="h-3 w-3/4 animate-pulse rounded bg-white/[0.05]" />
              <div className="mt-3 h-2 w-1/2 animate-pulse rounded bg-white/[0.035]" />
              <div className="mt-6 h-8 w-2/3 animate-pulse rounded bg-white/[0.035]" />
            </div>
          </div>
          <div className="mt-3 h-20 animate-pulse rounded-2xl bg-white/[0.025]" />
          <div className="mt-3 h-11 animate-pulse rounded-xl bg-white/[0.035]" />
        </div>
      ))}
    </div>
  );
}

export default function RoomsPageClient({ user }) {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [copied, setCopied] = useState("");

  const loadRooms = useCallback(async () => {
    try {
      const response = await fetch("/api/dashboard", {
        method: "GET",
        cache: "no-store",
        headers: { Accept: "application/json" },
        credentials: "include",
      });

      let data = null;

      try {
        data = await response.json();
      } catch {
        data = null;
      }

      if (response.status === 401) {
        window.location.replace("/login");
        return;
      }

      if (!response.ok) {
        throw new Error(
          data?.message || data?.error || "Unable to load your rooms."
        );
      }

      setError("");
      setRooms(extractRooms(data));
    } catch (err) {
      console.error("ROOMS_PAGE_LOAD_ERROR:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to load your rooms."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  function refreshRooms() {
    setRefreshing(true);
    setError("");
    loadRooms();
  }

  useEffect(() => {
    void Promise.resolve().then(loadRooms);
  }, [loadRooms]);

  async function copyCode(code) {
    if (!code) return;

    try {
      await navigator.clipboard.writeText(code);
      setCopied(code);
      window.setTimeout(() => setCopied(""), 1600);
    } catch (err) {
      console.error("COPY_ROOM_CODE_ERROR:", err);
      setError("Unable to copy the room code.");
    }
  }

  const filteredRooms = useMemo(() => {
    const q = query.trim().toLowerCase();

    return rooms.filter((room) => {
      const matches =
        !q ||
        room.name.toLowerCase().includes(q) ||
        room.roomCode.toLowerCase().includes(q) ||
        String(room.playback?.title || "")
          .toLowerCase()
          .includes(q) ||
        String(room.playback?.artist || "")
          .toLowerCase()
          .includes(q);

      if (!matches) return false;

      if (filter === "live") {
        return room.playback?.isPlaying === true;
      }

      if (filter === "private") {
        return room.isPrivate;
      }

      if (filter === "public") {
        return !room.isPrivate;
      }

      return true;
    });
  }, [rooms, query, filter]);

  const liveCount = useMemo(
    () =>
      rooms.filter((room) => room.playback?.isPlaying === true).length,
    [rooms]
  );

  const totalListeners = useMemo(
    () =>
      rooms.reduce(
        (total, room) =>
          total +
          (Array.isArray(room.members) ? room.members.length : 0),
        0
      ),
    [rooms]
  );

  const activeRoom = useMemo(
    () =>
      rooms.find((room) => room.playback?.isPlaying === true) ||
      rooms[0] ||
      null,
    [rooms]
  );

  return (
    <main className="relative min-h-[100svh] overflow-x-clip bg-[#050705] pb-24 text-white selection:bg-[#a6ff00] selection:text-black sm:pb-10">
      <div className="pointer-events-none fixed inset-0 -z-0 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_-10%,rgba(166,255,0,.055),transparent_35%),linear-gradient(180deg,#070907_0%,#050705_55%,#040504_100%)]" />

        <div className="absolute inset-0 opacity-[0.025] [background-image:linear-gradient(rgba(255,255,255,.16)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.16)_1px,transparent_1px)] [background-size:54px_54px] [mask-image:linear-gradient(to_bottom,black,transparent_72%)]" />

        <motion.div
          animate={{
            x: [0, 30, 0],
            y: [0, -20, 0],
            opacity: [0.18, 0.32, 0.18],
          }}
          transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -left-44 top-10 h-[420px] w-[420px] rounded-full bg-[#a6ff00]/[0.035] blur-[120px]"
        />

        <motion.div
          animate={{
            x: [0, -25, 0],
            y: [0, 28, 0],
            opacity: [0.1, 0.22, 0.1],
          }}
          transition={{ duration: 17, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -right-48 top-[45%] h-[500px] w-[500px] rounded-full bg-[#a6ff00]/[0.025] blur-[140px]"
        />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-[1440px] px-4 pt-4 sm:px-7 sm:pt-7 lg:px-10">
        <motion.div
          variants={stagger}
          initial="hidden"
          animate="visible"
        >
          <motion.header
            variants={fadeUp}
            className="flex min-h-[52px] items-center justify-between border-b border-white/[0.06] pb-4"
          >
            <Link
              href="/dashboard"
              aria-label="Syncly dashboard"
              className="group flex min-w-0 items-center gap-[10px] text-[#f1f2ef]"
            >
              <span
                aria-hidden="true"
                className="flex h-[20px] w-[18px] shrink-0 items-end gap-[3px]"
              >
                <span className="block h-[12px] w-[5px] rounded-full bg-[#A6FF00] shadow-[0_0_10px_rgba(201,255,56,.3)]" />
                <span className="block h-[19px] w-[5px] rounded-full bg-[#A6FF00] shadow-[0_0_10px_rgba(201,255,56,.3)]" />
              </span>
              <span className="text-[17px] font-bold leading-none tracking-[-0.04em] text-[#f1f2ef]">
                syncly
              </span>
            </Link>

            <div className="flex min-w-0 items-center gap-2">
              <span className="hidden max-w-[150px] truncate text-[8px] text-white/20 sm:block">
                {user?.name || user?.email || "Syncly User"}
              </span>

              <span className="flex items-center gap-1.5 rounded-full border border-[#a6ff00]/10 bg-[#a6ff00]/[0.035] px-2.5 py-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-[#a6ff00] shadow-[0_0_8px_rgba(166,255,0,.65)]" />
                <span className="text-[7px] font-semibold uppercase tracking-[0.16em] text-[#a6ff00]/65">
                  Connected
                </span>
              </span>
            </div>
          </motion.header>
          <motion.section
            variants={fadeUp}
            className="relative overflow-hidden py-8 sm:py-12 lg:py-16"
          >
            <div className="absolute right-0 top-0 hidden h-full w-[45%] lg:block">
              <div className="absolute right-10 top-4 h-56 w-56 rounded-full border border-[#a6ff00]/[0.05]" />
              <div className="absolute right-20 top-14 h-36 w-36 rounded-full border border-[#a6ff00]/[0.07]" />
              <div className="absolute right-[74px] top-[78px] h-3 w-3 rounded-full bg-[#a6ff00]/70 shadow-[0_0_25px_rgba(166,255,0,.6)]" />
            </div>

            <div className="relative max-w-4xl">
              <div className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-[#a6ff00]" />
                <p className="text-[8px] font-bold uppercase tracking-[0.3em] text-[#a6ff00]/55">
                  Your listening network
                </p>
              </div>

              <h1 className="mt-4 max-w-3xl text-[3.3rem] font-light leading-[0.88] tracking-[-0.075em] sm:text-[5rem] lg:text-[6.4rem]">
                Rooms
                <span className="text-white/15">.</span>
              </h1>

              <p className="mt-5 max-w-xl text-[11px] leading-6 text-white/30 sm:text-xs">
                Every room is a shared listening space. Open one, continue
                where you left off, or bring someone into the same moment.
              </p>

              <div className="mt-7 flex w-full gap-2 sm:w-auto">
                <Link
                  href="/room/join"
                  className="flex h-12 flex-1 items-center justify-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.025] px-5 text-[9px] font-semibold uppercase tracking-[0.17em] text-white/45 transition hover:border-[#a6ff00]/20 hover:text-[#a6ff00] sm:flex-none"
                >
                  <KeyRound size={14} />
                  Join
                </Link>

                <Link
                  href="/room/create"
                  className="group flex h-12 flex-[1.25] items-center justify-center gap-2 rounded-xl bg-[#a6ff00] px-5 text-[9px] font-bold uppercase tracking-[0.17em] text-black transition hover:bg-[#b8ff38] active:scale-[0.985] sm:flex-none"
                >
                  <Plus size={15} />
                  Create room
                  <ArrowRight
                    size={14}
                    className="transition-transform group-hover:translate-x-1"
                  />
                </Link>
              </div>
            </div>
          </motion.section>
          <motion.section
            variants={fadeUp}
            className="grid grid-cols-3 overflow-hidden rounded-2xl border border-white/[0.06] bg-white/[0.018]"
          >
            <div className="px-3 py-4 sm:px-5 sm:py-5">
              <p className="text-[7px] font-semibold uppercase tracking-[0.24em] text-white/15">
                Rooms
              </p>
              <p className="mt-1.5 text-xl font-medium tracking-[-0.045em] text-white/80 sm:text-2xl">
                {rooms.length}
              </p>
            </div>

            <div className="border-x border-white/[0.06] px-3 py-4 sm:px-5 sm:py-5">
              <p className="text-[7px] font-semibold uppercase tracking-[0.24em] text-white/15">
                Live
              </p>
              <div className="mt-1.5 flex items-center gap-2">
                <span
                  className={[
                    "h-1.5 w-1.5 rounded-full",
                    liveCount
                      ? "bg-[#a6ff00] shadow-[0_0_8px_rgba(166,255,0,.6)]"
                      : "bg-white/15",
                  ].join(" ")}
                />
                <p className="text-xl font-medium tracking-[-0.045em] text-white/80 sm:text-2xl">
                  {liveCount}
                </p>
              </div>
            </div>

            <div className="px-3 py-4 sm:px-5 sm:py-5">
              <p className="text-[7px] font-semibold uppercase tracking-[0.24em] text-white/15">
                Listeners
              </p>
              <p className="mt-1.5 text-xl font-medium tracking-[-0.045em] text-white/80 sm:text-2xl">
                {totalListeners}
              </p>
            </div>
          </motion.section>
          <AnimatePresence>
            {!loading && activeRoom && (
              <motion.section
                variants={fadeUp}
                initial="hidden"
                animate="visible"
                exit={{ opacity: 0, y: -10 }}
                className="mt-4 overflow-hidden rounded-[24px] border border-[#a6ff00]/10 bg-[#0a0d0a]/80 p-4 sm:p-5"
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                  <RoomCover room={activeRoom} compact />

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#a6ff00] shadow-[0_0_8px_rgba(166,255,0,.65)]" />
                      <span className="text-[7px] font-bold uppercase tracking-[0.25em] text-[#a6ff00]/65">
                        Currently live
                      </span>
                    </div>

                    <h2 className="mt-2 truncate text-[16px] font-medium tracking-[-0.03em] text-white/85">
                      {activeRoom.name}
                    </h2>

                    <p className="mt-1 truncate text-[9px] text-white/25">
                      {activeRoom.playback?.title || "Live room"}{" "}
                      {activeRoom.playback?.artist
                        ? `· ${activeRoom.playback.artist}`
                        : ""}
                    </p>
                  </div>

                  <Link
                    href={`/room/${encodeURIComponent(activeRoom.roomCode)}`}
                    className="flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl border border-[#a6ff00]/15 bg-[#a6ff00]/[0.055] px-4 text-[8px] font-bold uppercase tracking-[0.17em] text-[#a6ff00]/75 transition hover:bg-[#a6ff00]/10"
                  >
                    <Play size={12} fill="currentColor" />
                    Resume
                  </Link>
                </div>
              </motion.section>
            )}
          </AnimatePresence>
          <motion.section
            variants={fadeUp}
            className="mt-7 flex flex-col gap-3 sm:mt-9 lg:flex-row lg:items-center lg:justify-between"
          >
            <div className="flex min-w-0 gap-2 overflow-x-auto pb-1">
              {[
                ["all", "All rooms"],
                ["live", "Live now"],
                ["private", "Private"],
                ["public", "Public"],
              ].map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setFilter(value)}
                  className={[
                    "shrink-0 rounded-full border px-4 py-2.5 text-[8px] font-bold uppercase tracking-[0.16em] transition",
                    filter === value
                      ? "border-[#a6ff00]/20 bg-[#a6ff00]/[0.07] text-[#a6ff00]/85"
                      : "border-white/[0.07] bg-white/[0.018] text-white/25 hover:text-white/50",
                  ].join(" ")}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="flex w-full gap-2 lg:max-w-[330px]">
              <div className="relative min-w-0 flex-1">
                <Search
                  size={14}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-white/20"
                />

                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search room, code or song"
                  className="h-11 w-full rounded-xl border border-white/[0.07] bg-white/[0.018] pl-10 pr-9 text-[10px] text-white outline-none placeholder:text-white/18 focus:border-[#a6ff00]/20 focus:bg-white/[0.025]"
                />

                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    className="absolute right-1.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center text-white/20"
                    aria-label="Clear search"
                  >
                    <X size={13} />
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={refreshRooms}
                disabled={refreshing}
                aria-label="Refresh rooms"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/[0.07] bg-white/[0.018] text-white/25 transition hover:border-[#a6ff00]/20 hover:text-[#a6ff00] disabled:opacity-50"
              >
                <RefreshCw
                  size={14}
                  className={refreshing ? "animate-spin" : ""}
                />
              </button>
            </div>
          </motion.section>
          <AnimatePresence>
            {error && !loading && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="mt-4 flex items-center justify-between gap-4 rounded-xl border border-red-400/15 bg-red-400/[0.035] px-4 py-3"
              >
                <p className="min-w-0 text-[10px] text-red-300/75">
                  {error}
                </p>

                <button
                  type="button"
                  onClick={refreshRooms}
                  className="shrink-0 text-[8px] font-bold uppercase tracking-[0.16em] text-red-300/70"
                >
                  Retry
                </button>
              </motion.div>
            )}
          </AnimatePresence>
          <motion.section
            variants={fadeUp}
            className="mt-7 pb-8 sm:mt-9 sm:pb-10"
          >
            <div className="mb-4 flex items-end justify-between gap-4">
              <div>
                <p className="text-[8px] font-bold uppercase tracking-[0.27em] text-white/15">
                  Your collection
                </p>

                <h2 className="mt-1.5 text-base font-medium tracking-[-0.025em] text-white/65 sm:text-lg">
                  {loading
                    ? "Loading your rooms"
                    : filteredRooms.length
                      ? `${filteredRooms.length} ${
                          filteredRooms.length === 1
                            ? "listening space"
                            : "listening spaces"
                        }`
                      : "No matching rooms"}
                </h2>
              </div>

              {!loading && rooms.length > 0 && (
                <span className="hidden text-[8px] font-semibold uppercase tracking-[0.2em] text-white/15 sm:block">
                  {filter === "all" && !query
                    ? "Your latest spaces"
                    : "Filtered view"}
                </span>
              )}
            </div>

            {loading ? (
              <LoadingGrid />
            ) : filteredRooms.length > 0 ? (
              <motion.div
                variants={stagger}
                initial="hidden"
                animate="visible"
                className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3"
              >
                {filteredRooms.map((room, index) => (
                  <RoomCard
                    key={room.roomCode || room._id || index}
                    room={room}
                    index={index}
                    onCopy={copyCode}
                  />
                ))}
              </motion.div>
            ) : rooms.length > 0 ? (
              <div className="rounded-[26px] border border-white/[0.06] bg-white/[0.012] px-5 py-16 text-center">
                <Search size={18} className="mx-auto text-white/15" />

                <h3 className="mt-4 text-sm font-medium text-white/55">
                  Nothing matches
                </h3>

                <p className="mt-2 text-[10px] text-white/20">
                  Search by room name, room code, song title or artist.
                </p>

                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    setFilter("all");
                  }}
                  className="mt-5 text-[8px] font-bold uppercase tracking-[0.2em] text-[#a6ff00]/65"
                >
                  Clear filters
                </button>
              </div>
            ) : (
              <EmptyRooms />
            )}
          </motion.section>

          <motion.footer
            variants={fadeUp}
            className="flex items-center justify-between border-t border-white/[0.05] py-5"
          >
            <div className="flex items-center gap-2">
              <Radio size={11} className="text-[#a6ff00]/45" />
              <span className="text-[7px] font-semibold uppercase tracking-[0.24em] text-white/15">
                Syncly / Rooms
              </span>
            </div>

            <span className="text-[7px] uppercase tracking-[0.2em] text-white/10">
              Together, anywhere.
            </span>
          </motion.footer>
        </motion.div>
      </div>

      <DashboardMobileNav />

      <AnimatePresence>
        {copied && (
          <motion.div
            initial={{ opacity: 0, y: 14, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            className="fixed bottom-20 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-full border border-[#a6ff00]/20 bg-[#0b0d0b]/95 px-4 py-2.5 shadow-2xl backdrop-blur-xl sm:bottom-6"
          >
            <Check size={13} className="text-[#a6ff00]" />
            <span className="text-[9px] font-bold uppercase tracking-[0.15em] text-[#a6ff00]/80">
              {copied} copied
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
