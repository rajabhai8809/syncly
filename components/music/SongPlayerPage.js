// components/music/SongPlayerPage.js

"use client";

import { AnimatePresence, motion } from "framer-motion";

import {

  ArrowLeft,

  Check,

  ChevronLeft,

  ChevronRight,

  Copy,

  ListMusic,

  Loader2,

  MoreHorizontal,

  Pause,

  Play,

  RefreshCw,

  RotateCcw,

  RotateCw,

  Share2,

  Star,

  Volume2,

  VolumeX,

} from "lucide-react";

import Link from "next/link";

import { useRouter } from "next/navigation";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

/* -------------------------------------------------------------------------- */

/* Helpers                                                                    */

/* -------------------------------------------------------------------------- */

const ACCENT = "#A6FF00";

function text(value, fallback = "") {

  const result = String(value ?? "").trim();

  return result || fallback;

}

function idOf(song) {

  return String(song?.id || song?._id || "");

}

function artistOf(song) {

  return text(

    song?.artist || song?.uploader?.name || song?.uploadedBy?.name,

    "Unknown Artist"

  );

}

function artworkOf(song) {

  return (

    song?.artworkUrl ||

    song?.artwork ||

    song?.coverUrl ||

    song?.cover ||

    ""

  );

}

function rawTitleOf(song) {

  return text(song?.title, "Untitled");

}

function cleanSongTitle(value) {

  let title = text(value, "Untitled")

    .replace(/\.(mp3|mpeg|mpga)$/i, "")

    .replace(/[_]+/g, " ")

    .replace(/\s{2,}/g, " ")

    .replace(/\s*,\s*/g, ", ")

    .replace(/\s*[-|]+\s*/g, " - ")

    .replace(/\(?\s*(256|320)\s*k(?:bps)?\s*\)?/gi, "")

    .replace(/\[\s*(256|320)\s*k(?:bps)?\s*\]/gi, "")

    .trim();

  const noisyMarkers = [

    /\s+full\s+video\b/i,

    /\s+official\s+music\s+video\b/i,

    /\s+official\s+video\b/i,

    /\s+official\s+audio\b/i,

    /\s+full\s+song\b/i,

    /\s+lyrics?\b/i,

    /\s+hd\s+video\b/i,

  ];

  for (const marker of noisyMarkers) {

    const match = title.match(marker);

    if (match && match.index > 0) {

      title = title.slice(0, match.index).trim();

      break;

    }

  }

  return (

    title

      .replace(/\s*[-|:]+\s*$/g, "")

      .replace(/\s{2,}/g, " ")

      .trim() || "Untitled"

  );

}

function formatTime(value) {

  const seconds = Math.max(0, Math.floor(Number(value) || 0));

  const minutes = Math.floor(seconds / 60);

  const remaining = seconds % 60;

  return `${minutes}:${String(remaining).padStart(2, "0")}`;

}

function getError(data, fallback) {

  return data?.error || data?.message || data?.details || fallback;

}

/* -------------------------------------------------------------------------- */

/* Artwork                                                                    */

/* -------------------------------------------------------------------------- */

function Artwork({ song, playing }) {

  const artwork = artworkOf(song);

  return (

    <motion.div

      className="

        relative aspect-square w-full overflow-hidden

        rounded-[24px] border border-white/[0.08]

        bg-[#11131A]

        shadow-[0_26px_70px_rgba(0,0,0,.38)]

        sm:rounded-[28px]

      "

      animate={playing ? { scale: [1, 1.008, 1] } : { scale: 1 }}

      transition={{

        duration: 6,

        repeat: playing ? Infinity : 0,

        ease: "easeInOut",

      }}

    >

      {artwork ? (

        <img

          src={artwork}

          alt=""

          draggable="false"

          className="h-full w-full object-cover"

        />

      ) : (

        <div className="relative h-full w-full overflow-hidden bg-[#101219]">

          <div className="absolute inset-0 bg-[radial-gradient(circle_at_28%_20%,rgba(166,255,0,.16),transparent_31%),radial-gradient(circle_at_78%_78%,rgba(166,255,0,.07),transparent_36%),linear-gradient(145deg,#151A17,#0D0F13_55%,#171217)]" />

          <motion.div

            className="absolute -left-[12%] -top-[8%] h-[52%] w-[52%] rounded-full bg-[#A6FF00]/[0.09] blur-[80px]"

            animate={playing ? { x: [0, 20, 0], y: [0, 12, 0] } : { x: 0, y: 0 }}

            transition={{ duration: 7, repeat: playing ? Infinity : 0 }}

          />

          <div className="absolute inset-0 flex items-center justify-center">

            <div className="flex h-[31%] w-[31%] items-center justify-center rounded-full border border-white/[0.08] bg-black/20">

              <span className="text-[clamp(52px,10vw,86px)] font-semibold tracking-[-0.09em] text-[#A6FF00]">

                S

              </span>

            </div>

          </div>

        </div>

      )}

      {playing ? (

        <div className="absolute left-4 top-4 flex items-center gap-2 rounded-full border border-white/[0.09] bg-black/35 px-3 py-1.5 backdrop-blur-md">

          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#A6FF00]" />

          <span className="text-[9px] font-semibold uppercase tracking-[0.18em] text-white/70">

            Playing

          </span>

        </div>

      ) : null}

      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-white/[0.035]" />

    </motion.div>

  );

}

/* -------------------------------------------------------------------------- */

/* Small controls                                                             */

/* -------------------------------------------------------------------------- */

function IconButton({

  children,

  label,

  onClick,

  disabled = false,

  active = false,

  className = "",

}) {

  return (

    <button

      type="button"

      aria-label={label}

      title={label}

      onClick={onClick}

      disabled={disabled}

      className={`

        flex h-10 w-10 shrink-0 items-center justify-center rounded-full

        transition active:scale-95

        ${active ? "text-[#A6FF00]" : "text-white/50"}

        hover:bg-white/[0.06] hover:text-white

        disabled:pointer-events-none disabled:opacity-20

        ${className}

      `}

    >

      {children}

    </button>

  );

}

/* -------------------------------------------------------------------------- */

/* Main player                                                                */

/* -------------------------------------------------------------------------- */

export default function SongPlayerPage({ song }) {

  const router = useRouter();

  const audioRef = useRef(null);

  const requestRef = useRef(null);

  const mountedRef = useRef(false);

  const autoplayAttemptedRef = useRef(false);

  const [streamUrl, setStreamUrl] = useState("");

  const [loadingStream, setLoadingStream] = useState(false);

  const [playing, setPlaying] = useState(false);

  const [autoplayBlocked, setAutoplayBlocked] = useState(false);

  const [position, setPosition] = useState(0);

  const [duration, setDuration] = useState(Number(song?.duration) || 0);

  const [volume, setVolume] = useState(0.85);

  const [muted, setMuted] = useState(false);

  const [error, setError] = useState("");

  const [copied, setCopied] = useState(false);

  const [moreOpen, setMoreOpen] = useState(false);

  const [queue, setQueue] = useState([]);

  const [queueLoading, setQueueLoading] = useState(false);

  const [liked, setLiked] = useState(false);

  const songId = idOf(song);

  const title = cleanSongTitle(rawTitleOf(song));

  const artist = artistOf(song);

  /* ---------------------------------------------------------------------- */

  /* Local favorite                                                          */

  /* ---------------------------------------------------------------------- */

  useEffect(() => {

    if (!songId) return;

    try {

      setLiked(localStorage.getItem(`syncly-liked-${songId}`) === "1");

    } catch {

      setLiked(false);

    }

  }, [songId]);

  function toggleLike() {

    if (!songId) return;

    setLiked((current) => {

      const next = !current;

      try {

        localStorage.setItem(`syncly-liked-${songId}`, next ? "1" : "0");

      } catch {}

      return next;

    });

  }

  /* ---------------------------------------------------------------------- */

  /* Secure stream                                                           */

  /* ---------------------------------------------------------------------- */

  const loadStream = useCallback(

    async (force = false) => {

      if (!songId) {

        throw new Error("This song has no valid ID.");

      }

      if (!force && streamUrl) return streamUrl;

      if (

        !force &&

        requestRef.current?.songId === songId &&

        requestRef.current?.promise

      ) {

        return requestRef.current.promise;

      }

      setLoadingStream(true);

      setError("");

      const promise = (async () => {

        const response = await fetch(

          `/api/music/${encodeURIComponent(songId)}/stream`,

          {

            method: "GET",

            cache: "no-store",

            headers: { Accept: "application/json" },

          }

        );

        const data = await response.json().catch(() => ({}));

        if (!response.ok || !data?.success || !data?.streamUrl) {

          throw new Error(

            getError(data, "Unable to prepare this song for playback.")

          );

        }

        const nextDuration = Number(data?.song?.duration);

        if (Number.isFinite(nextDuration) && nextDuration > 0) {

          setDuration(nextDuration);

        }

        setStreamUrl(data.streamUrl);

        return data.streamUrl;

      })();

      requestRef.current = { songId, promise };

      try {

        return await promise;

      } finally {

        if (requestRef.current?.songId === songId) {

          requestRef.current = null;

        }

        if (mountedRef.current) setLoadingStream(false);

      }

    },

    [songId, streamUrl]

  );

  /* ---------------------------------------------------------------------- */

  /* Playback                                                                */

  /* ---------------------------------------------------------------------- */

  const playSong = useCallback(

    async (fromAutoplay = false) => {

      const audio = audioRef.current;

      if (!audio) return false;

      try {

        setError("");

        const url = await loadStream(false);

        if (audio.src !== url) {

          audio.src = url;

          audio.load();

        }

        await audio.play();

        setAutoplayBlocked(false);

        return true;

      } catch (err) {

        console.error("SYNCly_PLAYER_PLAY_ERROR:", err);

        if (err?.name === "NotAllowedError" && fromAutoplay) {

          setAutoplayBlocked(true);

          setPlaying(false);

          return false;

        }

        setPlaying(false);

        setError(err?.message || "Unable to play this song.");

        return false;

      }

    },

    [loadStream]

  );

  const togglePlay = useCallback(() => {

    const audio = audioRef.current;

    if (!audio) return;

    if (!audio.paused) {

      audio.pause();

      return;

    }

    playSong(false);

  }, [playSong]);

  /* ---------------------------------------------------------------------- */

  /* Seeking / 10 sec                                                        */

  /* ---------------------------------------------------------------------- */

  function seek(value) {

    const audio = audioRef.current;

    if (!audio) return;

    const next = Math.max(0, Number(value) || 0);

    try {

      audio.currentTime = next;

    } catch {}

    setPosition(next);

  }

  function jump(seconds) {

    const audio = audioRef.current;

    if (!audio) return;

    const current = Number(audio.currentTime) || 0;

    const max = Number.isFinite(audio.duration)

      ? audio.duration

      : Number(duration) || 0;

    const next = Math.max(

      0,

      Math.min(max > 0 ? max : Number.MAX_SAFE_INTEGER, current + seconds)

    );

    try {

      audio.currentTime = next;

    } catch {}

    setPosition(next);

  }

  /* ---------------------------------------------------------------------- */

  /* Queue                                                                    */

  /* ---------------------------------------------------------------------- */

  const loadQueue = useCallback(async () => {

    try {

      setQueueLoading(true);

      const response = await fetch("/api/music?limit=100&page=1", {

        cache: "no-store",

        headers: { Accept: "application/json" },

      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok || !data?.success) {

        throw new Error(getError(data, "Unable to load the music queue."));

      }

      const items = Array.isArray(data.items) ? data.items : [];

      const currentIndex = items.findIndex((item) => idOf(item) === songId);

      setQueue(items);

      return { items, currentIndex };

    } catch (err) {

      console.error("SYNCly_QUEUE_ERROR:", err);

      return { items: [], currentIndex: -1 };

    } finally {

      if (mountedRef.current) setQueueLoading(false);

    }

  }, [songId]);

  const goToSong = useCallback(

    (nextSong) => {

      const nextId = idOf(nextSong);

      if (!nextId || nextId === songId) return;

      router.push(`/music/${encodeURIComponent(nextId)}`);

    },

    [router, songId]

  );

  const nextSong = useCallback(async () => {

    const { items, currentIndex } = await loadQueue();

    if (currentIndex >= 0 && currentIndex < items.length - 1) {

      goToSong(items[currentIndex + 1]);

    }

  }, [goToSong, loadQueue]);

  const previousSong = useCallback(async () => {

    const { items, currentIndex } = await loadQueue();

    if (currentIndex > 0) {

      goToSong(items[currentIndex - 1]);

    }

  }, [goToSong, loadQueue]);

  const currentIndex = useMemo(

    () => queue.findIndex((item) => idOf(item) === songId),

    [queue, songId]

  );

  const hasPrevious = currentIndex > 0;

  const hasNext = currentIndex >= 0 && currentIndex < queue.length - 1;

  const upNext = useMemo(() => {

    if (currentIndex < 0) return queue.slice(0, 3);

    return queue.slice(currentIndex + 1, currentIndex + 4);

  }, [currentIndex, queue]);

  /* ---------------------------------------------------------------------- */

  /* Share / copy                                                            */

  /* ---------------------------------------------------------------------- */

  async function shareSong() {

    const url = window.location.href;

    try {

      if (navigator.share) {

        await navigator.share({

          title,

          text: `${title} · ${artist} on Syncly`,

          url,

        });

        return;

      }

      await navigator.clipboard.writeText(url);

      setCopied(true);

      window.setTimeout(() => setCopied(false), 1600);

    } catch (err) {

      if (err?.name === "AbortError") return;

      try {

        await navigator.clipboard.writeText(url);

        setCopied(true);

        window.setTimeout(() => setCopied(false), 1600);

      } catch {

        setError("Unable to copy the song link.");

      }

    }

  }

  async function copyLink() {

    try {

      await navigator.clipboard.writeText(window.location.href);

      setCopied(true);

      setMoreOpen(false);

      window.setTimeout(() => setCopied(false), 1600);

    } catch {

      setError("Unable to copy the link on this device.");

    }

  }

  /* ---------------------------------------------------------------------- */

  /* Retry                                                                    */

  /* ---------------------------------------------------------------------- */

  async function retry() {

    const audio = audioRef.current;

    if (!audio) return;

    try {

      setError("");

      const resumeAt = Number(audio.currentTime) || position;

      const url = await loadStream(true);

      audio.pause();

      audio.src = url;

      audio.load();

      const restorePosition = () => {

        try {

          const max = Number.isFinite(audio.duration)

            ? audio.duration

            : resumeAt;

          audio.currentTime = Math.min(resumeAt, max);

        } catch {}

      };

      audio.addEventListener("loadedmetadata", restorePosition, {

        once: true,

      });

      await audio.play();

    } catch (err) {

      setPlaying(false);

      setError(err?.message || "Unable to reload this song.");

    }

  }

  /* ---------------------------------------------------------------------- */

  /* Back                                                                     */

  /* ---------------------------------------------------------------------- */

  function goBack() {

    if (window.history.length > 1) {

      router.back();

      return;

    }

    router.push("/music");

  }

  /* ---------------------------------------------------------------------- */

  /* Audio events                                                             */

  /* ---------------------------------------------------------------------- */

  useEffect(() => {

    mountedRef.current = true;

    return () => {

      mountedRef.current = false;

    };

  }, []);

  useEffect(() => {

    const audio = audioRef.current;

    if (!audio) return;

    audio.volume = volume;

    audio.muted = muted;

    const onTimeUpdate = () => {

      setPosition(Number(audio.currentTime) || 0);

    };

    const onMetadata = () => {

      if (Number.isFinite(audio.duration) && audio.duration > 0) {

        setDuration(audio.duration);

      }

    };

    const onPlay = () => {

      setPlaying(true);

      setAutoplayBlocked(false);

    };

    const onPause = () => {

      setPlaying(false);

    };

    const onEnded = () => {

      setPlaying(false);

      setPosition(0);

      nextSong();

    };

    const onError = () => {

      if (audio.src) {

        setPlaying(false);

        setError("The audio stream could not be loaded.");

      }

    };

    audio.addEventListener("timeupdate", onTimeUpdate);

    audio.addEventListener("loadedmetadata", onMetadata);

    audio.addEventListener("play", onPlay);

    audio.addEventListener("pause", onPause);

    audio.addEventListener("ended", onEnded);

    audio.addEventListener("error", onError);

    return () => {

      audio.removeEventListener("timeupdate", onTimeUpdate);

      audio.removeEventListener("loadedmetadata", onMetadata);

      audio.removeEventListener("play", onPlay);

      audio.removeEventListener("pause", onPause);

      audio.removeEventListener("ended", onEnded);

      audio.removeEventListener("error", onError);

    };

  }, [nextSong, volume, muted]);

  useEffect(() => {

    const audio = audioRef.current;

    if (!audio) return;

    audio.volume = volume;

    audio.muted = muted;

  }, [volume, muted]);

  /* ---------------------------------------------------------------------- */

  /* Song reset + autoplay                                                   */

  /* ---------------------------------------------------------------------- */

  useEffect(() => {

    const audio = audioRef.current;

    setStreamUrl("");

    setLoadingStream(false);

    setPlaying(false);

    setAutoplayBlocked(false);

    setPosition(0);

    setDuration(Number(song?.duration) || 0);

    setError("");

    setQueue([]);

    requestRef.current = null;

    autoplayAttemptedRef.current = false;

    if (audio) {

      audio.pause();

      audio.removeAttribute("src");

      audio.load();

    }

    loadQueue();

    if (!songId) return;

    const timer = window.setTimeout(() => {

      if (autoplayAttemptedRef.current) return;

      autoplayAttemptedRef.current = true;

      playSong(true);

    }, 120);

    return () => {

      window.clearTimeout(timer);

      audioRef.current?.pause();

    };

  }, [songId]);

  /* ---------------------------------------------------------------------- */

  /* Derived                                                                  */

  /* ---------------------------------------------------------------------- */

  const safeDuration = useMemo(() => {

    const value = Math.max(

      Number(duration) || 0,

      Number(song?.duration) || 0

    );

    return value > 0 ? value : 1;

  }, [duration, song?.duration]);

  const percent = Math.min(

    100,

    Math.max(0, (position / safeDuration) * 100)

  );

  const volumePercent = muted ? 0 : volume * 100;

  /* ---------------------------------------------------------------------- */

  /* UI                                                                       */

  /* ---------------------------------------------------------------------- */

  return (

    <main className="fixed inset-0 h-[100dvh] w-full overflow-hidden bg-[#050607] text-white">

      {/* Theme-matched ambient background */}

      <div className="pointer-events-none absolute inset-0 overflow-hidden">

        <div className="absolute left-1/2 top-[-240px] h-[520px] w-[720px] -translate-x-1/2 rounded-full bg-[#A6FF00]/[0.025] blur-[150px]" />

        <div className="absolute bottom-[-260px] left-[-180px] h-[520px] w-[520px] rounded-full bg-white/[0.012] blur-[150px]" />

        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_20%,rgba(255,255,255,.025),transparent_38%)]" />

      </div>

      {/* Header */}

      <header className="relative z-50 mx-auto flex h-[56px] max-w-[1320px] items-center justify-between px-4 sm:h-[72px] sm:px-8 lg:px-12">

        <Link

          href="/music"

          type="button"

          className="group flex h-10 items-center gap-2 text-white/55 transition hover:text-white"

          aria-label="Back to music"

        >

          <ArrowLeft className="h-5 w-5 transition group-hover:-translate-x-1" />

          <span className="hidden text-sm sm:inline">Music</span>

        </Link>

        <Link

          href="/music"

          className="absolute left-1/2 -translate-x-1/2 text-[17px] font-semibold tracking-[-0.06em]"

        >

          sync<span className="text-[#A6FF00]">ly</span>

        </Link>

        <div className="relative">

          <IconButton

            label="More options"

            onClick={() => setMoreOpen((value) => !value)}

            className="h-10 w-10"

          >

            {copied ? (

              <Check className="h-5 w-5 text-[#A6FF00]" />

            ) : (

              <MoreHorizontal className="h-5 w-5" />

            )}

          </IconButton>

          <AnimatePresence>

            {moreOpen ? (

              <>

                <button

                  type="button"

                  aria-label="Close menu"

                  onClick={() => setMoreOpen(false)}

                  className="fixed inset-0 z-10 cursor-default"

                />

                <motion.div

                  initial={{ opacity: 0, y: -6, scale: 0.97 }}

                  animate={{ opacity: 1, y: 0, scale: 1 }}

                  exit={{ opacity: 0, y: -6, scale: 0.97 }}

                  className="absolute right-0 top-11 z-20 w-48 overflow-hidden rounded-2xl border border-white/[0.08] bg-[#12151C] p-1.5 shadow-2xl"

                >

                  <button

                    type="button"

                    onClick={copyLink}

                    className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-xs text-white/55 transition hover:bg-white/[0.05] hover:text-white"

                  >

                    <Copy className="h-4 w-4" />

                    Copy link

                  </button>

                  <button

                    type="button"

                    onClick={() => {

                      setMoreOpen(false);

                      shareSong();

                    }}

                    className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-xs text-white/55 transition hover:bg-white/[0.05] hover:text-white"

                  >

                    <Share2 className="h-4 w-4" />

                    Share song

                  </button>

                  <button

                    type="button"

                    onClick={() => {

                      setMoreOpen(false);

                      loadQueue();

                    }}

                    className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-xs text-white/55 transition hover:bg-white/[0.05] hover:text-white"

                  >

                    <ListMusic className="h-4 w-4" />

                    Refresh queue

                  </button>

                </motion.div>

              </>

            ) : null}

          </AnimatePresence>

        </div>

      </header>

      {/* Main */}

      <section className="relative z-10 mx-auto h-[calc(100dvh-56px)] max-w-[1320px] overflow-hidden px-4 pb-3 sm:h-[calc(100dvh-72px)] sm:px-8 sm:pb-8 lg:px-12">

        <div className="flex h-full w-full flex-col gap-2 lg:grid lg:grid-cols-[minmax(0,1.12fr)_minmax(390px,.88fr)] lg:items-center lg:gap-14 xl:gap-20">

          {/* Artwork */}

          <motion.div

            initial={{ opacity: 0, scale: 0.985, y: 10 }}

            animate={{ opacity: 1, scale: 1, y: 0 }}

            transition={{ duration: 0.5, ease: "easeOut" }}

            className="flex min-h-0 shrink-0 items-center justify-center lg:min-h-0"

          >

            <div className="w-[min(78vw,360px,34dvh)] max-w-[360px] lg:w-full lg:max-w-[min(70vh,650px)]">

              <Artwork song={song} playing={playing} />

            </div>

          </motion.div>

          {/* Controls */}

          <motion.div

            initial={{ opacity: 0, y: 12 }}

            animate={{ opacity: 1, y: 0 }}

            transition={{ delay: 0.06, duration: 0.45, ease: "easeOut" }}

            className="flex min-h-0 w-full flex-1 flex-col justify-center overflow-hidden lg:max-w-[520px] lg:flex-none"

          >

            {/* Title row */}

            <div className="flex items-start gap-4">

              <div className="min-w-0 flex-1">

                <div className="mb-1.5 flex items-center gap-2">

                  <span

                    className={`h-1.5 w-1.5 rounded-full ${

                      playing ? "bg-[#A6FF00]" : "bg-white/25"

                    }`}

                  />

                  <span className="text-[9px] font-semibold uppercase tracking-[0.2em] text-white/35">

                    {playing ? "Now Playing" : "Ready"}

                  </span>

                </div>

                <h1

                  className="line-clamp-2 break-words text-[20px] font-semibold leading-[1.08] tracking-[-0.045em] sm:text-[30px] lg:text-[36px]"

                  title={title}

                >

                  {title}

                </h1>

                <p className="mt-1 truncate text-xs text-white/45 sm:mt-1.5 sm:text-base">

                  {artist}

                </p>

              </div>

              <button

                type="button"

                onClick={toggleLike}

                aria-label={liked ? "Remove from favorites" : "Add to favorites"}

                title={liked ? "Remove from favorites" : "Add to favorites"}

                className={`mt-5 flex h-9 w-9 shrink-0 sm:mt-7 sm:h-10 sm:w-10 items-center justify-center rounded-full border transition active:scale-95 ${

                  liked

                    ? "border-[#A6FF00]/25 bg-[#A6FF00]/[0.07] text-[#A6FF00]"

                    : "border-white/[0.10] text-white/45 hover:border-white/[0.18] hover:text-white"

                }`}

              >

                <Star

                  className="h-[18px] w-[18px]"

                  fill={liked ? "currentColor" : "none"}

                />

              </button>

            </div>

            {/* Progress */}

            <div className="mt-3 sm:mt-7">

              <input

                type="range"

                min="0"

                max={safeDuration}

                step="0.1"

                value={Math.min(position, safeDuration)}

                onChange={(event) => seek(event.target.value)}

                aria-label="Song progress"

                className="h-1.5 w-full cursor-pointer appearance-none rounded-full accent-[#A6FF00]"

                style={{

                  background: `linear-gradient(to right, ${ACCENT} ${percent}%, rgba(255,255,255,.12) ${percent}%)`,

                }}

              />

              <div className="mt-2 flex justify-between text-[10px] tabular-nums text-white/35">

                <span>{formatTime(position)}</span>

                <span>

                  -{formatTime(Math.max(0, safeDuration - position))}

                </span>

              </div>

            </div>

            {/* Transport */}

            <div className="mt-2 flex items-center justify-center gap-1 sm:mt-5 sm:gap-4">

              <IconButton

                label="Previous song"

                onClick={previousSong}

                disabled={queueLoading || !hasPrevious}

              >

                <ChevronLeft className="h-6 w-6" />

              </IconButton>

              <button

                type="button"

                onClick={() => jump(-10)}

                className="group flex h-11 w-11 items-center justify-center rounded-full text-white/45 transition hover:bg-white/[0.05] hover:text-white active:scale-95"

                aria-label="Back 10 seconds"

                title="Back 10 seconds"

              >

                <span className="relative">

                  <RotateCcw className="h-[21px] w-[21px]" />

                  <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 pt-px text-[6px] font-bold">

                    10

                  </span>

                </span>

              </button>

              <motion.button

                type="button"

                onClick={togglePlay}

                disabled={loadingStream}

                whileHover={{ scale: 1.045 }}

                whileTap={{ scale: 0.93 }}

                className="flex h-[58px] w-[58px] shrink-0 items-center justify-center rounded-full bg-[#A6FF00] text-black shadow-[0_12px_42px_rgba(166,255,0,.14)] disabled:opacity-60 sm:h-[74px] sm:w-[74px]"

                aria-label={playing ? "Pause" : "Play"}

                title={playing ? "Pause" : "Play"}

              >

                {loadingStream ? (

                  <Loader2 className="h-6 w-6 animate-spin" />

                ) : playing ? (

                  <Pause className="h-7 w-7 fill-current" />

                ) : (

                  <Play className="ml-1 h-7 w-7 fill-current" />

                )}

              </motion.button>

              <button

                type="button"

                onClick={() => jump(10)}

                className="group flex h-11 w-11 items-center justify-center rounded-full text-white/45 transition hover:bg-white/[0.05] hover:text-white active:scale-95"

                aria-label="Forward 10 seconds"

                title="Forward 10 seconds"

              >

                <span className="relative">

                  <RotateCw className="h-[21px] w-[21px]" />

                  <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 pt-px text-[6px] font-bold">

                    10

                  </span>

                </span>

              </button>

              <IconButton

                label="Next song"

                onClick={nextSong}

                disabled={queueLoading || !hasNext}

              >

                <ChevronRight className="h-6 w-6" />

              </IconButton>

            </div>

            {/* Volume */}

            <div className="mt-1.5 flex items-center gap-2 sm:mt-4">

              <button

                type="button"

                onClick={() => setMuted((value) => !value)}

                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-white/45 transition hover:text-white"

                aria-label={muted ? "Unmute" : "Mute"}

                title={muted ? "Unmute" : "Mute"}

              >

                {muted ? (

                  <VolumeX className="h-[18px] w-[18px]" />

                ) : (

                  <Volume2 className="h-[18px] w-[18px]" />

                )}

              </button>

              <input

                type="range"

                min="0"

                max="1"

                step="0.01"

                value={muted ? 0 : volume}

                onChange={(event) => {

                  const next = Number(event.target.value);

                  setVolume(next);

                  setMuted(next === 0);

                }}

                aria-label="Volume"

                className="h-1 w-full cursor-pointer appearance-none rounded-full accent-[#A6FF00]"

                style={{

                  background: `linear-gradient(to right, ${ACCENT} ${volumePercent}%, rgba(255,255,255,.12) ${volumePercent}%)`,

                }}

              />

              <span className="w-8 text-right text-[9px] tabular-nums text-white/25">

                {muted ? "0" : Math.round(volumePercent)}%

              </span>

            </div>

            {/* Autoplay fallback */}

            <AnimatePresence>

              {autoplayBlocked && !playing ? (

                <motion.button

                  type="button"

                  initial={{ opacity: 0, y: 4 }}

                  animate={{ opacity: 1, y: 0 }}

                  exit={{ opacity: 0, y: 4 }}

                  onClick={() => playSong(false)}

                  className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-[#A6FF00]/15 bg-[#A6FF00]/[0.055] px-3 py-2.5 text-[10px] font-medium text-[#A6FF00]/85 transition hover:bg-[#A6FF00]/[0.09]"

                >

                  <Play className="h-3.5 w-3.5 fill-current" />

                  Tap to start playback

                </motion.button>

              ) : null}

            </AnimatePresence>

            {/* Action row */}

            <div className="mt-1.5 flex items-center gap-2 sm:mt-4">

              <button

                type="button"

                onClick={shareSong}

                className="inline-flex h-8 items-center gap-1.5 rounded-xl sm:h-9 border border-white/[0.08] bg-white/[0.025] px-3 text-[11px] text-white/45 transition hover:border-white/[0.15] hover:text-white"

              >

                {copied ? (

                  <Check className="h-3.5 w-3.5 text-[#A6FF00]" />

                ) : (

                  <Share2 className="h-3.5 w-3.5" />

                )}

                {copied ? "Copied" : "Share"}

              </button>

              <button

                type="button"

                onClick={() => {

                  loadQueue();

                  document.getElementById("syncly-up-next")?.scrollIntoView({

                    behavior: "smooth",

                    block: "nearest",

                  });

                }}

                className="inline-flex h-8 items-center gap-1.5 rounded-xl sm:h-9 border border-white/[0.08] bg-white/[0.025] px-3 text-[11px] text-white/45 transition hover:border-white/[0.15] hover:text-white"

              >

                <ListMusic className="h-3.5 w-3.5" />

                Queue

              </button>

              <button

                type="button"

                onClick={retry}

                disabled={loadingStream}

                className="ml-auto flex h-9 w-9 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.025] text-white/35 transition hover:text-white disabled:opacity-25"

                aria-label="Refresh stream"

                title="Refresh stream"

              >

                <RefreshCw

                  className={`h-3.5 w-3.5 ${loadingStream ? "animate-spin" : ""}`}

                />

              </button>

            </div>

            {/* Up Next */}

            <div

              id="syncly-up-next"

              className="mt-2 max-h-[104px] overflow-hidden rounded-2xl border border-white/[0.07] bg-[#111318]/90 sm:mt-5 sm:max-h-none"

            >

              <div className="flex items-center justify-between px-4 pb-1.5 pt-2.5 sm:pb-2.5 sm:pt-3.5">

                <div>

                  <p className="text-[11px] font-medium text-white/65">

                    Up Next

                  </p>

                  <p className="mt-0.5 text-[9px] text-white/25">

                    Continues from your Syncly library

                  </p>

                </div>

                {queueLoading ? (

                  <Loader2 className="h-3.5 w-3.5 animate-spin text-white/25" />

                ) : (

                  <span className="text-[9px] text-white/20">

                    {upNext.length ? `${upNext.length} queued` : "End of queue"}

                  </span>

                )}

              </div>

              {upNext.length ? (

                <div className="divide-y divide-white/[0.045]">

                  {upNext.map((item, index) => {

                    const itemId = idOf(item);

                    const itemTitle = cleanSongTitle(rawTitleOf(item));

                    const itemArtist = artistOf(item);

                    const itemArtwork = artworkOf(item);

                    return (

                      <button

                        key={itemId || `${itemTitle}-${index}`}

                        type="button"

                        onClick={() => goToSong(item)}

                        className="flex w-full items-center gap-3 px-4 py-2 text-left transition hover:bg-white/[0.035] active:bg-white/[0.06]"

                      >

                        <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-[#191C24]">

                          {itemArtwork ? (

                            <img

                              src={itemArtwork}

                              alt=""

                              className="h-full w-full object-cover"

                            />

                          ) : (

                            <div className="flex h-full w-full items-center justify-center bg-[radial-gradient(circle_at_30%_25%,rgba(166,255,0,.14),transparent_45%),#11141A]">

                              <span className="text-base font-semibold text-[#A6FF00]/85">

                                S

                              </span>

                            </div>

                          )}

                          <span className="absolute bottom-0 right-0 rounded-tl-md bg-black/60 px-1.5 py-0.5 text-[7px] font-semibold text-white/55">

                            {index + 1}

                          </span>

                        </div>

                        <div className="min-w-0 flex-1">

                          <p className="truncate text-xs font-medium text-white/75">

                            {itemTitle}

                          </p>

                          <p className="mt-0.5 truncate text-[10px] text-white/30">

                            {itemArtist}

                          </p>

                        </div>

                        <ChevronRight className="h-4 w-4 shrink-0 text-white/20" />

                      </button>

                    );

                  })}

                </div>

              ) : (

                <div className="px-4 pb-4 pt-1">

                  <p className="text-[10px] leading-5 text-white/28">

                    You are at the end of the current library queue.

                  </p>

                </div>

              )}

            </div>

            {/* Error */}

            <AnimatePresence mode="wait">

              {error ? (

                <motion.div

                  initial={{ opacity: 0, y: 4 }}

                  animate={{ opacity: 1, y: 0 }}

                  exit={{ opacity: 0, y: -4 }}

                  className="mt-1.5 rounded-xl border border-red-500/15 bg-red-500/[0.05] px-3 py-2.5"

                >

                  <p className="text-[10px] leading-4 text-red-300">

                    {error}

                  </p>

                  <button

                    type="button"

                    onClick={retry}

                    className="mt-1.5 text-[10px] text-white/45 hover:text-white"

                  >

                    Try again

                  </button>

                </motion.div>

              ) : null}

            </AnimatePresence>

          </motion.div>

        </div>

      </section>

      <audio ref={audioRef} preload="auto" playsInline className="hidden" />

    </main>

  );

}