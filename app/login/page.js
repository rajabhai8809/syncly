"use client";

import Link from "next/link";
import { signIn } from "next-auth/react";
import { Eye, EyeOff, Loader2, LockKeyhole, Music2, Radio, ShieldCheck, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function getSafeCallbackUrl() {
  if (typeof window === "undefined") return "/dashboard";

  const value = new URLSearchParams(window.location.search).get("callbackUrl");
  if (!value) return "/dashboard";

  try {
    const decoded = decodeURIComponent(value);
    if (decoded.startsWith("/") && !decoded.startsWith("//")) return decoded;
  } catch {}

  return "/dashboard";
}

export default function LoginPage() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState("");
  const [sessionChecking, setSessionChecking] = useState(true);

  useEffect(() => {
    let active = true;
    const controller = new AbortController();

    async function checkSession() {
      try {
        const response = await fetch("/api/auth/session", {
          cache: "no-store",
          credentials: "include",
          headers: { Accept: "application/json" },
          signal: controller.signal,
        });

        if (!response.ok) return;

        const session = await response.json();

        if (active && session?.user?.id) {
          window.location.replace("/dashboard");
        }
      } catch (error) {
        if (error?.name !== "AbortError") {
          console.warn("SESSION_CHECK_FAILED");
        }
      } finally {
        if (active) setSessionChecking(false);
      }
    }

    checkSession();

    return () => {
      active = false;
      controller.abort();
    };
  }, []);

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    if (error) setError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (loading || googleLoading) return;

    setError("");

    const email = form.email.trim().toLowerCase();
    const password = form.password;

    if (!email) {
      setError("Please enter your email address.");
      return;
    }

    if (!EMAIL_PATTERN.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (!password) {
      setError("Please enter your password.");
      return;
    }

    setLoading(true);

    try {
      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (!result || result.error) {
        setError("Invalid email or password.");
        return;
      }

      window.location.replace(getSafeCallbackUrl());
    } catch (error) {
      console.error("LOGIN_ERROR:", error);
      setError("Unable to sign in right now. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleLogin() {
    if (loading || googleLoading) return;

    setError("");
    setGoogleLoading(true);

    try {
      await signIn("google", {
        callbackUrl: getSafeCallbackUrl(),
      });
    } catch (error) {
      console.error("GOOGLE_LOGIN_ERROR:", error);
      setGoogleLoading(false);
      setError("Google sign in is unavailable right now.");
    }
  }

  const busy = loading || googleLoading;

  if (sessionChecking) {
    return (
      <main className="min-h-[100svh] bg-[#050605] text-white">
        <div className="flex min-h-[100svh] items-center justify-center px-5">
          <div className="flex items-center gap-3 text-xs text-white/40">
            <Loader2 size={15} className="animate-spin text-[#a6ff00]" />
            Checking session
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="relative min-h-[100svh] overflow-x-hidden bg-[#050605] text-white selection:bg-[#a6ff00] selection:text-black">
      <div aria-hidden="true" className="pointer-events-none fixed inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_15%_10%,rgba(166,255,0,0.075),transparent_30%),radial-gradient(circle_at_90%_90%,rgba(166,255,0,0.045),transparent_28%)]" />
        <div className="absolute inset-0 opacity-[0.035] [background-image:linear-gradient(rgba(255,255,255,.18)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.18)_1px,transparent_1px)] [background-size:42px_42px]" />
      </div>

      <header className="relative z-10 flex items-center justify-between px-5 py-5 sm:px-8 sm:py-7 lg:px-10">
        <Link href="/" aria-label="Syncly home" className="flex items-center gap-[10px] text-[#f1f2ef]">
          <span className="flex h-5 w-[18px] items-end gap-[3px]" aria-hidden="true">
            <span className="block h-3 w-[5px] rounded-full bg-[#a6ff00]" />
            <span className="block h-[19px] w-[5px] rounded-full bg-[#a6ff00] shadow-[0_0_10px_rgba(166,255,0,.3)]" />
          </span>
          <span className="text-[17px] font-bold tracking-[-0.04em]">syncly</span>
        </Link>

        <div className="flex items-center gap-2 text-[9px] uppercase tracking-[0.18em] text-white/30">
          <span className="h-1.5 w-1.5 rounded-full bg-[#a6ff00]" />
          Secure session
        </div>
      </header>

      <div className="relative z-10 mx-auto flex w-full max-w-[1180px] items-center px-4 pb-10 pt-5 sm:px-7 lg:min-h-[calc(100svh-88px)] lg:px-10 lg:py-12">
        <div className="grid w-full gap-10 lg:grid-cols-[minmax(0,1fr)_480px] lg:items-center lg:gap-20">
          <section className="hidden lg:block">
            <div className="mb-5 flex items-center gap-2.5">
              <span className="h-1.5 w-1.5 rounded-full bg-[#a6ff00]" />
              <span className="text-[8px] font-semibold uppercase tracking-[0.32em] text-white/30">Welcome back</span>
            </div>

            <h1 className="max-w-[700px] text-[clamp(4rem,7vw,7.4rem)] font-light leading-[0.84] tracking-[-0.085em]">
              Back
              <br />
              <span className="font-medium text-[#a6ff00]">in sync.</span>
            </h1>

            <p className="mt-7 max-w-[390px] text-[13px] leading-6 text-white/35">
              Your room, your people, your song — waiting exactly where you left it.
            </p>

            <div className="mt-9 flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#a6ff00]/15 bg-[#a6ff00]/[0.035]">
                <Music2 size={17} className="text-[#a6ff00]" />
              </div>
              <div>
                <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-white/55">Shared listening</p>
                <div className="mt-2 flex h-5 items-end gap-1">
                  {[8, 15, 11, 19, 13, 8, 17, 10].map((height, index) => (
                    <span
                      key={index}
                      className="w-1 rounded-full bg-[#a6ff00]/70"
                      style={{ height: `${height}px` }}
                    />
                  ))}
                </div>
              </div>
            </div>
          </section>

          <section className="w-full">
            <div className="mb-4 px-1">
              <div className="mb-2 flex items-center gap-2 text-[8px] font-semibold uppercase tracking-[0.28em] text-white/30">
                <LockKeyhole size={11} className="text-[#a6ff00]/60" />
                Private access
              </div>
              <h2 className="text-[27px] font-medium tracking-[-0.05em] sm:text-[30px]">Continue listening</h2>
            </div>

            <div className="rounded-[26px] border border-white/[0.09] bg-[#0a0b0a] p-1 shadow-[0_25px_90px_rgba(0,0,0,.35)]">
              <div className="rounded-[22px] border border-white/[0.04] bg-[#090a09] px-4 py-5 sm:px-6 sm:py-6">
                <div className="mb-5 flex items-center justify-between rounded-2xl border border-white/[0.07] bg-black/25 px-3.5 py-3">
                  <div className="flex items-center gap-2.5">
                    <Radio size={13} className="text-[#a6ff00]/70" />
                    <span className="text-[9px] uppercase tracking-[0.18em] text-white/35">Syncly account</span>
                  </div>
                  <span className="flex items-center gap-1.5 text-[8px] uppercase tracking-[0.14em] text-white/25">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#a6ff00]" />
                    Ready
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handleGoogleLogin}
                  disabled={busy}
                  className="flex h-[52px] w-full items-center justify-center gap-3 rounded-2xl border border-white/[0.10] bg-white/[0.045] text-[11px] font-medium text-white/80 transition hover:border-[#a6ff00]/25 hover:bg-[#a6ff00]/[0.045] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {googleLoading ? (
                    <Loader2 size={15} className="animate-spin text-[#a6ff00]" />
                  ) : (
                    <span className="grid h-6 w-6 place-items-center rounded-full bg-white text-[11px] font-bold text-black">G</span>
                  )}
                  {googleLoading ? "CONNECTING..." : "CONTINUE WITH GOOGLE"}
                </button>

                <div className="my-5 flex items-center gap-3">
                  <span className="h-px flex-1 bg-white/[0.07]" />
                  <span className="text-[8px] uppercase tracking-[0.28em] text-white/20">or</span>
                  <span className="h-px flex-1 bg-white/[0.07]" />
                </div>

                <form onSubmit={handleSubmit} noValidate className="space-y-4">
                  <div>
                    <label htmlFor="email" className="mb-2 block text-[9px] font-semibold uppercase tracking-[0.16em] text-white/38">Email address</label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      inputMode="email"
                      autoCapitalize="none"
                      autoCorrect="off"
                      spellCheck="false"
                      autoComplete="email"
                      value={form.email}
                      onChange={handleChange}
                      maxLength={254}
                      placeholder="you@example.com"
                      disabled={busy}
                      className="h-[54px] w-full rounded-2xl border border-white/[0.09] bg-black/30 px-4 text-[16px] text-white outline-none transition focus:border-[#a6ff00]/40 focus:ring-4 focus:ring-[#a6ff00]/[0.035] placeholder:text-white/18 disabled:opacity-50 sm:text-[12px]"
                    />
                  </div>

                  <div>
                    <div className="mb-2 flex items-center justify-between">
                      <label htmlFor="password" className="text-[9px] font-semibold uppercase tracking-[0.16em] text-white/38">Password</label>
                      <Link href="/forgot-password" className="text-[8px] uppercase tracking-[0.16em] text-white/25 hover:text-[#a6ff00]">Forgot?</Link>
                    </div>

                    <div className="relative">
                      <input
                        id="password"
                        name="password"
                        type={showPassword ? "text" : "password"}
                        autoComplete="current-password"
                        value={form.password}
                        onChange={handleChange}
                        maxLength={128}
                        placeholder="Enter your password"
                        disabled={busy}
                        className="h-[54px] w-full rounded-2xl border border-white/[0.09] bg-black/30 px-4 pr-12 text-[16px] text-white outline-none transition focus:border-[#a6ff00]/40 focus:ring-4 focus:ring-[#a6ff00]/[0.035] placeholder:text-white/18 disabled:opacity-50 sm:text-[12px]"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((value) => !value)}
                        disabled={busy}
                        aria-label={showPassword ? "Hide password" : "Show password"}
                        className="absolute right-2 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-xl text-white/30 hover:bg-white/[0.05] hover:text-[#a6ff00] active:scale-95"
                      >
                        {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </div>

                  {error ? (
                    <div role="alert" className="rounded-2xl border border-red-400/20 bg-red-400/[0.045] px-4 py-3 text-[10px] leading-5 text-red-300">
                      {error}
                    </div>
                  ) : null}

                  <button
                    type="submit"
                    disabled={busy}
                    className="flex h-[56px] w-full items-center justify-center gap-3 rounded-2xl bg-[#a6ff00] text-[10px] font-bold tracking-[0.18em] text-black shadow-[0_12px_40px_rgba(166,255,0,.10)] transition hover:bg-[#b7ff38] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {loading ? "SIGNING IN..." : "SIGN IN"}
                    {loading ? <Loader2 size={14} className="animate-spin" /> : null}
                  </button>
                </form>

                <div className="mt-5 flex items-start gap-2 border-t border-white/[0.06] pt-4">
                  <ShieldCheck size={12} className="mt-0.5 shrink-0 text-[#a6ff00]/55" />
                  <p className="text-[8px] leading-4 text-white/25">Your session stays private and your account remains protected.</p>
                </div>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between px-1 text-[8px] uppercase tracking-[0.16em]">
              <Link href="/" className="text-white/22 hover:text-white/55">← Back to experience</Link>
              <Link href="/register" className="text-white/30 hover:text-[#a6ff00]">Create account →</Link>
            </div>
          </section>
        </div>
      </div>

      <div className="pointer-events-none fixed bottom-3 left-4 right-4 z-10 hidden items-center justify-between text-[7px] uppercase tracking-[0.2em] text-white/12 sm:flex sm:left-8 sm:right-8">
        <span className="flex items-center gap-2"><Sparkles size={9} /> Syncly / Authentication</span>
        <span>02 — 02</span>
      </div>
    </main>
  );
}
