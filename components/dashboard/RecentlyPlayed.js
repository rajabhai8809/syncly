import Link from "next/link";
import { ArrowRight, Clock3, Music2 } from "lucide-react";

export default function RecentlyPlayed() {
  const recentlyPlayed = [];

  return (
    <section>
      <div className="mb-4 flex items-end justify-between gap-4 px-1">
        <div>
          <p className="text-[9px] font-semibold uppercase tracking-[0.25em] text-white/25">
            Listening history
          </p>

          <h2 className="mt-1 text-sm font-medium text-white/70">
            Recently played
          </h2>
        </div>

        {recentlyPlayed.length > 0 && (
          <Link
            href="/library/history"
            className="group flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-[0.12em] text-white/30 transition hover:text-white/70"
          >
            View history

            <ArrowRight
              size={13}
              className="transition-transform group-hover:translate-x-0.5"
            />
          </Link>
        )}
      </div>

      {recentlyPlayed.length > 0 ? (
        <div className="divide-y divide-white/[0.06] overflow-hidden rounded-2xl border border-white/[0.07] bg-white/[0.02]">
          {recentlyPlayed.map((song) => (
            <SongRow key={song.id} song={song} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-white/[0.07] bg-white/[0.015] px-5 py-8 text-center sm:py-10">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/[0.07] bg-white/[0.025]">
            <Music2
              size={18}
              strokeWidth={1.6}
              className="text-white/25"
            />
          </div>

          <h3 className="mt-4 text-sm font-medium text-white/55">
            Your listening history is empty.
          </h3>

          <p className="mt-1.5 max-w-sm text-xs leading-5 text-white/20">
            Songs you listen to in Syncly rooms will appear here.
          </p>

          <div className="mt-4 flex items-center gap-2 text-[9px] uppercase tracking-[0.12em] text-white/15">
            <Clock3 size={12} />
            Waiting for your first session
          </div>
        </div>
      )}
    </section>
  );
}

function SongRow({ song }) {
  return (
    <Link
      href={`/music/${song.id}`}
      className="group flex items-center gap-3 px-4 py-3 transition hover:bg-white/[0.025] sm:px-5"
    >
      <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-white/[0.05]">
        {song.artwork ? (
          <img
            src={song.artwork}
            alt=""
            className="h-full w-full object-cover"
          />
        ) : (
          <Music2 size={16} className="text-white/25" />
        )}
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate text-xs font-medium text-white/65">
          {song.title}
        </p>

        <p className="mt-0.5 truncate text-[10px] text-white/25">
          {song.artist}
        </p>
      </div>

      <span className="text-[9px] text-white/20">
        {song.duration}
      </span>
    </Link>
  );
}