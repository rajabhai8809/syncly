// components/music/MusicHome.js

"use client";

import { AnimatePresence, motion } from "framer-motion";

import {

  ArrowLeft,

  CheckCircle2,

  ChevronRight,

  Compass,

  FileAudio,

  History,
  SkipForward,

  Library,

  ListMusic,

  Loader2,

  Menu,

  Music2,

  Play,

  Search,

  Upload,

  UserCircle2,

  X,

  ListPlus,
} from "lucide-react";

import Link from "next/link";

import { useCallback, useEffect, useMemo, useState } from "react";

import { useRouter, useSearchParams } from "next/navigation";

import DashboardMobileNav from "../dashboard/DashboardMobileNav";

const MAX_FILE_SIZE = 20 * 1024 * 1024;

const ACCENT = "#A6FF00";

const LANGUAGE_CATEGORIES = [

  {

    id: "Hindi",

    label: "Hindi",

    subtitle: "Bollywood & more",

    query: "Hindi",

    icon: "हि",

  },

  {

    id: "Bhojpuri",

    label: "Bhojpuri",

    subtitle: "Desi favourites",

    query: "Bhojpuri",

    icon: "भोज",

  },

  {

    id: "Punjabi",

    label: "Punjabi",

    subtitle: "Punjabi hits",

    query: "Punjabi",

    icon: "ਪੰ",

  },

  {

    id: "English",

    label: "English",

    subtitle: "Global sounds",

    query: "English",

    icon: "EN",

  },

  {

    id: "Tamil",

    label: "Tamil",

    subtitle: "South Indian",

    query: "Tamil",

    icon: "த",

  },

  {

    id: "Telugu",

    label: "Telugu",

    subtitle: "Tollywood sounds",

    query: "Telugu",

    icon: "తె",

  },

];

const MOOD_CATEGORIES = [

  { id: "Romantic", label: "Romantic", query: "Romantic" },

  { id: "Chill", label: "Chill", query: "Chill" },

  { id: "Sad", label: "Sad", query: "Sad" },

  { id: "Party", label: "Party", query: "Party" },

  { id: "Workout", label: "Workout", query: "Workout" },

];

function cleanText(value = "") {

  return String(value)

    .replace(/&quot;/g, '"')

    .replace(/&#39;/g, "'")

    .replace(/&amp;/g, "&")

    .trim();

}

function getSongId(song) {

  return String(song?.id || song?._id || "");

}

function getTitle(song) {

  return cleanText(song?.title || "Untitled");

}

function getDisplayTitle(song) {

  return getTitle(song)

    .replace(/[_]+/g, " ")

    .replace(/\s+/g, " ")

    .trim();

}

function getArtist(song) {

  return cleanText(

    song?.artist ||

    song?.uploader?.name ||

    song?.uploadedBy?.name ||

    "Unknown Artist"

  );

}

function getArtwork(song) {

  return (

    song?.artworkUrl ||

    song?.artwork ||

    song?.coverUrl ||

    song?.cover ||

    ""

  );

}

function getLanguage(song) {

  return cleanText(

    song?.language ||

    song?.lang ||

    song?.metadata?.language ||

    ""

  );

}

function getGenre(song) {

  return cleanText(

    song?.genre ||

    song?.metadata?.genre ||

    ""

  );

}

function getMood(song) {

  return cleanText(

    song?.mood ||

    song?.metadata?.mood ||

    ""

  );

}

function formatDuration(value) {

  const seconds = Math.max(0, Math.floor(Number(value) || 0));

  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

}

function formatBytes(value) {

  const bytes = Number(value) || 0;

  if (!bytes) return "0 B";

  const units = ["B", "KB", "MB", "GB"];

  const index = Math.min(

    Math.floor(Math.log(bytes) / Math.log(1024)),

    units.length - 1

  );

  return `${(bytes / 1024 ** index).toFixed(index ? 1 : 0)} ${units[index]}`;

}

function errorMessage(data, fallback) {

  return data?.error || data?.message || data?.details || fallback;

}

function AlbumArt({ song, className = "", priority = false }) {

  const artwork = getArtwork(song);

  return (

    <div

      className={[

        "relative aspect-square overflow-hidden rounded-[20px] bg-[#111318]",

        "ring-1 ring-white/[0.07]",

        className,

      ].join(" ")}

    >

      {artwork ? (

        <img

          src={artwork}

          alt=""

          loading={priority ? "eager" : "lazy"}

          className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.035]"

        />

      ) : (

        <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[radial-gradient(circle_at_25%_15%,rgba(166,255,0,.17),transparent_30%),radial-gradient(circle_at_80%_80%,rgba(255,255,255,.07),transparent_35%),linear-gradient(145deg,#191c20,#08090a)]">

          <div className="absolute -right-8 -top-8 h-28 w-28 rounded-full border border-[#A6FF00]/10" />

          <div className="absolute -bottom-12 -left-8 h-32 w-32 rounded-full border border-white/[0.05]" />

          <Music2 className="relative h-9 w-9 text-white/20" />

        </div>

      )}

      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-white/[0.03]" />

    </div>

  );

}

function GlassButton({ children, className = "", ...props }) {

  return (

    <button

      {...props}

      className={[

        "inline-flex items-center justify-center rounded-xl border border-white/[0.08]",

        "bg-white/[0.035] transition hover:border-white/[0.14]",

        "hover:bg-white/[0.06] active:scale-[0.98]",

        "disabled:pointer-events-none disabled:opacity-40",

        className,

      ].join(" ")}

    >

      {children}

    </button>

  );

}

function SectionHeading({

  eyebrow,

  title,

  action,

  onAction,

}) {

  return (

    <div className="mb-5 flex items-end justify-between gap-4">

      <div className="min-w-0">

        {eyebrow ? (

          <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#A6FF00]/65">

            {eyebrow}

          </p>

        ) : null}

        <h2 className="truncate text-xl font-semibold tracking-[-0.035em] text-white sm:text-2xl">

          {title}

        </h2>

      </div>

      {action ? (

        <button

          type="button"

          onClick={onAction}

          className="shrink-0 text-xs font-medium text-white/35 transition hover:text-white"

        >

          {action}

        </button>

      ) : null}

    </div>

  );

}

function CategoryCard({ category, index, active, onClick }) {

  return (

    <motion.button

      type="button"

      onClick={onClick}

      initial={{ opacity: 0, y: 14 }}

      animate={{ opacity: 1, y: 0 }}

      transition={{

        delay: Math.min(index * 0.045, 0.25),

        duration: 0.42,

      }}

      whileHover={{ y: -4 }}

      whileTap={{ scale: 0.98 }}

      className={[

        "group relative h-[118px] min-w-[150px] overflow-hidden rounded-[20px]",

        "border text-left transition",

        active

          ? "border-[#A6FF00]/25 bg-[#A6FF00]/[0.09]"

          : "border-white/[0.07] bg-white/[0.035] hover:border-white/[0.13] hover:bg-white/[0.055]",

      ].join(" ")}

    >

      <div className="absolute -right-7 -top-8 h-24 w-24 rounded-full bg-[#A6FF00]/[0.07] blur-2xl transition duration-500 group-hover:bg-[#A6FF00]/[0.12]" />

      <div className="absolute -bottom-10 -left-8 h-24 w-24 rounded-full border border-white/[0.04]" />

      <div className="relative flex h-full flex-col justify-between p-4">

        <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/[0.08] bg-black/20 text-[11px] font-bold text-white/75">

          {category.icon}

        </span>

        <div>

          <p className="text-sm font-semibold text-white">{category.label}</p>

          <p className="mt-0.5 text-[10px] text-white/30">

            {category.subtitle}

          </p>

        </div>

      </div>

    </motion.button>

  );

}

function MoodPill({ mood, active, onClick }) {

  return (

    <button

      type="button"

      onClick={onClick}

      className={[

        "shrink-0 rounded-full px-4 py-2.5 text-xs font-medium transition",

        active

          ? "bg-white text-black"

          : "border border-white/[0.07] bg-white/[0.025] text-white/40 hover:border-white/[0.12] hover:text-white",

      ].join(" ")}

    >

      {mood.label}

    </button>

  );

}

function SongCard({ song, index, onOpen, featured = false }) {

  const title = getDisplayTitle(song);

  const artist = getArtist(song);

  const language = getLanguage(song);

  const genre = getGenre(song);

  return (

    <motion.button

      type="button"

      onClick={() => onOpen(song)}

      initial={{ opacity: 0, y: 18 }}

      animate={{ opacity: 1, y: 0 }}

      transition={{

        delay: Math.min(index * 0.035, 0.3),

        duration: 0.45,

      }}

      whileHover={{ y: -5 }}

      whileTap={{ scale: 0.985 }}

      className="group w-full min-w-0 text-left"

    >

      <div className="relative">

        <AlbumArt

          song={song}

          priority={index < 3}

          className={featured ? "rounded-[24px]" : ""}

        />

        <span className="absolute bottom-3 right-3 flex h-10 w-10 translate-y-1 items-center justify-center rounded-full bg-[#A6FF00] text-black opacity-0 shadow-[0_10px_35px_rgba(166,255,0,.18)] transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100 max-sm:opacity-100 max-sm:translate-y-0">

          <Play className="ml-0.5 h-4 w-4 fill-current" />

        </span>

        {language ? (

          <span className="absolute left-3 top-3 rounded-full border border-white/10 bg-black/55 px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.12em] text-white/75 backdrop-blur-md">

            {language}

          </span>

        ) : null}

      </div>

      <div className="min-w-0 pt-3">

        <p className="truncate text-[13px] font-semibold text-white/90 sm:text-sm">

          {title}

        </p>

        <p className="mt-1 truncate text-[11px] text-white/38 sm:text-xs">

          {artist}

        </p>

        {(genre || getMood(song)) ? (

          <div className="mt-2 flex min-w-0 items-center gap-1.5 overflow-hidden">

            {genre ? (

              <span className="shrink-0 truncate rounded-full bg-white/[0.045] px-2 py-1 text-[9px] text-white/30">

                {genre}

              </span>

            ) : null}

            {getMood(song) ? (

              <span className="shrink-0 truncate rounded-full bg-white/[0.045] px-2 py-1 text-[9px] text-white/30">

                {getMood(song)}

              </span>

            ) : null}

          </div>

        ) : null}

      </div>

    </motion.button>

  );

}

function FeaturedSong({ song, onOpen }) {

  if (!song) return null;

  return (

    <motion.button

      type="button"

      onClick={() => onOpen(song)}

      initial={{ opacity: 0, y: 16 }}

      animate={{ opacity: 1, y: 0 }}

      whileHover={{ y: -3 }}

      whileTap={{ scale: 0.99 }}

      className="group relative block w-full overflow-hidden rounded-[28px] border border-white/[0.08] bg-[#111318] text-left"

    >

      <div className="absolute inset-0">

        <AlbumArt

          song={song}

          priority

          className="h-full w-full rounded-none border-0 opacity-55 blur-[1px]"

        />

        <div className="absolute inset-0 bg-gradient-to-r from-black via-black/70 to-black/15" />

        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />

      </div>

      <div className="relative flex min-h-[300px] items-end p-6 sm:min-h-[340px] sm:p-8 lg:min-h-[380px] lg:p-10">

        <div className="max-w-xl">

          <div className="mb-4 flex flex-wrap items-center gap-2">

            <span className="rounded-full bg-[#A6FF00] px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.16em] text-black">

              Featured

            </span>

            {getLanguage(song) ? (

              <span className="rounded-full border border-white/10 bg-white/[0.06] px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.14em] text-white/65 backdrop-blur-md">

                {getLanguage(song)}

              </span>

            ) : null}

          </div>

          <p className="text-xs font-medium uppercase tracking-[0.16em] text-white/35">

            Now discover

          </p>

          <h2 className="mt-2 min-w-0 max-w-full overflow-hidden text-ellipsis line-clamp-2 text-3xl font-semibold tracking-[-0.045em] text-white sm:text-4xl lg:text-5xl">

            {getDisplayTitle(song)}

          </h2>

          <p className="mt-2 text-sm text-white/50">

            {getArtist(song)}

          </p>

          <div className="mt-6 flex items-center gap-3">

            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#A6FF00] text-black shadow-[0_12px_40px_rgba(166,255,0,.15)]">

              <Play className="ml-0.5 h-4 w-4 fill-current" />

            </span>

            <span className="text-xs font-semibold text-white/65">

              Play song

            </span>

          </div>

        </div>

      </div>

    </motion.button>

  );

}

function SearchResult({ song, index, onOpen }) {

  return (

    <motion.button

      type="button"

      onClick={() => onOpen(song)}

      initial={{ opacity: 0, x: -10 }}

      animate={{ opacity: 1, x: 0 }}

      transition={{ delay: Math.min(index * 0.025, 0.25) }}

      className="group flex w-full min-w-0 max-w-full items-center gap-3 overflow-hidden rounded-2xl px-2 py-2.5 text-left transition hover:bg-white/[0.045]"

    >

      <AlbumArt

        song={song}

        className="h-14 w-14 shrink-0 rounded-xl"

      />

      <div className="min-w-0 flex-1 overflow-hidden">

<p className="min-w-0 truncate text-sm font-medium text-white/90">

  {getDisplayTitle(song)}

</p>

        <div className="mt-1 flex min-w-0 items-center gap-2">

          <p className="truncate text-xs text-white/35">

            {getArtist(song)}

          </p>

          {getLanguage(song) ? (

            <span className="shrink-0 rounded-full bg-white/[0.045] px-2 py-0.5 text-[9px] text-white/30">

              {getLanguage(song)}

            </span>

          ) : null}

        </div>

      </div>

      <span className="hidden shrink-0 text-[10px] text-white/20 sm:block">

        {formatDuration(song?.duration)}

      </span>

      <span className="mr-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/[0.04] text-white/25 transition group-hover:bg-[#A6FF00] group-hover:text-black">

        <Play className="ml-0.5 h-3.5 w-3.5 fill-current" />

      </span>

    </motion.button>

  );

}

function SidebarLink({ href, icon: Icon, children, active }) {

  return (

    <Link

      href={href}

      className={[

        "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition",

        active

          ? "bg-white/[0.065] text-white"

          : "text-white/35 hover:bg-white/[0.035] hover:text-white/75",

      ].join(" ")}

    >

      <Icon className="h-4 w-4" />

      {children}

    </Link>

  );

}

function UploadModal({ open, onClose, onUploaded }) {

  const [file, setFile] = useState(null);

  const [title, setTitle] = useState("");

  const [artist, setArtist] = useState("");

  const [language, setLanguage] = useState("hindi");

  const [genre, setGenre] = useState("bollywood");

  const [mood, setMood] = useState("romantic");

  const [uploading, setUploading] = useState(false);

  const [error, setError] = useState("");

  const [success, setSuccess] = useState("");

  useEffect(() => {

    if (!open) {

      setFile(null);

      setTitle("");

      setArtist("");

      setLanguage("hindi");

      setGenre("bollywood");

      setMood("romantic");

      setUploading(false);

      setError("");

      setSuccess("");

    }

  }, [open]);

  function selectFile(nextFile) {

    setError("");

    setSuccess("");

    if (!nextFile) return;

    const isMp3 =

      nextFile.type === "audio/mpeg" ||

      /\.mp3$/i.test(nextFile.name);

    if (!isMp3) {

      setFile(null);

      setError("Only MP3 files are supported.");

      return;

    }

    if (nextFile.size > MAX_FILE_SIZE) {

      setFile(null);

      setError("Maximum file size is 20 MB.");

      return;

    }

    setFile(nextFile);

    if (!title.trim()) {

      setTitle(nextFile.name.replace(/\.mp3$/i, ""));

    }

  }

  async function submit(event) {

    event.preventDefault();

    if (!file) {

      setError("Choose an MP3 file first.");

      return;

    }

    if (!title.trim()) {

      setError("Please enter the song title.");

      return;

    }

    if (!artist.trim()) {

      setError("Please enter the artist name.");

      return;

    }

    if (file.size > MAX_FILE_SIZE) {

      setError("Maximum file size is 20 MB.");

      return;

    }

    setUploading(true);

    setError("");

    setSuccess("");

    try {

      const form = new FormData();

      form.append("file", file);

      form.append("title", title.trim());

      form.append("artist", artist.trim());

      form.append("language", language);

      form.append("genre", genre);

      form.append("mood", mood);

      const response = await fetch("/api/music/upload", {

        method: "POST",

        body: form,

      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok || !data?.success) {

        throw new Error(

          errorMessage(data, "Unable to upload this song.")

        );

      }

      const uploaded = data.song || data.item || data.data;

      setSuccess("Song uploaded successfully.");

      onUploaded?.(uploaded);

      window.setTimeout(() => {

        onClose?.();

      }, 650);

    } catch (err) {

      console.error("SYNCly_UPLOAD_UI_ERROR:", err);

      setError(err?.message || "Upload failed.");

    } finally {

      setUploading(false);

    }

  }

  if (!open) return null;

  return (

    <AnimatePresence>

      <motion.div

        className="fixed inset-0 z-[100] flex items-end justify-center bg-black/75 p-3 backdrop-blur-md sm:items-center sm:p-6"

        initial={{ opacity: 0 }}

        animate={{ opacity: 1 }}

        exit={{ opacity: 0 }}

        onMouseDown={(event) => {

          if (event.target === event.currentTarget && !uploading) {

            onClose?.();

          }

        }}

      >

        <motion.form

          onSubmit={submit}

          initial={{ opacity: 0, y: 28, scale: 0.98 }}

          animate={{ opacity: 1, y: 0, scale: 1 }}

          exit={{ opacity: 0, y: 22, scale: 0.98 }}

          transition={{ type: "spring", stiffness: 320, damping: 28 }}

          className="w-full max-w-lg overflow-hidden rounded-[28px] border border-white/[0.09] bg-[#0b0d10] shadow-2xl"

        >

          <div className="flex items-center justify-between border-b border-white/[0.06] px-5 py-4">

            <div>

              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#A6FF00]/70">

                Syncly library

              </p>

              <h2 className="mt-1 text-base font-semibold text-white">

                Upload a song

              </h2>

            </div>

            <GlassButton

              type="button"

              onClick={onClose}

              disabled={uploading}

              className="h-9 w-9 rounded-full"

              aria-label="Close upload dialog"

            >

              <X className="h-4 w-4" />

            </GlassButton>

          </div>

          <div className="p-5">

            <label className="block cursor-pointer rounded-[22px] border border-dashed border-white/[0.12] bg-white/[0.025] p-6 text-center transition hover:border-[#A6FF00]/25 hover:bg-white/[0.04]">

              <input

                type="file"

                accept=".mp3,audio/mpeg"

                className="hidden"

                disabled={uploading}

                onChange={(event) => {

                  selectFile(event.target.files?.[0] || null);

                  event.target.value = "";

                }}

              />

              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-white/[0.045]">

                <FileAudio className="h-6 w-6 text-white/30" />

              </div>

              <p className="mt-3 truncate px-3 text-sm text-white/65">

                {file ? file.name : "Choose an MP3 file"}

              </p>

              <p className="mt-1 text-[11px] text-white/25">

                MP3 · max 20 MB

              </p>

            </label>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">

              <input

                value={title}

                onChange={(e) => setTitle(e.target.value)}

                placeholder="Song title"

                maxLength={150}

                disabled={uploading}

                className="h-11 rounded-xl border border-white/[0.08] bg-white/[0.035] px-3 text-sm text-white outline-none placeholder:text-white/20 focus:border-[#A6FF00]/30"

              />

              <input

                value={artist}

                onChange={(e) => setArtist(e.target.value)}

                placeholder="Artist"

                maxLength={150}

                disabled={uploading}

                className="h-11 rounded-xl border border-white/[0.08] bg-white/[0.035] px-3 text-sm text-white outline-none placeholder:text-white/20 focus:border-[#A6FF00]/30"

              />

            </div>

            <div className="mt-3 grid gap-3 sm:grid-cols-3">

              <select

                value={language}

                onChange={(e) => setLanguage(e.target.value)}

                disabled={uploading}

                className="h-11 rounded-xl border border-white/[0.08] bg-[#111318] px-3 text-sm text-white outline-none focus:border-[#A6FF00]/30"

              >

                <option value="hindi">Hindi</option>

                <option value="bhojpuri">Bhojpuri</option>

                <option value="punjabi">Punjabi</option>

                <option value="english">English</option>

                <option value="tamil">Tamil</option>

                <option value="telugu">Telugu</option>

                <option value="bengali">Bengali</option>

                <option value="marathi">Marathi</option>

                <option value="gujarati">Gujarati</option>

                <option value="other">Other</option>

              </select>

              <select

                value={genre}

                onChange={(e) => setGenre(e.target.value)}

                disabled={uploading}

                className="h-11 rounded-xl border border-white/[0.08] bg-[#111318] px-3 text-sm text-white outline-none focus:border-[#A6FF00]/30"

              >

                <option value="bollywood">Bollywood</option>

                <option value="pop">Pop</option>

                <option value="hip-hop">Hip-Hop</option>

                <option value="indie">Indie</option>

                <option value="devotional">Devotional</option>

                <option value="folk">Folk</option>

                <option value="classical">Classical</option>

                <option value="edm">EDM</option>

                <option value="rock">Rock</option>

                <option value="r&b">R&amp;B</option>

                <option value="lofi">Lo-Fi</option>

                <option value="other">Other</option>

              </select>

              <select

                value={mood}

                onChange={(e) => setMood(e.target.value)}

                disabled={uploading}

                className="h-11 rounded-xl border border-white/[0.08] bg-[#111318] px-3 text-sm text-white outline-none focus:border-[#A6FF00]/30"

              >

                <option value="romantic">Romantic</option>

                <option value="chill">Chill</option>

                <option value="sad">Sad</option>

                <option value="party">Party</option>

                <option value="workout">Workout</option>

                <option value="focus">Focus</option>

                <option value="energetic">Energetic</option>

                <option value="happy">Happy</option>

                <option value="other">Other</option>

              </select>

            </div>

            <AnimatePresence mode="wait">

              {error ? (

                <motion.div

                  key="error"

                  initial={{ opacity: 0, y: -5 }}

                  animate={{ opacity: 1, y: 0 }}

                  exit={{ opacity: 0 }}

                  className="mt-3 rounded-xl border border-red-500/15 bg-red-500/[0.06] px-3 py-2.5 text-xs text-red-300"

                >

                  {error}

                </motion.div>

              ) : null}

              {success ? (

                <motion.div

                  key="success"

                  initial={{ opacity: 0, y: -5 }}

                  animate={{ opacity: 1, y: 0 }}

                  className="mt-3 flex items-center gap-2 rounded-xl border border-[#A6FF00]/15 bg-[#A6FF00]/[0.06] px-3 py-2.5 text-xs text-[#A6FF00]"

                >

                  <CheckCircle2 className="h-4 w-4" />

                  {success}

                </motion.div>

              ) : null}

            </AnimatePresence>

            <button

              type="submit"

              disabled={uploading || !file}

              className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#A6FF00] text-sm font-bold text-black transition hover:brightness-105 active:scale-[0.99] disabled:opacity-35"

            >

              {uploading ? (

                <>

                  <Loader2 className="h-4 w-4 animate-spin" />

                  Uploading...

                </>

              ) : (

                <>

                  <Upload className="h-4 w-4" />

                  Upload to Syncly

                </>

              )}

            </button>

          </div>

        </motion.form>

      </motion.div>

    </AnimatePresence>

  );

}

function RoomSongActions({
  song,
  open,
  onClose,
  onPlayNow,
  onAddQueue,
  onAddNext,
}) {
  if (!open || !song) return null;

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-[100] flex items-end justify-center bg-black/65 p-3 backdrop-blur-md sm:items-center sm:p-6"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onMouseDown={(event) => {
          if (event.target === event.currentTarget) onClose();
        }}
      >
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 16, scale: 0.98 }}
          transition={{ duration: 0.22 }}
          className="w-full max-w-[440px] overflow-hidden rounded-[26px] border border-white/[0.08] bg-[#101114] shadow-2xl"
        >
          <div className="flex items-center gap-3 border-b border-white/[0.06] p-4 sm:p-5">
            <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-white/[0.05]">
              <AlbumArt song={song} className="h-full w-full rounded-none border-0" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#A6FF00]/65">
                Room music
              </p>
              <p className="mt-1 truncate text-sm font-semibold text-white">
                {getDisplayTitle(song)}
              </p>
              <p className="mt-0.5 truncate text-[11px] text-white/35">
                {getArtist(song)}
              </p>
            </div>
            <button type="button" onClick={onClose} aria-label="Close song actions" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-white/35 transition hover:bg-white/[0.06] hover:text-white">
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="grid gap-2 p-3 sm:p-4">
            <button type="button" onClick={onPlayNow} className="flex min-h-14 items-center gap-3 rounded-2xl bg-[#A6FF00] px-4 text-left text-black transition hover:brightness-105 active:scale-[0.99]">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-black/10"><Play className="h-4 w-4 fill-current" /></span>
              <span><span className="block text-[13px] font-bold">Play now</span><span className="mt-0.5 block text-[10px] text-black/55">Replace the current room song immediately</span></span>
            </button>
            <button type="button" onClick={onAddQueue} className="flex min-h-14 items-center gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.035] px-4 text-left text-white transition hover:bg-white/[0.06] active:scale-[0.99]">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/[0.06]"><ListPlus className="h-4 w-4 text-[#A6FF00]" /></span>
              <span><span className="block text-[13px] font-semibold">Add to queue</span><span className="mt-0.5 block text-[10px] text-white/30">Put it at the end of the room queue</span></span>
            </button>
            <button type="button" onClick={onAddNext} className="flex min-h-14 items-center gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.035] px-4 text-left text-white transition hover:bg-white/[0.06] active:scale-[0.99]">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/[0.06]"><SkipForward className="h-4 w-4 text-white/65" /></span>
              <span><span className="block text-[13px] font-semibold">Play next</span><span className="mt-0.5 block text-[10px] text-white/30">Place it directly after the current song</span></span>
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

export default function MusicHome() {

  const router = useRouter();
  const searchParams = useSearchParams();
  const roomCode = String(searchParams.get("room") || "").trim().toUpperCase();
  const isRoomPicker = /^[A-Z2-9]{8}$/.test(roomCode);

  const [roomActionSong, setRoomActionSong] = useState(null);

  const [songs, setSongs] = useState([]);

  const [myUploads, setMyUploads] = useState([]);

  const [view, setView] = useState("discover");

  const [query, setQuery] = useState("");

  const [searchResults, setSearchResults] = useState([]);

  const [activeQuery, setActiveQuery] = useState("");

  const [activeLanguage, setActiveLanguage] = useState("All");

  const [activeMood, setActiveMood] = useState("");

  const [loading, setLoading] = useState(true);

  const [searching, setSearching] = useState(false);

  const [uploadsLoading, setUploadsLoading] = useState(false);

  const [error, setError] = useState("");

  const [uploadsError, setUploadsError] = useState("");

  const [menuOpen, setMenuOpen] = useState(false);

  const [uploadOpen, setUploadOpen] = useState(false);

  const loadMusic = useCallback(async (searchValue = "") => {

    try {

      setLoading(true);

      setError("");

      const cleanSearch = searchValue.trim();

      const url = cleanSearch

        ? `/api/music?q=${encodeURIComponent(cleanSearch)}`

        : "/api/music?limit=50";

      const response = await fetch(url, {

        cache: "no-store",

        headers: { Accept: "application/json" },

      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok || !data?.success) {

        throw new Error(

          errorMessage(data, "Unable to load music.")

        );

      }

      setSongs(Array.isArray(data.items) ? data.items : []);

    } catch (err) {

      console.error("SYNCly_MUSIC_LOAD_ERROR:", err);

      setError(err?.message || "Unable to load music.");

    } finally {

      setLoading(false);

    }

  }, []);

  const loadMyUploads = useCallback(async () => {

    try {

      setUploadsLoading(true);

      setUploadsError("");

      const response = await fetch("/api/music/mine", {

        cache: "no-store",

        headers: { Accept: "application/json" },

      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok || !data?.success) {

        throw new Error(

          errorMessage(data, "Unable to load your uploads.")

        );

      }

      setMyUploads(Array.isArray(data.items) ? data.items : []);

    } catch (err) {

      console.error("SYNCly_MY_UPLOADS_ERROR:", err);

      setUploadsError(

        err?.message || "Unable to load your uploads."

      );

    } finally {

      setUploadsLoading(false);

    }

  }, []);

  useEffect(() => {

    loadMusic();

  }, [loadMusic]);

  function openSong(song) {

    const id = getSongId(song);

    if (!id) {
      setError("This song has no valid ID.");
      return;
    }

    if (isRoomPicker) {
      setRoomActionSong(song);
      return;
    }

    router.push(`/music/${encodeURIComponent(id)}`);

  }

  function sendRoomSong(action) {

    const id = getSongId(roomActionSong);

    if (!isRoomPicker || !id) {
      setRoomActionSong(null);
      return;
    }

    setRoomActionSong(null);

    if (action === "play") {
      router.replace(`/room/${encodeURIComponent(roomCode)}?song=${encodeURIComponent(id)}`);
      return;
    }

    router.replace(`/room/${encodeURIComponent(roomCode)}?queue=${encodeURIComponent(action)}&queueSong=${encodeURIComponent(id)}`);

  }

  async function searchMusic(value) {

    const searchValue = value.trim();

    if (!searchValue) {

      setActiveQuery("");

      setSearchResults([]);

      return;

    }

    try {

      setSearching(true);

      setError("");

      const response = await fetch(

        `/api/music?q=${encodeURIComponent(searchValue)}`,

        {

          cache: "no-store",

          headers: { Accept: "application/json" },

        }

      );

      const data = await response.json().catch(() => ({}));

      if (!response.ok || !data?.success) {

        throw new Error(errorMessage(data, "Search failed."));

      }

      setActiveQuery(searchValue);

      setSearchResults(

        Array.isArray(data.items) ? data.items : []

      );

    } catch (err) {

      console.error("SYNCly_SEARCH_ERROR:", err);

      setError(err?.message || "Search failed.");

    } finally {

      setSearching(false);

    }

  }

  function handleSubmit(event) {

    event.preventDefault();

    setActiveLanguage("All");

    setActiveMood("");

    searchMusic(query);

  }

  function clearSearch() {

    setQuery("");

    setActiveQuery("");

    setSearchResults([]);

    setError("");

    loadMusic();

  }

  async function handleLanguage(category) {

    setActiveLanguage(category.id);

    setActiveMood("");

    setMenuOpen(false);

    setError("");

    if (category.id === "All") {

      setQuery("");

      setActiveQuery("");

      setSearchResults([]);

      await loadMusic();

      return;

    }

    try {

      setLoading(true);

      const response = await fetch(

        `/api/music?language=${encodeURIComponent(

          category.id.toLowerCase()

        )}&limit=50`,

        {

          cache: "no-store",

          headers: {

            Accept: "application/json",

          },

        }

      );

      const data = await response.json().catch(() => ({}));

      if (!response.ok || !data?.success) {

        throw new Error(

          errorMessage(

            data,

            "Unable to load this language."

          )

        );

      }

      setQuery("");

      setActiveQuery("");

      setSearchResults([]);

      setSongs(

        Array.isArray(data.items)

          ? data.items

          : []

      );

    } catch (err) {

      console.error(

        "SYNCly_LANGUAGE_FILTER_ERROR:",

        err

      );

      setError(

        err?.message ||

        "Unable to filter music."

      );

    } finally {

      setLoading(false);

    }

  }

  async function handleMood(mood) {

    setActiveMood(mood.id);

    setActiveLanguage("All");

    setMenuOpen(false);

    setError("");

    try {

      setLoading(true);

      const response = await fetch(

        `/api/music?mood=${encodeURIComponent(

          mood.id.toLowerCase()

        )}&limit=50`,

        {

          cache: "no-store",

          headers: {

            Accept: "application/json",

          },

        }

      );

      const data = await response.json().catch(() => ({}));

      if (!response.ok || !data?.success) {

        throw new Error(

          errorMessage(

            data,

            "Unable to load this mood."

          )

        );

      }

      setQuery("");

      setActiveQuery("");

      setSearchResults([]);

      setSongs(

        Array.isArray(data.items)

          ? data.items

          : []

      );

    } catch (err) {

      console.error(

        "SYNCly_MOOD_FILTER_ERROR:",

        err

      );

      setError(

        err?.message ||

        "Unable to filter music."

      );

    } finally {

      setLoading(false);

    }

  }

  function handleUploaded(song) {

    if (!song) return;

    const id = getSongId(song);

    setSongs((current) => [

      song,

      ...current.filter((item) => getSongId(item) !== id),

    ]);

    setMyUploads((current) => [

      song,

      ...current.filter((item) => getSongId(item) !== id),

    ]);

    setView("uploads");

    setActiveQuery("");

    setSearchResults([]);

    setActiveLanguage("All");

    setActiveMood("");

  }

  function openUploads() {

    setMenuOpen(false);

    setView("uploads");

    setActiveQuery("");

    setSearchResults([]);

    setActiveLanguage("All");

    setActiveMood("");

    loadMyUploads();

  }

  function showDiscover() {

    setView("discover");

    setMenuOpen(false);

    setActiveQuery("");

    setSearchResults([]);

    setActiveLanguage("All");

    setActiveMood("");

  }

  const visibleSearchResults = useMemo(

    () => searchResults.slice(0, 50),

    [searchResults]

  );

  const featuredSong = useMemo(() => {

    if (!songs.length) return null;

    const withArtwork = songs.find((song) => getArtwork(song));

    return withArtwork || songs[0];

  }, [songs]);

  const newSongs = useMemo(

    () => songs.slice(0, 8),

    [songs]

  );

  const popularSongs = useMemo(() => {

    return [...songs]

      .sort(

        (a, b) =>

          Number(b?.playCount || 0) -

          Number(a?.playCount || 0)

      )

      .slice(0, 6);

  }, [songs]);

  const recentSongs = useMemo(

    () => songs.slice(0, 12),

    [songs]

  );

  return (

    <>
      <RoomSongActions
        song={roomActionSong}
        open={Boolean(roomActionSong) && isRoomPicker}
        onClose={() => setRoomActionSong(null)}
        onPlayNow={() => sendRoomSong("play")}
        onAddQueue={() => sendRoomSong("add")}
        onAddNext={() => sendRoomSong("add-next")}
      />

    <main className="min-h-screen overflow-x-hidden bg-[#050607] text-white">

      <div className="pointer-events-none fixed inset-0 -z-10">

        <div className="absolute left-[55%] top-[-10%] h-[520px] w-[520px] rounded-full bg-[#A6FF00]/[0.045] blur-[120px]" />

        <div className="absolute left-[-10%] top-[35%] h-[420px] w-[420px] rounded-full bg-white/[0.018] blur-[120px]" />

      </div>

      {/* Desktop sidebar — intentionally separate from the mobile nav. */}

      <aside className="fixed inset-y-0 left-0 z-50 hidden w-[235px] border-r border-white/[0.06] bg-[#050607]/90 px-4 py-6 backdrop-blur-2xl lg:block">

        <Link href="/dashboard" className="block px-3">

          <span className="text-xl font-semibold tracking-[-0.05em]">

            sync<span className="text-[#A6FF00]">ly</span>

          </span>

        </Link>

        <nav className="mt-9 space-y-1">

          <SidebarLink href="/dashboard" icon={ArrowLeft}>

            Dashboard

          </SidebarLink>

          <SidebarLink href="/music" icon={Compass} active>

            Discover

          </SidebarLink>

          <button

            type="button"

            onClick={openUploads}

            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-white/35 transition hover:bg-white/[0.035] hover:text-white/75"

          >

            <Library className="h-4 w-4" />

            My uploads

          </button>

          <SidebarLink href="/dashboard/rooms" icon={History}>

            Your rooms

          </SidebarLink>

        </nav>

        <div className="absolute bottom-7 left-4 right-4">

          <button

            type="button"

            onClick={() => setUploadOpen(true)}

            className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#A6FF00] text-xs font-bold text-black transition hover:brightness-105 active:scale-[0.99]"

          >

            <Upload className="h-4 w-4" />

            Upload song

          </button>

          <p className="mt-3 px-1 text-[9px] leading-4 text-white/20">

            Upload only music you have the right to share.

          </p>

        </div>

      </aside>

      <div className="lg:pl-[235px]">

        <header className="sticky top-0 z-40 border-b border-white/[0.05] bg-[#050607]/80 backdrop-blur-2xl">

          <div className="mx-auto flex h-16 max-w-[1400px] items-center gap-3 px-4 sm:px-6 lg:h-[72px] lg:px-8">

            <button

              type="button"

              onClick={() => setMenuOpen(true)}

              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/[0.07] bg-white/[0.03] lg:hidden"

              aria-label="Open menu"

            >

              <Menu className="h-5 w-5" />

            </button>

            <Link

              href="/dashboard"

              className="shrink-0 lg:hidden"

            >

              <span className="font-semibold tracking-[-0.04em]">

                sync<span className="text-[#A6FF00]">ly</span>

              </span>

            </Link>

            <form

              onSubmit={handleSubmit}

              className="ml-auto flex h-10 w-full max-w-[620px] items-center rounded-xl border border-white/[0.07] bg-white/[0.035] px-3 transition focus-within:border-white/[0.15] focus-within:bg-white/[0.045]"

            >

              {searching ? (

                <Loader2 className="h-4 w-4 animate-spin text-white/25" />

              ) : (

                <Search className="h-4 w-4 text-white/25" />

              )}

              <input

                value={query}

                onChange={(e) => setQuery(e.target.value)}

                placeholder="Search songs, artists..."

                className="min-w-0 flex-1 bg-transparent px-2 text-sm text-white outline-none placeholder:text-white/20"

                aria-label="Search music"

              />

              {query ? (

                <button

                  type="button"

                  onClick={clearSearch}

                  className="flex h-7 w-7 items-center justify-center rounded-lg text-white/25 transition hover:bg-white/[0.06] hover:text-white"

                  aria-label="Clear search"

                >

                  <X className="h-3.5 w-3.5" />

                </button>

              ) : null}

            </form>

            <Link

              href="/settings"

              className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/[0.07] bg-white/[0.03] text-white/45 transition hover:border-white/[0.12] hover:text-white sm:flex"

              aria-label="Profile"

            >

              <UserCircle2 className="h-5 w-5" />

            </Link>

          </div>

        </header>

        <div className="mx-auto max-w-[1400px] px-4 pb-28 pt-6 sm:px-6 lg:px-8 lg:pb-12 lg:pt-9">

          {error ? (

            <motion.div

              initial={{ opacity: 0, y: -8 }}

              animate={{ opacity: 1, y: 0 }}

              className="mb-6 flex items-center justify-between gap-4 rounded-2xl border border-red-500/15 bg-red-500/[0.05] px-4 py-3 text-xs text-red-300"

            >

              <span>{error}</span>

              <button

                type="button"

                onClick={() => setError("")}

                className="shrink-0 text-red-200/50 hover:text-red-200"

                aria-label="Dismiss error"

              >

                <X className="h-4 w-4" />

              </button>

            </motion.div>

          ) : null}

          {isRoomPicker ? (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-6 flex flex-col gap-3 rounded-2xl border border-[#A6FF00]/15 bg-[#A6FF00]/[0.045] px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#A6FF00]/70">
                  Room music picker
                </p>
                <p className="mt-1 truncate text-xs text-white/55">
                  Select a song to send it to room {roomCode}.
                </p>
              </div>
              <button
                type="button"
                onClick={() => router.replace(`/room/${encodeURIComponent(roomCode)}`)}
                className="shrink-0 rounded-full border border-white/[0.08] bg-white/[0.04] px-3.5 py-2 text-[10px] font-semibold text-white/55 transition hover:bg-white/[0.07] hover:text-white"
              >
                Back to room
              </button>
            </motion.div>
          ) : null}

          {activeQuery ? (

            <section>

              <div className="mb-6 flex items-end justify-between gap-4">

                <div className="min-w-0">

                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#A6FF00]/65">

                    Search

                  </p>

                  <h1 className="mt-1 truncate text-2xl font-semibold tracking-[-0.04em] sm:text-3xl">

                    {activeQuery}

                  </h1>

                  <p className="mt-1 text-xs text-white/30">

                    {visibleSearchResults.length} result

                    {visibleSearchResults.length === 1 ? "" : "s"}

                  </p>

                </div>

                <button

                  type="button"

                  onClick={clearSearch}

                  className="shrink-0 text-xs text-white/35 transition hover:text-white"

                >

                  Clear

                </button>

              </div>

              {searching ? (

                <div className="flex min-h-[420px] items-center justify-center">

                  <div className="flex items-center gap-3 text-sm text-white/30">

                    <Loader2 className="h-5 w-5 animate-spin" />

                    Searching Syncly...

                  </div>

                </div>

              ) : visibleSearchResults.length ? (

                <div className="mx-auto max-w-5xl divide-y divide-white/[0.045]">

                  {visibleSearchResults.map((song, index) => (

                    <SearchResult

                      key={`${getSongId(song)}-${index}`}

                      song={song}

                      index={index}

                      onOpen={openSong}

                    />

                  ))}

                </div>

              ) : (

                <div className="rounded-[24px] border border-white/[0.06] bg-white/[0.02] px-5 py-24 text-center">

                  <Search className="mx-auto h-7 w-7 text-white/15" />

                  <p className="mt-4 text-sm text-white/35">

                    No songs found for “{activeQuery}”.

                  </p>

                  <button

                    type="button"

                    onClick={clearSearch}

                    className="mt-5 rounded-full bg-white px-4 py-2.5 text-xs font-semibold text-black"

                  >

                    Back to Discover

                  </button>

                </div>

              )}

            </section>

          ) : view === "uploads" ? (

            <section>

              <div className="mb-7 flex items-end justify-between gap-4">

                <div>

                  <button

                    type="button"

                    onClick={showDiscover}

                    className="mb-5 flex items-center gap-1.5 text-xs text-white/30 transition hover:text-white"

                  >

                    <ArrowLeft className="h-3.5 w-3.5" />

                    Back to music

                  </button>

                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#A6FF00]/65">

                    Your library

                  </p>

                  <h1 className="mt-1 text-2xl font-semibold tracking-[-0.04em] sm:text-3xl">

                    My uploads

                  </h1>

                  <p className="mt-1 text-xs text-white/30">

                    Music you have added to Syncly.

                  </p>

                </div>

                <GlassButton

                  type="button"

                  onClick={() => setUploadOpen(true)}

                  className="h-10 gap-2 px-3 text-xs"

                >

                  <Upload className="h-3.5 w-3.5" />

                  Upload

                </GlassButton>

              </div>

              {uploadsError ? (

                <div className="rounded-2xl border border-red-500/15 bg-red-500/[0.05] p-4 text-xs text-red-300">

                  {uploadsError}

                </div>

              ) : uploadsLoading ? (

                <div className="flex min-h-[360px] items-center justify-center text-sm text-white/30">

                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />

                  Loading your uploads...

                </div>

              ) : myUploads.length ? (

                <div className="grid grid-cols-2 gap-x-3 gap-y-9 min-[520px]:grid-cols-3 md:grid-cols-4 md:gap-x-5 xl:grid-cols-5 2xl:grid-cols-6">

                  {myUploads.map((song, index) => (

                    <SongCard

                      key={`${getSongId(song)}-upload`}

                      song={song}

                      index={index}

                      onOpen={openSong}

                    />

                  ))}

                </div>

              ) : (

                <div className="rounded-[24px] border border-white/[0.06] bg-white/[0.02] px-5 py-24 text-center">

                  <Library className="mx-auto h-7 w-7 text-white/15" />

                  <p className="mt-4 text-sm text-white/35">

                    You have not uploaded any songs yet.

                  </p>

                  <button

                    type="button"

                    onClick={() => setUploadOpen(true)}

                    className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#A6FF00] px-4 py-2.5 text-xs font-bold text-black"

                  >

                    <Upload className="h-3.5 w-3.5" />

                    Upload a song

                  </button>

                </div>

              )}

            </section>

          ) : loading ? (

            <div className="flex min-h-[620px] items-center justify-center">

              <div className="flex flex-col items-center">

                <div className="relative flex h-12 w-12 items-center justify-center">

                  <span className="absolute inset-0 animate-ping rounded-full bg-[#A6FF00]/10" />

                  <span className="absolute inset-1 rounded-full border border-[#A6FF00]/20" />

                  <span className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-[#A6FF00] text-black">

                    <Music2 className="h-4 w-4" />

                  </span>

                </div>

                <p className="mt-4 text-[11px] font-medium tracking-[0.08em] text-white/35">

                  Loading Syncly music...

                </p>

              </div>

            </div>

          ) : (

            <section>

              {/* Hero */}

              <motion.div

                initial={{ opacity: 0, y: 14 }}

                animate={{ opacity: 1, y: 0 }}

                transition={{ duration: 0.5 }}

              >

                <div className="mb-6 flex items-end justify-between gap-4">

                  <div>

                    <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#A6FF00]/65">

                      Discover

                    </p>

                    <h1 className="mt-1 text-3xl font-semibold tracking-[-0.05em] sm:text-4xl lg:text-5xl">

                      Find your next song.

                    </h1>

                    <p className="mt-2 max-w-xl text-xs leading-5 text-white/32 sm:text-sm">

                      Explore music shared across Syncly and find something that fits the moment.

                    </p>

                  </div>

                  <span className="hidden shrink-0 text-xs text-white/25 sm:block">

                    {songs.length} songs

                  </span>

                </div>

                {featuredSong ? (

                  <FeaturedSong

                    song={featuredSong}

                    onOpen={openSong}

                  />

                ) : (

                  <div className="rounded-[28px] border border-white/[0.06] bg-white/[0.02] px-5 py-24 text-center">

                    <Music2 className="mx-auto h-8 w-8 text-white/15" />

                    <p className="mt-4 text-sm text-white/35">

                      No songs in the Syncly library yet.

                    </p>

                    <button

                      type="button"

                      onClick={() => setUploadOpen(true)}

                      className="mt-5 rounded-full bg-[#A6FF00] px-4 py-2.5 text-xs font-bold text-black"

                    >

                      Upload a song

                    </button>

                  </div>

                )}

              </motion.div>

              {songs.length ? (

                <>

                  {/* Languages */}

                  <section className="mt-10 sm:mt-12">

                    <SectionHeading

                      eyebrow="Browse"

                      title="Languages"

                      action={

                        activeLanguage !== "All"

                          ? "Reset"

                          : undefined

                      }

                      onAction={() => {

                        setActiveLanguage("All");

                        setActiveMood("");

                        setQuery("");

                        setActiveQuery("");

                        setSearchResults([]);

                        loadMusic();

                      }}

                    />

                    <div className="-mx-4 flex gap-3 overflow-x-auto px-4 pb-2 scrollbar-none sm:-mx-6 sm:px-6 lg:mx-0 lg:grid lg:grid-cols-3 lg:gap-4 lg:overflow-visible lg:px-0 xl:grid-cols-6">

                      <CategoryCard

                        category={{

                          id: "All",

                          label: "All music",

                          subtitle: `${songs.length} songs`,

                          icon: "♪",

                        }}

                        index={0}

                        active={activeLanguage === "All"}

                        onClick={() => {

                          setActiveLanguage("All");

                          setActiveMood("");

                          setQuery("");

                          setActiveQuery("");

                          setSearchResults([]);

                          loadMusic();

                        }}

                      />

                      {LANGUAGE_CATEGORIES.map((category, index) => (

                        <CategoryCard

                          key={category.id}

                          category={category}

                          index={index + 1}

                          active={activeLanguage === category.id}

                          onClick={() => handleLanguage(category)}

                        />

                      ))}

                    </div>

                  </section>

                  {/* Moods */}

                  <section className="mt-10 sm:mt-12">

                    <SectionHeading

                      eyebrow="Set the vibe"

                      title="Moods"

                    />

                    <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 scrollbar-none sm:-mx-6 sm:px-6 lg:mx-0 lg:px-0">

                      {MOOD_CATEGORIES.map((mood) => (

                        <MoodPill

                          key={mood.id}

                          mood={mood}

                          active={activeMood === mood.id}

                          onClick={() => handleMood(mood)}

                        />

                      ))}

                    </div>

                  </section>

                  {/* New releases */}

                  <section className="mt-12 sm:mt-14">

                    <SectionHeading

                      eyebrow="Fresh"

                      title="New releases"

                      action="See all"

                      onAction={() => {

                        const target = document.getElementById(

                          "all-syncly-music"

                        );

                        target?.scrollIntoView({

                          behavior: "smooth",

                          block: "start",

                        });

                      }}

                    />

                    <div className="-mx-4 flex gap-4 overflow-x-auto px-4 pb-3 scrollbar-none sm:-mx-6 sm:px-6 lg:mx-0 lg:grid lg:grid-cols-4 lg:gap-5 lg:overflow-visible lg:px-0 xl:grid-cols-4 2xl:grid-cols-6">

                      {newSongs.map((song, index) => (

                        <div

                          key={`${getSongId(song)}-new`}

                          className="w-[156px] shrink-0 sm:w-[180px] lg:w-auto"

                        >

                          <SongCard

                            song={song}

                            index={index}

                            onOpen={openSong}

                          />

                        </div>

                      ))}

                    </div>

                  </section>

                  {/* Popular */}

                  <section className="mt-12 sm:mt-14">

                    <SectionHeading

                      eyebrow="Most played"

                      title="Popular on Syncly"

                    />

                    <div className="grid gap-2 lg:grid-cols-2 lg:gap-x-8">

                      {popularSongs.map((song, index) => (

                        <SearchResult

                          key={`${getSongId(song)}-popular`}

                          song={song}

                          index={index}

                          onOpen={openSong}

                        />

                      ))}

                    </div>

                  </section>

                  {/* Recently added */}

                  <section

                    id="all-syncly-music"

                    className="mt-12 scroll-mt-24 sm:mt-14"

                  >

                    <SectionHeading

                      eyebrow="Shared library"

                      title="Recently added"

                      action={`${songs.length} total`}

                    />

                    <div className="grid grid-cols-2 gap-x-3 gap-y-9 min-[520px]:grid-cols-3 md:grid-cols-4 md:gap-x-5 xl:grid-cols-5 2xl:grid-cols-6">

                      {recentSongs.map((song, index) => (

                        <SongCard

                          key={`${getSongId(song)}-recent`}

                          song={song}

                          index={index}

                          onOpen={openSong}

                        />

                      ))}

                    </div>

                  </section>

                </>

              ) : null}

            </section>

          )}

        </div>

      </div>

      {/* Mobile drawer. Existing DashboardMobileNav below remains untouched. */}

      <AnimatePresence>

        {menuOpen ? (

          <motion.div

            className="fixed inset-0 z-[90] bg-black/70 backdrop-blur-sm lg:hidden"

            initial={{ opacity: 0 }}

            animate={{ opacity: 1 }}

            exit={{ opacity: 0 }}

            onMouseDown={(event) => {

              if (event.target === event.currentTarget) {

                setMenuOpen(false);

              }

            }}

          >

            <motion.aside

              initial={{ x: -320 }}

              animate={{ x: 0 }}

              exit={{ x: -320 }}

              transition={{

                type: "spring",

                stiffness: 320,

                damping: 30,

              }}

              className="flex h-full w-[min(84vw,330px)] flex-col border-r border-white/[0.07] bg-[#080a0c] p-5"

            >

              <div className="flex items-center justify-between">

                <Link

                  href="/dashboard"

                  onClick={() => setMenuOpen(false)}

                  className="text-xl font-semibold tracking-[-0.05em]"

                >

                  sync<span className="text-[#A6FF00]">ly</span>

                </Link>

                <GlassButton

                  type="button"

                  onClick={() => setMenuOpen(false)}

                  className="h-9 w-9 rounded-full"

                  aria-label="Close menu"

                >

                  <X className="h-4 w-4" />

                </GlassButton>

              </div>

              <nav className="mt-10 space-y-1">

                <SidebarLink href="/dashboard" icon={ArrowLeft}>

                  Dashboard

                </SidebarLink>

                <button

                  type="button"

                  onClick={showDiscover}

                  className="flex w-full items-center gap-3 rounded-xl bg-white/[0.065] px-3 py-3 text-sm text-white"

                >

                  <Compass className="h-4 w-4" />

                  Discover

                </button>

                <button

                  type="button"

                  onClick={openUploads}

                  className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm text-white/40 transition hover:bg-white/[0.04] hover:text-white"

                >

                  <Library className="h-4 w-4" />

                  My uploads

                </button>

                <SidebarLink

                  href="/dashboard/rooms"

                  icon={History}

                >

                  Your rooms

                </SidebarLink>

                <SidebarLink

                  href="/settings"

                  icon={UserCircle2}

                >

                  Profile & settings

                </SidebarLink>

              </nav>

              <div className="mt-auto">

                <button

                  type="button"

                  onClick={() => {

                    setMenuOpen(false);

                    setUploadOpen(true);

                  }}

                  className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#A6FF00] text-xs font-bold text-black"

                >

                  <Upload className="h-4 w-4" />

                  Upload song

                </button>

                <p className="mt-4 text-[10px] leading-4 text-white/20">

                  Upload only music you have the right to share.

                  Files are validated by the server before entering

                  the shared library.

                </p>

              </div>

            </motion.aside>

          </motion.div>

        ) : null}

      </AnimatePresence>

      <UploadModal

        open={uploadOpen}

        onClose={() => setUploadOpen(false)}

        onUploaded={handleUploaded}

      />

      {/* DO NOT REMOVE OR REPLACE: existing dashboard mobile navigation. */}

      <DashboardMobileNav />

    </main>
    </>

  );

}