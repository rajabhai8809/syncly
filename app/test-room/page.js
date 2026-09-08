"use client";

import { useState } from "react";

export default function TestRoomPage() {
  const [form, setForm] = useState({
    name: "Our First Room",
    capacity: 10,
    isPrivate: true,
  });

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  function handleChange(event) {
    const { name, value, type, checked } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));

    // Clear previous result/error when user changes something.
    setError("");
    setResult(null);
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (loading) return;

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const name = form.name.trim();
      const capacity = Number(form.capacity);

      // -----------------------------
      // Client-side validation
      // -----------------------------

      if (!name) {
        setError("Please enter a room name.");
        return;
      }

      if (name.length > 100) {
        setError("Room name must be 100 characters or less.");
        return;
      }

      if (
        !Number.isInteger(capacity) ||
        capacity < 2 ||
        capacity > 100
      ) {
        setError(
          "Room capacity must be between 2 and 100."
        );
        return;
      }

      // -----------------------------
      // Create room
      // -----------------------------

      const response = await fetch("/api/rooms", {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          name,
          capacity,
          isPrivate: form.isPrivate,
        }),
      });

      const data = await response.json();

      // -----------------------------
      // Handle API error
      // -----------------------------

      if (!response.ok || !data.success) {
        setError(
          data?.message ||
            "Unable to create room. Please try again."
        );

        return;
      }

      // -----------------------------
      // Success
      // -----------------------------

      setResult(data);
    } catch (error) {
      console.error("ROOM_TEST_ERROR:", error);

      setError(
        "Unable to connect to the server. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  function handleReset() {
    setForm({
      name: "Our First Room",
      capacity: 10,
      isPrivate: true,
    });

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
            Room Tester
          </h1>

          <p className="mt-3 text-sm leading-6 text-white/50">
            Create a real Syncly room and verify the room
            API, authentication, and MongoDB connection.
          </p>
        </div>

        {/* -------------------------------- */}
        {/* Form */}
        {/* -------------------------------- */}

        <form
          onSubmit={handleSubmit}
          className="rounded-3xl border border-white/10 bg-white/[0.04] p-5 shadow-2xl"
        >

          {/* Room name */}

          <div>
            <label
              htmlFor="name"
              className="mb-2 block text-sm font-medium text-white/80"
            >
              Room name
            </label>

            <input
              id="name"
              name="name"
              type="text"
              value={form.name}
              onChange={handleChange}
              placeholder="Our Sync Room"
              maxLength={100}
              disabled={loading}
              className="w-full rounded-2xl border border-white/10 bg-white/[0.06] px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-white/25 focus:border-[#a6ff00]/50 focus:bg-white/[0.08] disabled:cursor-not-allowed disabled:opacity-50"
            />
          </div>

          {/* Capacity */}

          <div className="mt-5">
            <label
              htmlFor="capacity"
              className="mb-2 block text-sm font-medium text-white/80"
            >
              Room capacity
            </label>

            <input
              id="capacity"
              name="capacity"
              type="number"
              min="2"
              max="100"
              value={form.capacity}
              onChange={handleChange}
              disabled={loading}
              className="w-full rounded-2xl border border-white/10 bg-white/[0.06] px-4 py-3.5 text-sm text-white outline-none transition focus:border-[#a6ff00]/50 focus:bg-white/[0.08] disabled:cursor-not-allowed disabled:opacity-50"
            />

            <p className="mt-2 text-xs text-white/35">
              Minimum 2 users · Maximum 100 users
            </p>
          </div>

          {/* Private room */}

          <label className="mt-5 flex cursor-pointer items-center justify-between rounded-2xl border border-white/10 bg-white/[0.03] p-4">
            <div>
              <p className="text-sm font-medium">
                Private room
              </p>

              <p className="mt-1 text-xs text-white/40">
                Only people with the room code can join.
              </p>
            </div>

            <input
              type="checkbox"
              name="isPrivate"
              checked={form.isPrivate}
              onChange={handleChange}
              disabled={loading}
              className="h-5 w-5 accent-[#a6ff00]"
            />
          </label>

          {/* -------------------------------- */}
          {/* Error */}
          {/* -------------------------------- */}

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

                  <span className="text-white">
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
                    {result.room.isPrivate ? "Yes" : "No"}
                  </span>
                </div>

                <div className="flex justify-between gap-4">
                  <span className="text-white/40">
                    Active
                  </span>

                  <span className="text-[#a6ff00]">
                    {result.room.isActive ? "Yes" : "No"}
                  </span>
                </div>
              </div>

              {/* Raw API response */}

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
          {/* Create button */}
          {/* -------------------------------- */}

          <button
            type="submit"
            disabled={loading}
            className="mt-6 w-full rounded-2xl bg-[#a6ff00] px-5 py-4 text-sm font-bold text-black transition hover:bg-[#b5ff33] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "Creating room..." : "Create Room"}
          </button>

          {/* Reset */}

          {result?.success && (
            <button
              type="button"
              onClick={handleReset}
              className="mt-3 w-full rounded-2xl border border-white/10 px-5 py-3.5 text-sm font-medium text-white/60 transition hover:border-white/20 hover:text-white"
            >
              Create Another Room
            </button>
          )}
        </form>

        {/* -------------------------------- */}
        {/* Development note */}
        {/* -------------------------------- */}

        <div className="mt-6 rounded-2xl border border-white/5 bg-white/[0.02] p-4">
          <p className="text-xs leading-5 text-white/35">
            Development only. This page creates a real room in
            MongoDB through the authenticated Syncly API.
          </p>
        </div>
      </div>
    </main>
  );
}