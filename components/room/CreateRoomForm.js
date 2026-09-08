"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  Check,
  Globe2,
  LockKeyhole,
  Loader2,
  Users,
  AlertCircle,
  Sparkles,
} from "lucide-react";
import { useRouter } from "next/navigation";

const CAPACITY_OPTIONS = [2, 5, 10, 25, 50, 100];

export default function CreateRoomForm() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [capacity, setCapacity] = useState(10);
  const [isPrivate, setIsPrivate] = useState(true);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const trimmedName = name.trim();

  const canSubmit =
    trimmedName.length >= 1 &&
    trimmedName.length <= 100 &&
    !loading;

  async function handleSubmit(event) {
    event.preventDefault();

    if (loading) return;

    setError("");

    if (!trimmedName) {
      setError("Give your room a name.");
      return;
    }

    if (trimmedName.length > 100) {
      setError("Room name must be 100 characters or less.");
      return;
    }

    if (
      !Number.isInteger(capacity) ||
      capacity < 2 ||
      capacity > 100
    ) {
      setError("Choose a valid room capacity.");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch("/api/rooms", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        credentials: "include",
        cache: "no-store",
        body: JSON.stringify({
          name: trimmedName,
          capacity,
          isPrivate,
        }),
      });

      const result = await response.json().catch(() => null);

      if (!response.ok || !result?.success) {
        throw new Error(
          result?.error ||
            "Unable to create the room right now."
        );
      }

      const roomCode =
        result?.room?.roomCode ||
        result?.room?.code ||
        result?.data?.roomCode ||
        result?.data?.code ||
        result?.roomCode ||
        result?.code;

      if (
        typeof roomCode !== "string" ||
        !/^[A-Z2-9]{8}$/.test(
          roomCode.trim().toUpperCase()
        )
      ) {
        throw new Error(
          "Room was created, but its room code could not be read."
        );
      }

      router.replace(
        `/room/${roomCode.trim().toUpperCase()}`
      );
    } catch (error) {
      console.error(
        "CREATE_ROOM_ERROR:",
        error
      );

      setError(
        error instanceof Error
          ? error.message
          : "Unable to create the room right now."
      );

      setLoading(false);
    }
  }

  return (
    <motion.form
      initial={{ opacity: 0, y: 25 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        delay: 0.15,
        duration: 0.7,
        ease: [0.22, 1, 0.36, 1],
      }}
      onSubmit={handleSubmit}
      className="relative overflow-hidden rounded-[28px] border border-white/[0.08] bg-white/[0.025] p-4 shadow-[0_25px_100px_rgba(0,0,0,0.35)] backdrop-blur-2xl sm:p-6"
    >
      {/* Card glow */}
      <div className="pointer-events-none absolute -right-20 -top-20 h-48 w-48 rounded-full bg-[#a6ff00]/[0.04] blur-3xl" />

      <div className="relative">
        {/* Room name */}
        <div>
          <label
            htmlFor="room-name"
            className="mb-2.5 block text-[11px] font-semibold uppercase tracking-[0.16em] text-white/40"
          >
            Room name
          </label>

          <div className="group relative">
            <input
              id="room-name"
              type="text"
              value={name}
              maxLength={100}
              disabled={loading}
              onChange={(event) => {
                setName(event.target.value);
                if (error) setError("");
              }}
              placeholder="e.g. Midnight Memories"
              className="h-[54px] w-full rounded-2xl border border-white/[0.08] bg-black/30 px-4 text-sm text-white outline-none placeholder:text-white/20 transition focus:border-[#a6ff00]/30 focus:bg-black/40 focus:ring-4 focus:ring-[#a6ff00]/[0.04] disabled:cursor-not-allowed disabled:opacity-50"
            />

            <span className="pointer-events-none absolute bottom-2.5 right-3 text-[9px] font-medium text-white/20">
              {name.length}/100
            </span>
          </div>
        </div>

        {/* Visibility */}
        <div className="mt-6">
          <div className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-white/40">
            Visibility
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <VisibilityOption
              active={isPrivate}
              disabled={loading}
              icon={LockKeyhole}
              title="Private"
              description="Invite only"
              onClick={() => setIsPrivate(true)}
            />

            <VisibilityOption
              active={!isPrivate}
              disabled={loading}
              icon={Globe2}
              title="Public"
              description="Anyone with code"
              onClick={() => setIsPrivate(false)}
            />
          </div>
        </div>

        {/* Capacity */}
        <div className="mt-6">
          <div className="mb-2.5 flex items-center justify-between">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/40">
                Room capacity
              </div>

              <p className="mt-1 text-[11px] text-white/20">
                How many people can join?
              </p>
            </div>

            <div className="flex items-center gap-1.5 text-[#a6ff00]/80">
              <Users size={14} />
              <span className="text-xs font-semibold">
                {capacity}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
            {CAPACITY_OPTIONS.map((option) => {
              const active = capacity === option;

              return (
                <button
                  key={option}
                  type="button"
                  disabled={loading}
                  onClick={() => setCapacity(option)}
                  className={`relative h-11 rounded-xl border text-xs font-semibold transition ${
                    active
                      ? "border-[#a6ff00]/30 bg-[#a6ff00]/[0.08] text-[#a6ff00]"
                      : "border-white/[0.07] bg-white/[0.02] text-white/35 hover:border-white/[0.13] hover:bg-white/[0.04] hover:text-white/65"
                  } disabled:cursor-not-allowed disabled:opacity-50`}
                >
                  {option}

                  {active && (
                    <motion.span
                      layoutId="capacity-check"
                      className="absolute right-1.5 top-1.5"
                    >
                      <Check size={9} />
                    </motion.span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Info */}
        <div className="mt-6 flex items-start gap-3 rounded-2xl border border-white/[0.06] bg-white/[0.018] p-3.5">
          <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#a6ff00]/[0.06] text-[#a6ff00]/70">
            <Sparkles size={14} />
          </div>

          <div>
            <p className="text-xs font-medium text-white/55">
              Everyone stays in sync
            </p>

            <p className="mt-1 text-[11px] leading-5 text-white/25">
              Room members will share the same playback
              state once music starts.
            </p>
          </div>
        </div>

        {/* Error */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{
                opacity: 0,
                height: 0,
                y: -5,
              }}
              animate={{
                opacity: 1,
                height: "auto",
                y: 0,
              }}
              exit={{
                opacity: 0,
                height: 0,
                y: -5,
              }}
              className="overflow-hidden"
            >
              <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-red-400/10 bg-red-400/[0.04] p-3.5">
                <AlertCircle
                  size={15}
                  className="mt-0.5 shrink-0 text-red-300/80"
                />

                <p className="text-xs leading-5 text-red-200/70">
                  {error}
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Submit */}
        <button
          type="submit"
          disabled={!canSubmit}
          className="group relative mt-6 flex h-[54px] w-full items-center justify-center gap-2 overflow-hidden rounded-2xl bg-[#a6ff00] text-sm font-bold text-black transition hover:brightness-105 active:scale-[0.99] disabled:cursor-not-allowed disabled:bg-white/[0.08] disabled:text-white/20"
        >
          {!loading && (
            <span className="pointer-events-none absolute inset-0 translate-x-[-110%] bg-gradient-to-r from-transparent via-white/30 to-transparent transition-transform duration-700 group-hover:translate-x-[110%]" />
          )}

          {loading ? (
            <>
              <Loader2
                size={17}
                className="animate-spin"
              />

              <span>Creating your room...</span>
            </>
          ) : (
            <>
              <span>Create room</span>

              <ArrowRight
                size={17}
                className="transition-transform duration-300 group-hover:translate-x-1"
              />
            </>
          )}
        </button>

        <p className="mt-3 text-center text-[10px] leading-5 text-white/20">
          You can share your room code with people you
          want to listen with.
        </p>
      </div>
    </motion.form>
  );
}

function VisibilityOption({
  active,
  disabled,
  icon: Icon,
  title,
  description,
  onClick,
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`relative flex min-h-[72px] items-center gap-3 rounded-2xl border p-3 text-left transition ${
        active
          ? "border-[#a6ff00]/25 bg-[#a6ff00]/[0.06]"
          : "border-white/[0.07] bg-white/[0.02] hover:border-white/[0.12] hover:bg-white/[0.035]"
      } disabled:cursor-not-allowed disabled:opacity-50`}
    >
      <div
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition ${
          active
            ? "bg-[#a6ff00]/10 text-[#a6ff00]"
            : "bg-white/[0.04] text-white/30"
        }`}
      >
        <Icon size={16} />
      </div>

      <div className="min-w-0">
        <div
          className={`text-xs font-semibold ${
            active
              ? "text-white/90"
              : "text-white/55"
          }`}
        >
          {title}
        </div>

        <div className="mt-0.5 text-[10px] text-white/25">
          {description}
        </div>
      </div>

      {active && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="absolute right-3 top-3 flex h-4 w-4 items-center justify-center rounded-full bg-[#a6ff00] text-black"
        >
          <Check size={10} strokeWidth={3} />
        </motion.div>
      )}
    </button>
  );
}