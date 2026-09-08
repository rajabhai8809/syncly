"use client";

import { useState } from "react";

export default function TestJoinRoomPage() {
  const [roomCode, setRoomCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  function handleChange(event) {
    const value = event.target.value
      .toUpperCase()
      .replace(/[^A-Z2-9]/g, "")
      .slice(0, 8);

    setRoomCode(value);
    setError("");
    setResult(null);
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (loading) return;

    setError("");
    setResult(null);

    const code = roomCode.trim().toUpperCase();

    // -----------------------------
    // Client-side validation
    // -----------------------------

    if (!code) {
      setError("Please enter a room code.");
      return;
    }

    if (!/^[A-Z2-9]{8}$/.test(code)) {
      setError("Room code must contain exactly 8 characters.");
      return;
    }

    setLoading(true);

    try {
      // -----------------------------
      // Join room API
      // -----------------------------

      const response = await fetch("/api/rooms/join", {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          roomCode: code,
        }),
      });

      const data = await response.json();

      // -----------------------------
      // API error
      // -----------------------------

      if (!response.ok || !data.success) {
        setError(
          data?.message ||
            "Unable to join room. Please try again."
        );

        return;
      }

      // -----------------------------
      // Success
      // -----------------------------

      setResult(data);
    } catch (error) {
      console.error("JOIN_ROOM_TEST_ERROR:", error);

      setError(
        "Unable to connect to the server. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  function handleReset() {
    setRoomCode("");
    setResult(null);
    setError("");
  }

  return (
    <main className="min-h-screen bg-black px-5 py-10 text-white">
      <div className="mx-auto w-full max-w-xl">

        {/* -------------------------------- */}
        {/* Header */}
        {/* -------------------------------- */}

        <div className="mb-8">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.3em] text-[#a6ff00]">
            Syncly / Development
          </p>

          <h1 className="text-4xl font-semibold tracking-tight">
            Join Room Tester
          </h1>

          <p className="mt-3 text-sm leading-6 text-white/50">
            Test joining an existing Syncly room using its
            unique room code.
          </p>
        </div>

        {/* -------------------------------- */}
        {/* Form */}
        {/* -------------------------------- */}

        <form
          onSubmit={handleSubmit}
          className="rounded-3xl border border-white/10 bg-white/[0.04] p-5 shadow-2xl"
        >
          {/* Room code */}

          <div>
            <label
              htmlFor="roomCode"
              className="mb-2 block text-sm font-medium text-white/80"
            >
              Room code
            </label>

            <input
              id="roomCode"
              name="roomCode"
              type="text"
              value={roomCode}
              onChange={handleChange}
              placeholder="LSYMVN7P"
              maxLength={8}
              autoComplete="off"
              spellCheck={false}
              disabled={loading}
              className="w-full rounded-2xl border border-white/10 bg-white/[0.06] px-4 py-4 text-center text-xl font-bold tracking-[0.25em] text-white uppercase outline-none transition placeholder:text-white/20 focus:border-[#a6ff00]/50 focus:bg-white/[0.08] disabled:cursor-not-allowed disabled:opacity-50"
            />

            <p className="mt-2 text-xs text-white/35">
              Enter the 8-character room code.
            </p>
          </div>

          {/* Error */}

          {error && (
            <div className="mt-5 rounded-2xl border border-red-400/20 bg-red-400/10 px-4 py-3 text-sm text-red-300">
              {error}
            </div>
          )}

          {/* -------------------------------- */}
          {/* Success */}
          {/* -------------------------------- */}

          {result?.success && (
            <div className="mt-5 rounded-2xl border border-[#a6ff00]/20 bg-[#a6ff00]/5 p-4">

              <p className="text-sm font-medium text-[#a6ff00]">
                ✓ {result.message}
              </p>

              {/* Already member */}

              {result.alreadyMember && (
                <p className="mt-2 text-xs text-white/40">
                  You were already a member of this room.
                </p>
              )}

              {/* Room code */}

              <div className="mt-5 rounded-2xl border border-[#a6ff00]/10 bg-black/30 p-4">
                <p className="text-xs uppercase tracking-widest text-white/35">
                  Room Code
                </p>

                <p className="mt-2 text-3xl font-bold tracking-[0.25em] text-[#a6ff00]">
                  {result.room.roomCode}
                </p>
              </div>

              {/* Room details */}

              <div className="mt-4 space-y-2 rounded-2xl bg-black/30 p-4 text-sm">

                <div className="flex justify-between gap-4">
                  <span className="text-white/40">
                    Name
                  </span>

                  <span className="text-right text-white">
                    {result.room.name}
                  </span>
                </div>

                <div className="flex justify-between gap-4">
                  <span className="text-white/40">
                    Capacity
                  </span>

                  <span className="text-white">
                    {result.room.capacity}
                  </span>
                </div>

                <div className="flex justify-between gap-4">
                  <span className="text-white/40">
                    Members
                  </span>

                  <span className="text-white">
                    {result.room.membersCount}
                  </span>
                </div>

                <div className="flex justify-between gap-4">
                  <span className="text-white/40">
                    Private
                  </span>

                  <span className="text-white">
                    {result.room.isPrivate
                      ? "Yes"
                      : "No"}
                  </span>
                </div>

                <div className="flex justify-between gap-4">
                  <span className="text-white/40">
                    Active
                  </span>

                  <span className="text-[#a6ff00]">
                    {result.room.isActive
                      ? "Yes"
                      : "No"}
                  </span>
                </div>

              </div>

              {/* Playback state */}

              <div className="mt-4 rounded-2xl border border-white/5 bg-black/30 p-4">
                <p className="mb-3 text-xs uppercase tracking-widest text-white/35">
                  Playback State
                </p>

                <div className="space-y-2 text-sm">

                  <div className="flex justify-between">
                    <span className="text-white/40">
                      Song
                    </span>

                    <span className="text-white">
                      {result.room.playback?.songId ||
                        "No song"}
                    </span>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-white/40">
                      Playing
                    </span>

                    <span className="text-white">
                      {result.room.playback?.isPlaying
                        ? "Yes"
                        : "No"}
                    </span>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-white/40">
                      Position
                    </span>

                    <span className="text-white">
                      {result.room.playback?.position ?? 0}s
                    </span>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-white/40">
                      Version
                    </span>

                    <span className="text-white">
                      {result.room.playback?.version ?? 0}
                    </span>
                  </div>

                </div>
              </div>

              {/* API response */}

              <details className="mt-4">
                <summary className="cursor-pointer text-xs text-white/35">
                  View API response
                </summary>

                <pre className="mt-3 overflow-x-auto rounded-xl bg-black/50 p-4 text-xs leading-6 text-white/50">
                  {JSON.stringify(result, null, 2)}
                </pre>
              </details>
            </div>
          )}

          {/* -------------------------------- */}
          {/* Button */}
          {/* -------------------------------- */}

          <button
            type="submit"
            disabled={loading}
            className="mt-6 w-full rounded-2xl bg-[#a6ff00] px-5 py-4 text-sm font-bold text-black transition hover:bg-[#b5ff33] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading
              ? "Joining room..."
              : "Join Room"}
          </button>

          {/* Reset */}

          {result?.success && (
            <button
              type="button"
              onClick={handleReset}
              className="mt-3 w-full rounded-2xl border border-white/10 px-5 py-3.5 text-sm font-medium text-white/60 transition hover:border-white/20 hover:text-white"
            >
              Test Another Room
            </button>
          )}
        </form>

        {/* -------------------------------- */}
        {/* Development note */}
        {/* -------------------------------- */}

        <div className="mt-6 rounded-2xl border border-white/5 bg-white/[0.02] p-4">
          <p className="text-xs leading-5 text-white/35">
            Development only. You must be logged in to join
            a room. The room code is validated by the backend.
          </p>
        </div>

      </div>
    </main>
  );
}