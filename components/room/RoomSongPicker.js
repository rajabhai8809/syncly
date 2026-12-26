"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Loader2, Music2, Search, X, Upload } from "lucide-react";
import Link from "next/link";

const ACCENT = "#A6FF00";

function getSongId(song) {
  return String(song?.id || song?._id || "");
}

function getArtwork(song) {
  return song?.artwork || song?.artworkUrl || song?.cover || song?.image || null;
}

function formatTime(value) {
  const seconds = Math.max(0, Number(value) || 0);
  const minutes = Math.floor(seconds / 60);
  const rest = Math.floor(seconds % 60);
  return `${minutes}:${String(rest).padStart(2, "0")}`;
}

function getErrorMessage(data, fallback) {
  return data?.message || data?.error || fallback;
}

export default function RoomSongPicker({ open, onClose, onSelect, currentSongId }) {
  const [songs, setSongs] = useState([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [selectingId, setSelectingId] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;

    let cancelled = false;

    async function loadSongs() {
      setLoading(true);
      setError("");

      try {
        const response = await fetch("/api/music?limit=40", {
          cache: "no-store",
          credentials: "include",
          headers: { Accept: "application/json" },
        });

        const data = await response.json().catch(() => ({}));

        if (!response.ok || !data?.success) {
          throw new Error(getErrorMessage(data, "Unable to load the Syncly library."));
        }

        if (!cancelled) {
          setSongs(Array.isArray(data.items) ? data.items : []);
        }
      } catch (loadError) {
        if (!cancelled) {
          console.error("SYNCly_ROOM_SONG_PICKER_LOAD_ERROR:", loadError);
          setError(loadError?.message || "Unable to load songs.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadSongs();

    return () => {
      cancelled = true;
    };
  }, [open]);

  function closePicker() {
    setQuery("");
    setSelectingId("");
    setError("");
    onClose?.();
  }

  if (!open) return null;

  if (!open) return null;

  const normalizedQuery = query.trim().toLowerCase();
  const filteredSongs = normalizedQuery
    ? songs.filter((song) => {
        const title = String(song?.title || "").toLowerCase();
        const artist = String(song?.artist || "").toLowerCase();
        return title.includes(normalizedQuery) || artist.includes(normalizedQuery);
      })
    : songs;

  async function selectSong(song) {
    const id = getSongId(song);
    if (!id || selectingId) return;

    setSelectingId(id);
    setError("");

    try {
      await onSelect?.(song);
      onClose?.();
    } catch (selectError) {
      console.error("SYNCly_ROOM_SONG_SELECT_ERROR:", selectError);
      setError(selectError?.message || "Unable to select this song.");
    } finally {
      setSelectingId("");
    }
  }

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-[120] flex items-end justify-center bg-black/75 p-3 backdrop-blur-md sm:items-center sm:p-6"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onMouseDown={(event) => {
          if (event.target === event.currentTarget && !selectingId) closePicker();
        }}
      >
        <motion.div
          initial={{ opacity: 0, y: 28, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 22, scale: 0.98 }}
          transition={{ type: "spring", stiffness: 330, damping: 30 }}
          className="flex max-h-[82svh] w-full max-w-xl flex-col overflow-hidden rounded-[28px] border border-white/[0.09] bg-[#0a0b0d] shadow-2xl shadow-black/70"
        >
          <div className="flex items-center justify-between border-b border-white/[0.06] px-5 py-4 sm:px-6">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#A6FF00] text-black">
                <Music2 className="h-4 w-4" />
              </div>
              <div>
                <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-[#A6FF00]/65">
                  Room music
                </p>
                <h2 className="mt-0.5 text-base font-semibold text-white">
                  Choose a song
                </h2>
              </div>
            </div>

            <button
              type="button"
              onClick={closePicker}
              disabled={Boolean(selectingId)}
              aria-label="Close song picker"
              className="flex h-9 w-9 items-center justify-center rounded-full text-white/35 transition hover:bg-white/[0.06] hover:text-white disabled:pointer-events-none disabled:opacity-30"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="border-b border-white/[0.06] p-4 sm:p-5">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/25" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search songs or artists..."
                autoFocus
                className="h-11 w-full rounded-xl border border-white/[0.07] bg-white/[0.025] pl-10 pr-4 text-sm text-white outline-none transition placeholder:text-white/20 focus:border-[#A6FF00]/25 focus:bg-white/[0.04]"
              />
            </div>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto p-3 sm:p-4">
            {loading ? (
              <div className="flex min-h-[260px] items-center justify-center text-white/25">
                <div className="flex items-center gap-2 text-xs">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Loading your library...
                </div>
              </div>
            ) : error && songs.length === 0 ? (
              <div className="flex min-h-[260px] flex-col items-center justify-center px-6 text-center">
                <p className="text-sm font-medium text-white/60">Couldn&apos;t load music</p>
                <p className="mt-2 max-w-sm text-xs leading-5 text-white/25">{error}</p>
                <button
                  type="button"
                  onClick={() => window.location.reload()}
                  className="mt-5 rounded-xl border border-white/[0.08] px-4 py-2.5 text-[10px] font-semibold uppercase tracking-wider text-white/50 hover:text-white"
                >
                  Retry
                </button>
              </div>
            ) : filteredSongs.length === 0 ? (
              <div className="flex min-h-[260px] flex-col items-center justify-center px-6 text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#A6FF00]/10 bg-[#A6FF00]/[0.035] text-[#A6FF00]/60">
                  <Music2 className="h-6 w-6" />
                </div>
                <p className="mt-5 text-sm font-semibold text-white/65">
                  {songs.length ? "No matching songs" : "Your library is empty"}
                </p>
                <p className="mt-2 max-w-xs text-xs leading-5 text-white/25">
                  {songs.length
                    ? "Try another title or artist."
                    : "Upload an MP3 to Syncly first, then come back here."}
                </p>
                {!songs.length && (
                  <Link
                    href="/music"
                    className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#A6FF00] px-4 py-2.5 text-[10px] font-bold uppercase tracking-wider text-black"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    Open music library
                  </Link>
                )}
              </div>
            ) : (
              <div className="space-y-1.5">
                {filteredSongs.map((song, index) => {
                  const id = getSongId(song);
                  const artwork = getArtwork(song);
                  const active = id === String(currentSongId || "");
                  const selecting = selectingId === id;

                  return (
                    <motion.button
                      key={id || `song-${index}`}
                      type="button"
                      onClick={() => selectSong(song)}
                      disabled={!id || Boolean(selectingId)}
                      whileTap={{ scale: 0.99 }}
                      className={`group flex w-full items-center gap-3 rounded-2xl p-2.5 text-left transition ${
                        active
                          ? "border border-[#A6FF00]/15 bg-[#A6FF00]/[0.055]"
                          : "border border-transparent hover:border-white/[0.05] hover:bg-white/[0.035]"
                      } disabled:pointer-events-none disabled:opacity-55`}
                    >
                      <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-white/[0.05]">
                        {artwork ? (
                          <img src={artwork} alt="" className="h-full w-full object-cover" />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-white/20">
                            <Music2 className="h-5 w-5" />
                          </div>
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-white/80">
                          {song?.title || "Untitled"}
                        </p>
                        <p className="mt-0.5 truncate text-[11px] text-white/30">
                          {song?.artist || "Unknown artist"}
                        </p>
                      </div>

                      <div className="shrink-0 text-right">
                        {selecting ? (
                          <Loader2 className="h-4 w-4 animate-spin text-[#A6FF00]" />
                        ) : active ? (
                          <span className="rounded-full bg-[#A6FF00]/10 px-2 py-1 text-[8px] font-bold uppercase tracking-wider text-[#A6FF00]/80">
                            Selected
                          </span>
                        ) : (
                          <span className="text-[10px] text-white/20">
                            {formatTime(song?.duration)}
                          </span>
                        )}
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="border-t border-white/[0.06] px-5 py-3.5 text-center">
            <p className="text-[9px] leading-4 text-white/20">
              Everyone in this room will receive the selected song.
            </p>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
