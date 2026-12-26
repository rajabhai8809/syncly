import { notFound } from "next/navigation";
import SongPlayerPage from "@/components/music/SongPlayerPage";

export const dynamic = "force-dynamic";
export const revalidate = 0;

async function getSong(id) {
  if (!id) return null;

  const baseUrl =
    process.env.NEXT_PUBLIC_APP_URL ||
    process.env.AUTH_URL ||
    "http://localhost:3000";

  try {
    const response = await fetch(
      `${baseUrl}/api/music/${encodeURIComponent(id)}`,
      {
        cache: "no-store",
      }
    );

    if (!response.ok) return null;

    const data = await response.json().catch(() => null);

    if (!data?.success || !data?.song) return null;

    return data.song;
  } catch (error) {
    console.error("SYNCly_SONG_PAGE_FETCH_ERROR:", error);
    return null;
  }
}

export default async function MusicSongPage({ params }) {
  const resolvedParams = await params;
  const id = resolvedParams?.id;

  const song = await getSong(id);

  if (!song) {
    notFound();
  }

  return <SongPlayerPage key={id} song={song} />;
}
