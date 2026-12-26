"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  AlertCircle,
  Check,
  Loader2,
  ScanLine,
  Users,
  LockKeyhole,
} from "lucide-react";
import { useRouter } from "next/navigation";

const ROOM_CODE_LENGTH = 8;

export default function JoinRoomForm() {
  const router = useRouter();

  const [roomCode, setRoomCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const normalizedCode = roomCode
    .toUpperCase()
    .replace(/[^A-Z2-9]/g, "")
    .slice(0, ROOM_CODE_LENGTH);

  const isValidCode =
    normalizedCode.length === ROOM_CODE_LENGTH;

  function handleChange(event) {
    const value = event.target.value
      .toUpperCase()
      .replace(/[^A-Z2-9]/g, "")
      .slice(0, ROOM_CODE_LENGTH);

    setRoomCode(value);

    if (error) {
      setError("");
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (loading) return;

    setError("");

    if (!isValidCode) {
      setError(
        "Enter a valid 8-character room code."
      );
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(
        "/api/rooms/join",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          credentials: "include",
          cache: "no-store",
          body: JSON.stringify({
            roomCode: normalizedCode,
          }),
        }
      );

      const result = await response
        .json()
        .catch(() => null);

      if (!response.ok || !result?.success) {
        throw new Error(
          result?.error ||
            "Unable to join this room."
        );
      }

      const joinedRoomCode =
        result?.room?.roomCode ||
        result?.room?.code ||
        result?.data?.roomCode ||
        result?.data?.code ||
        result?.roomCode ||
        result?.code ||
        normalizedCode;

      const finalRoomCode =
        typeof joinedRoomCode === "string"
          ? joinedRoomCode
              .trim()
              .toUpperCase()
          : normalizedCode;

      if (
        !/^[A-Z2-9]{8}$/.test(finalRoomCode)
      ) {
        throw new Error(
          "Room joined, but its room code could not be read."
        );
      }

      router.replace(
        `/room/${finalRoomCode}`
      );
    } catch (error) {
      console.error(
        "JOIN_ROOM_ERROR:",
        error
      );

      setError(
        error instanceof Error
          ? error.message
          : "Unable to join this room."
      );

      setLoading(false);
    }
  }

  function handlePaste(event) {
    event.preventDefault();

    const pasted =
      event.clipboardData?.getData("text") || "";

    const cleaned = pasted
      .toUpperCase()
      .replace(/[^A-Z2-9]/g, "")
      .slice(0, ROOM_CODE_LENGTH);

    setRoomCode(cleaned);

    if (error) {
      setError("");
    }
  }

  return (
    <motion.form
      initial={{
        opacity: 0,
        y: 25,
      }}
      animate={{
        opacity: 1,
        y: 0,
      }}
      transition={{
        delay: 0.15,
        duration: 0.7,
        ease: [0.22, 1, 0.36, 1],
      }}
      onSubmit={handleSubmit}
      className="relative overflow-hidden rounded-[28px] border border-white/[0.08] bg-white/[0.025] p-4 shadow-[0_25px_100px_rgba(0,0,0,0.35)] backdrop-blur-2xl sm:p-6"
    >
      {/* Glow */}
      <div className="pointer-events-none absolute -right-20 -top-20 h-48 w-48 rounded-full bg-[#a6ff00]/[0.04] blur-3xl" />

      <div className="relative">
        {/* Code label */}
        <div className="mb-3 flex items-center justify-between">
          <label
            htmlFor="room-code"
            className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/40"
          >
            Room code
          </label>

          <span className="text-[10px] font-medium text-white/20">
            {normalizedCode.length}/8
          </span>
        </div>

        {/* Code input */}
        <div className="relative">
          <input
            id="room-code"
            type="text"
            inputMode="text"
            autoCapitalize="characters"
            autoCorrect="off"
            autoComplete="off"
            spellCheck="false"
            maxLength={ROOM_CODE_LENGTH}
            value={normalizedCode}
            disabled={loading}
            onChange={handleChange}
            onPaste={handlePaste}
            placeholder="A7K9X2PQ"
            className="h-[68px] w-full rounded-2xl border border-white/[0.08] bg-black/30 px-4 text-center font-mono text-2xl font-bold tracking-[0.22em] text-white outline-none placeholder:text-sm placeholder:font-sans placeholder:font-medium placeholder:tracking-normal placeholder:text-white/15 transition focus:border-[#a6ff00]/30 focus:bg-black/40 focus:ring-4 focus:ring-[#a6ff00]/[0.04] disabled:cursor-not-allowed disabled:opacity-50 sm:h-[76px] sm:text-3xl"
          />

          <div
            className={`pointer-events-none absolute right-4 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full transition ${
              isValidCode
                ? "bg-[#a6ff00]/10 text-[#a6ff00]"
                : "bg-white/[0.03] text-white/15"
            }`}
          >
            {isValidCode ? (
              <Check size={14} strokeWidth={2.5} />
            ) : (
              <ScanLine size={14} />
            )}
          </div>
        </div>

        {/* Character helper */}
        <div className="mt-3 flex items-center justify-center gap-2 text-[10px] text-white/20">
          <span>
            8 characters
          </span>

          <span className="h-0.5 w-0.5 rounded-full bg-white/15" />

          <span>
            Letters A-Z & numbers 2-9
          </span>
        </div>

        {/* Preview */}
        <AnimatePresence mode="wait">
          {isValidCode ? (
            <motion.div
              key="valid"
              initial={{
                opacity: 0,
                y: 8,
              }}
              animate={{
                opacity: 1,
                y: 0,
              }}
              exit={{
                opacity: 0,
                y: -8,
              }}
              className="mt-6 rounded-2xl border border-[#a6ff00]/10 bg-[#a6ff00]/[0.035] p-4"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#a6ff00]/[0.08] text-[#a6ff00]">
                  <Users size={16} />
                </div>

                <div className="min-w-0">
                  <p className="text-xs font-semibold text-white/70">
                    Ready to join
                  </p>

                  <p className="mt-0.5 truncate font-mono text-[10px] tracking-[0.16em] text-[#a6ff00]/60">
                    {normalizedCode}
                  </p>
                </div>

                <div className="ml-auto">
                  <div className="flex items-center gap-1.5 rounded-full border border-[#a6ff00]/10 bg-[#a6ff00]/[0.05] px-2.5 py-1">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#a6ff00] shadow-[0_0_8px_rgba(166,255,0,0.7)]" />

                    <span className="text-[9px] font-semibold uppercase tracking-wider text-[#a6ff00]/70">
                      Ready
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="hint"
              initial={{
                opacity: 0,
              }}
              animate={{
                opacity: 1,
              }}
              exit={{
                opacity: 0,
              }}
              className="mt-6 rounded-2xl border border-white/[0.06] bg-white/[0.018] p-4"
            >
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/[0.035] text-white/30">
                  <LockKeyhole size={15} />
                </div>

                <div>
                  <p className="text-xs font-medium text-white/45">
                    Have a room code?
                  </p>

                  <p className="mt-1 text-[11px] leading-5 text-white/20">
                    Ask the room owner for the
                    8-character code and enter it
                    above.
                  </p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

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
          disabled={!isValidCode || loading}
          className="group relative mt-6 flex h-[54px] w-full items-center justify-center gap-2 overflow-hidden rounded-2xl bg-[#a6ff00] text-sm font-bold text-black transition hover:brightness-105 active:scale-[0.99] disabled:cursor-not-allowed disabled:bg-white/[0.08] disabled:text-white/20"
        >
          {!loading && isValidCode && (
            <span className="pointer-events-none absolute inset-0 translate-x-[-110%] bg-gradient-to-r from-transparent via-white/30 to-transparent transition-transform duration-700 group-hover:translate-x-[110%]" />
          )}

          {loading ? (
            <>
              <Loader2
                size={17}
                className="animate-spin"
              />

              <span>
                Joining room...
              </span>
            </>
          ) : (
            <>
              <span>
                Join room
              </span>

              <ArrowRight
                size={17}
                className="transition-transform duration-300 group-hover:translate-x-1"
              />
            </>
          )}
        </button>

        <p className="mt-3 text-center text-[10px] leading-5 text-white/20">
          You&apos;ll enter the room immediately after
          joining.
        </p>
      </div>
    </motion.form>
  );
}