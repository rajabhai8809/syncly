"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import DashboardMobileNav from "./DashboardMobileNav";
import {
  ArrowRight,
  Check,
  ChevronRight,
  Globe2,
  KeyRound,
  LockKeyhole,
  Music2,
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
  hidden: { opacity: 0, y: 24, filter: "blur(8px)" },
  visible: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.7, ease },
  },
};

const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.055 } },
};

function normalizeRoom(room) {
  if (!room || typeof room !== "object") return null;

  const members = Array.isArray(room.members) ? room.members : [];
  const owner =
    room.owner && typeof room.owner === "object" ? room.owner : null;

  const roomCode = String(
    room.roomCode || room.code || room.id || ""
  ).trim().toUpperCase();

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
  return String(name || "?").charAt(0).toUpperCase();
}

function Avatar({ member, index }) {
  const name = getMemberName(member);
  const image = getMemberImage(member);

  return (
    <div
      title={name}
      className="relative flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-[#070807] bg-[#141714]"
    >
      {image ? (
        <img src={image} alt="" className="h-full w-full object-cover" />
      ) : (
        <span className="text-[9px] font-bold text-[#a6ff00]/80">
          {getInitial(name)}
        </span>
      )}

      <span className="absolute bottom-[-1px] right-[-1px] h-2.5 w-2.5 rounded-full border-2 border-[#070807] bg-[#a6ff00]" />
    </div>
  );
}

function EmptyRooms() {
  return (
    <motion.section
      variants={fadeUp}
      className="relative overflow-hidden rounded-[30px] border border-white/[0.07] bg-[#0a0c0a]/70 px-5 py-12 sm:px-10 sm:py-16"
    >
      <div className="absolute -right-20 -top-24 h-72 w-72 rounded-full bg-[#a6ff00]/[0.035] blur-[100px]" />
      <div className="absolute -bottom-24 left-0 h-56 w-56 rounded-full bg-[#a6ff00]/[0.02] blur-[90px]" />

      <div className="relative max-w-xl">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#a6ff00]/10 bg-[#a6ff00]/[0.045]">
          <Waves size={20} className="text-[#a6ff00]/75" />
        </div>

        <p className="mt-7 text-[8px] font-semibold uppercase tracking-[0.28em] text-[#a6ff00]/50">
          Start listening together
        </p>

        <h2 className="mt-3 text-3xl font-medium tracking-[-0.055em] text-white sm:text-4xl">
          Your first shared moment
          <span className="text-white/20"> starts here.</span>
        </h2>

        <p className="mt-4 max-w-md text-[11px] leading-6 text-white/30 sm:text-xs">
          Create a private listening space or join someone with a room code.
          Everyone hears the same moment, together.
        </p>

        <div className="mt-8 flex flex-col gap-2.5 sm:flex-row">
          <Link
            href="/room/create"
            className="group flex h-[50px] items-center justify-center gap-2 rounded-xl bg-[#a6ff00] px-5 text-[9px] font-bold uppercase tracking-[0.18em] text-black transition hover:bg-[#b8ff38]"
          >
            <Plus size={15} />
            Create a room
            <ArrowRight
              size={14}
              className="transition-transform group-hover:translate-x-1"
            />
          </Link>

          <Link
            href="/room/join"
            className="flex h-[50px] items-center justify-center gap-2 rounded-xl border border-white/[0.09] bg-white/[0.025] px-5 text-[9px] font-semibold uppercase tracking-[0.18em] text-white/50 transition hover:border-[#a6ff00]/20 hover:text-[#a6ff00]"
          >
            <KeyRound size={14} />
            Join with code
          </Link>
        </div>
      </div>
    </motion.section>
  );
}

function RoomRow({ room, index, onEnter }) {
  const members = Array.isArray(room.members) ? room.members : [];
  const count = members.length;
  const isLive = room.playback?.isPlaying === true;
  const visible = members.slice(0, 4);
  const percent = room.capacity
    ? Math.min(100, Math.round((count / room.capacity) * 100))
    : 0;

  return (
    <motion.article
      variants={fadeUp}
      className="group relative overflow-hidden border-b border-white/[0.06] py-5 first:border-t sm:py-6"
    >
      <div className="pointer-events-none absolute inset-x-0 inset-y-2 -z-0 rounded-2xl bg-[#a6ff00]/[0.025] opacity-0 transition-opacity duration-500 group-hover:opacity-100" />

      <div className="relative z-10 flex items-center gap-3 sm:gap-5">
        <div className="hidden w-8 shrink-0 text-[9px] font-mono text-white/15 sm:block">
          {String(index + 1).padStart(2, "0")}
        </div>

        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/[0.07] bg-white/[0.025] sm:h-12 sm:w-12">
          {isLive ? (
            <Radio
              size={17}
              className="text-[#a6ff00] drop-shadow-[0_0_8px_rgba(166,255,0,.35)]"
            />
          ) : (
            <Music2 size={17} className="text-white/25" />
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span
              className={[
                "h-1.5 w-1.5 shrink-0 rounded-full",
                isLive ? "bg-[#a6ff00]" : "bg-white/15",
              ].join(" ")}
            />
            <h2 className="truncate text-[15px] font-medium tracking-[-0.025em] text-white/85 sm:text-base">
              {room.name}
            </h2>
          </div>

          <div className="mt-1.5 flex items-center gap-2 overflow-hidden">
            <span className="shrink-0 font-mono text-[8px] tracking-[0.18em] text-white/20">
              {room.roomCode || "--------"}
            </span>
            <span className="h-0.5 w-0.5 shrink-0 rounded-full bg-white/10" />
            <span className="flex shrink-0 items-center gap-1 text-[8px] uppercase tracking-[0.12em] text-white/20">
              {room.isPrivate ? (
                <LockKeyhole size={9} />
              ) : (
                <Globe2 size={9} />
              )}
              {room.isPrivate ? "Private" : "Public"}
            </span>
            <span className="hidden h-0.5 w-0.5 shrink-0 rounded-full bg-white/10 sm:block" />
            <span className="hidden truncate text-[8px] text-white/20 sm:block">
              {isLive
                ? room.playback?.songId
                  ? "Listening together"
                  : "Live session"
                : "Waiting for music"}
            </span>
          </div>
        </div>

        <div className="hidden min-w-[130px] items-center justify-end gap-3 md:flex">
          <div className="flex -space-x-2">
            {visible.map((member, memberIndex) => (
              <Avatar
                key={`${room.roomCode}-${memberIndex}`}
                member={member}
                index={memberIndex}
              />
            ))}
            {count > 4 && (
              <div className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#070807] bg-white/[0.06] text-[8px] font-semibold text-white/35">
                +{count - 4}
              </div>
            )}
          </div>

          <span className="whitespace-nowrap text-[9px] text-white/25">
            {count} {count === 1 ? "listener" : "listeners"}
          </span>
        </div>

        <div className="hidden w-[90px] sm:block">
          <div className="flex justify-between text-[7px] uppercase tracking-[0.15em] text-white/15">
            <span>Space</span>
            <span>{room.capacity ? `${count}/${room.capacity}` : count}</span>
          </div>
          <div className="mt-2 h-1 overflow-hidden rounded-full bg-white/[0.05]">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${percent}%` }}
              transition={{ duration: 0.8, delay: index * 0.04, ease }}
              className="h-full rounded-full bg-[#a6ff00]/70"
            />
          </div>
        </div>

        <button
          type="button"
          onClick={() => onEnter(room)}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/[0.07] bg-white/[0.025] text-white/30 transition group-hover:border-[#a6ff00]/20 group-hover:bg-[#a6ff00] group-hover:text-black sm:h-11 sm:w-11"
          aria-label={`Enter ${room.name}`}
        >
          <ChevronRight size={16} />
        </button>
      </div>

      <div className="relative z-10 mt-3 flex items-center justify-between md:hidden">
        <div className="flex items-center gap-2">
          <div className="flex -space-x-2">
            {visible.map((member, memberIndex) => (
              <Avatar
                key={`${room.roomCode}-mobile-${memberIndex}`}
                member={member}
                index={memberIndex}
              />
            ))}
          </div>
          <span className="text-[8px] text-white/20">
            {count} {count === 1 ? "listener" : "listeners"}
          </span>
        </div>

        <span className="text-[8px] font-mono text-white/15">
          {room.capacity ? `${count}/${room.capacity}` : `${count}`}
        </span>
      </div>
    </motion.article>
  );
}

function LoadingRows() {
  return (
    <div className="divide-y divide-white/[0.05] border-y border-white/[0.06]">
      {[1, 2, 3, 4].map((item) => (
        <div key={item} className="flex items-center gap-4 py-6">
          <div className="h-11 w-11 animate-pulse rounded-xl bg-white/[0.04]" />
          <div className="flex-1">
            <div className="h-3 w-40 animate-pulse rounded bg-white/[0.05]" />
            <div className="mt-2 h-2 w-24 animate-pulse rounded bg-white/[0.035]" />
          </div>
          <div className="h-10 w-10 animate-pulse rounded-xl bg-white/[0.04]" />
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

  async function loadRooms(isRefresh = false) {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);

    setError("");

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

      setRooms(extractRooms(data));
    } catch (err) {
      console.error("ROOMS_PAGE_LOAD_ERROR:", err);
      setError(
        err instanceof Error ? err.message : "Unable to load your rooms."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  useEffect(() => {
    loadRooms();
  }, []);

  async function copyCode(code) {
    if (!code) return;

    try {
      await navigator.clipboard.writeText(code);
      setCopied(code);
      window.setTimeout(() => setCopied(""), 1500);
    } catch (err) {
      console.error("COPY_ROOM_CODE_ERROR:", err);
    }
  }

  function enterRoom(room) {
    if (!room?.roomCode) return;
    window.location.href = `/room/${encodeURIComponent(room.roomCode)}`;
  }

  const filteredRooms = useMemo(() => {
    const q = query.trim().toLowerCase();

    return rooms.filter((room) => {
      const matches =
        !q ||
        room.name.toLowerCase().includes(q) ||
        room.roomCode.toLowerCase().includes(q);

      if (!matches) return false;
      if (filter === "private") return room.isPrivate;
      if (filter === "public") return !room.isPrivate;
      if (filter === "live") return room.playback?.isPlaying === true;

      return true;
    });
  }, [rooms, query, filter]);

  const liveCount = rooms.filter(
    (room) => room.playback?.isPlaying === true
  ).length;

  const totalListeners = rooms.reduce(
    (total, room) =>
      total + (Array.isArray(room.members) ? room.members.length : 0),
    0
  );

  return (
    <main className="relative min-h-[100svh] overflow-x-clip bg-[#060706] text-white selection:bg-[#a6ff00] selection:text-black">
      {/* Cinematic background */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div
          className="absolute inset-0 opacity-[0.035]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,.13) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.13) 1px, transparent 1px)",
            backgroundSize: "64px 64px",
            maskImage: "linear-gradient(to bottom, black, transparent 78%)",
          }}
        />

        <motion.div
          animate={{ x: [0, 35, 0], y: [0, -25, 0], opacity: [0.3, 0.5, 0.3] }}
          transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -left-48 top-16 h-[440px] w-[440px] rounded-full bg-[#a6ff00]/[0.025] blur-[130px]"
        />

        <motion.div
          animate={{ x: [0, -30, 0], y: [0, 30, 0], opacity: [0.15, 0.35, 0.15] }}
          transition={{ duration: 17, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -right-48 top-[42%] h-[520px] w-[520px] rounded-full bg-[#a6ff00]/[0.018] blur-[150px]"
        />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-[1380px] px-4 pb-28 pt-5 sm:px-7 sm:pb-16 sm:pt-8 lg:px-10">
        <motion.div
          variants={stagger}
          initial="hidden"
          animate="visible"
        >
          {/* Top navigation */}
          <motion.header
            variants={fadeUp}
            className="flex items-center justify-between border-b border-white/[0.06] pb-5"
          >
            <Link href="/dashboard" className="group flex items-center gap-3">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.025]">
                <Waves
                  size={14}
                  className="text-[#a6ff00]/75 transition-transform group-hover:scale-110"
                />
              </span>
              <span className="text-[10px] font-semibold uppercase tracking-[0.25em] text-white/55">
                Syncly
              </span>
            </Link>

            <div className="hidden items-center gap-2 sm:flex">
              <span className="text-[8px] uppercase tracking-[0.2em] text-white/15">
                Connected as
              </span>
              <span className="max-w-[160px] truncate text-[9px] text-white/35">
                {user?.name || user?.email || "Syncly User"}
              </span>
              <span className="h-1.5 w-1.5 rounded-full bg-[#a6ff00]/70" />
            </div>
          </motion.header>

          {/* Hero */}
          <motion.section
            variants={fadeUp}
            className="relative flex flex-col gap-7 pb-9 pt-10 sm:pb-12 sm:pt-14 lg:flex-row lg:items-end lg:justify-between"
          >
            <div>
              <p className="flex items-center gap-2 text-[8px] font-semibold uppercase tracking-[0.3em] text-[#a6ff00]/55">
                <span className="h-1.5 w-1.5 rounded-full bg-[#a6ff00]" />
                Shared listening spaces
              </p>

              <h1 className="mt-4 max-w-4xl text-[3.55rem] font-light leading-[0.86] tracking-[-0.08em] sm:text-[5.2rem] lg:text-[6.4rem]">
                Your
                <br />
                <span className="font-medium text-[#a6ff00]">rooms.</span>
              </h1>

              <p className="mt-6 max-w-lg text-[11px] leading-6 text-white/30 sm:text-xs">
                One place for every shared soundtrack.
                <br className="hidden sm:block" />
                Pick a room and get back into the moment.
              </p>
            </div>

            <div className="flex w-full gap-2 sm:w-auto">
              <Link
                href="/room/join"
                className="flex h-12 flex-1 items-center justify-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.025] px-5 text-[9px] font-semibold uppercase tracking-[0.17em] text-white/45 transition hover:border-[#a6ff00]/20 hover:text-[#a6ff00] sm:flex-none"
              >
                <KeyRound size={14} />
                Join
              </Link>

              <Link
                href="/room/create"
                className="group flex h-12 flex-[1.25] items-center justify-center gap-2 rounded-xl bg-[#a6ff00] px-5 text-[9px] font-bold uppercase tracking-[0.17em] text-black transition hover:bg-[#b8ff38] sm:flex-none"
              >
                <Plus size={15} />
                Create room
                <ArrowRight
                  size={14}
                  className="transition-transform group-hover:translate-x-1"
                />
              </Link>
            </div>
          </motion.section>

          {/* Minimal stats */}
          <motion.section
            variants={fadeUp}
            className="grid grid-cols-3 border-y border-white/[0.06]"
          >
            <div className="py-4 sm:py-5">
              <p className="text-[7px] uppercase tracking-[0.24em] text-white/15">
                Rooms
              </p>
              <p className="mt-1 text-xl font-medium tracking-[-0.04em] text-white/70">
                {rooms.length}
              </p>
            </div>

            <div className="border-x border-white/[0.06] px-4 py-4 sm:px-6 sm:py-5">
              <p className="text-[7px] uppercase tracking-[0.24em] text-white/15">
                Live now
              </p>
              <div className="mt-1 flex items-center gap-2">
                <span
                  className={[
                    "h-1.5 w-1.5 rounded-full",
                    liveCount ? "bg-[#a6ff00]" : "bg-white/15",
                  ].join(" ")}
                />
                <p className="text-xl font-medium tracking-[-0.04em] text-white/70">
                  {liveCount}
                </p>
              </div>
            </div>

            <div className="py-4 sm:py-5 sm:px-6">
              <p className="text-[7px] uppercase tracking-[0.24em] text-white/15">
                Listening
              </p>
              <p className="mt-1 text-xl font-medium tracking-[-0.04em] text-white/70">
                {totalListeners}
              </p>
            </div>
          </motion.section>

          {/* Controls */}
          <motion.section
            variants={fadeUp}
            className="flex flex-col gap-4 py-7 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex gap-2 overflow-x-auto pb-1">
              {[
                ["all", "All"],
                ["live", "Live"],
                ["private", "Private"],
                ["public", "Public"],
              ].map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setFilter(value)}
                  className={[
                    "shrink-0 rounded-full border px-4 py-2 text-[8px] font-semibold uppercase tracking-[0.17em] transition",
                    filter === value
                      ? "border-[#a6ff00]/25 bg-[#a6ff00]/[0.07] text-[#a6ff00]"
                      : "border-white/[0.07] bg-white/[0.018] text-white/25 hover:text-white/50",
                  ].join(" ")}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="flex w-full gap-2 sm:w-[290px]">
              <div className="relative min-w-0 flex-1">
                <Search
                  size={14}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-white/20"
                />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search rooms"
                  className="h-10 w-full rounded-xl border border-white/[0.07] bg-white/[0.018] pl-10 pr-9 text-[10px] text-white outline-none placeholder:text-white/18 focus:border-[#a6ff00]/20"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center text-white/20"
                    aria-label="Clear search"
                  >
                    <X size={13} />
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => loadRooms(true)}
                disabled={refreshing}
                aria-label="Refresh rooms"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/[0.07] bg-white/[0.018] text-white/25 transition hover:border-[#a6ff00]/20 hover:text-[#a6ff00] disabled:opacity-50"
              >
                <RefreshCw
                  size={14}
                  className={refreshing ? "animate-spin" : ""}
                />
              </button>
            </div>
          </motion.section>

          {/* Error */}
          <AnimatePresence>
            {error && !loading && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="mb-5 flex items-center justify-between gap-4 rounded-xl border border-red-400/15 bg-red-400/[0.035] px-4 py-3"
              >
                <p className="text-[10px] text-red-300/75">{error}</p>
                <button
                  type="button"
                  onClick={() => loadRooms(true)}
                  className="shrink-0 text-[8px] font-semibold uppercase tracking-[0.16em] text-red-300/70"
                >
                  Retry
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Room collection */}
          <motion.section variants={fadeUp}>
            <div className="mb-4 flex items-end justify-between">
              <div>
                <p className="text-[8px] font-semibold uppercase tracking-[0.26em] text-white/15">
                  Collection
                </p>
                <h2 className="mt-1 text-sm font-medium tracking-[-0.025em] text-white/65">
                  {loading
                    ? "Loading your spaces"
                    : filteredRooms.length
                      ? `${filteredRooms.length} listening ${
                          filteredRooms.length === 1 ? "space" : "spaces"
                        }`
                      : "No matching spaces"}
                </h2>
              </div>

              {!loading && rooms.length > 0 && (
                <span className="hidden text-[8px] uppercase tracking-[0.2em] text-white/15 sm:block">
                  Select a room →
                </span>
              )}
            </div>

            {loading ? (
              <LoadingRows />
            ) : filteredRooms.length > 0 ? (
              <motion.div variants={stagger} initial="hidden" animate="visible">
                {filteredRooms.map((room, index) => (
                  <RoomRow
                    key={room.roomCode || room._id || index}
                    room={room}
                    index={index}
                    onEnter={enterRoom}
                  />
                ))}
              </motion.div>
            ) : rooms.length > 0 ? (
              <div className="border-y border-white/[0.06] py-16 text-center">
                <Search size={18} className="mx-auto text-white/15" />
                <h3 className="mt-4 text-sm font-medium text-white/55">
                  Nothing matches
                </h3>
                <p className="mt-2 text-[10px] text-white/20">
                  Try another search or filter.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    setFilter("all");
                  }}
                  className="mt-5 text-[8px] font-semibold uppercase tracking-[0.2em] text-[#a6ff00]/60"
                >
                  Clear filters
                </button>
              </div>
            ) : (
              <EmptyRooms />
            )}
          </motion.section>

          {/* Footer */}
          <motion.footer
            variants={fadeUp}
            className="mt-10 flex items-center justify-between border-t border-white/[0.05] pt-5"
          >
            <div className="flex items-center gap-2">
              <Radio size={11} className="text-[#a6ff00]/45" />
              <span className="text-[7px] uppercase tracking-[0.24em] text-white/15">
                Syncly / Rooms
              </span>
            </div>

            <span className="text-[7px] uppercase tracking-[0.2em] text-white/10">
              Together, anywhere.
            </span>
          </motion.footer>
        </motion.div>
      </div>

      {/* Mobile bottom action */}
       <DashboardMobileNav />

      {/* Copy feedback */}
      <AnimatePresence>
        {copied && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            className="fixed bottom-20 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-full border border-[#a6ff00]/20 bg-[#0b0d0b]/95 px-4 py-2.5 backdrop-blur-xl sm:bottom-6"
          >
            <Check size={13} className="text-[#a6ff00]" />
            <span className="text-[9px] font-semibold uppercase tracking-[0.15em] text-[#a6ff00]/80">
              Room code copied
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
