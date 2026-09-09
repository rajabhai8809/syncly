"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  Loader2,
  Music2,
  Radio,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { signIn } from "next-auth/react";
import { useMemo, useState } from "react";

const ease = [0.22, 1, 0.36, 1];

const containerVariants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.07 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 18 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.65, ease },
  },
};

function getPasswordRules(password) {
  return [
    { id: "length", label: "8+ characters", valid: password.length >= 8 },
    { id: "upper", label: "Uppercase", valid: /[A-Z]/.test(password) },
    { id: "lower", label: "Lowercase", valid: /[a-z]/.test(password) },
    { id: "number", label: "Number", valid: /\d/.test(password) },
  ];
}

export default function RegisterPage() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const passwordRules = useMemo(
    () => getPasswordRules(form.password),
    [form.password]
  );

  const passwordScore = passwordRules.filter((rule) => rule.valid).length;

  const passwordStrength = useMemo(() => {
    if (!form.password) return { label: "", width: "0%" };
    if (passwordScore <= 1) return { label: "Weak", width: "25%" };
    if (passwordScore === 2) return { label: "Fair", width: "50%" };
    if (passwordScore === 3) return { label: "Good", width: "75%" };
    return { label: "Strong", width: "100%" };
  }, [form.password, passwordScore]);

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
    setSuccess("");
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (loading || googleLoading) return;

    setError("");
    setSuccess("");

    const name = form.name.trim();
    const email = form.email.trim().toLowerCase();
    const password = form.password;

    if (!name) {
      setError("Please enter your name.");
      return;
    }

    if (name.length > 100) {
      setError("Name must be 100 characters or less.");
      return;
    }

    if (!email) {
      setError("Please enter your email address.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }

    if (password.length > 128) {
      setError("Password must be 128 characters or less.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        setError(
          data.message ||
            "Unable to create your account. Please try again."
        );
        return;
      }

      const loginResult = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (!loginResult || loginResult.error) {
        setError(
          "Account was created, but automatic sign in failed. Please sign in manually."
        );
        return;
      }

      const callbackUrl = new URLSearchParams(window.location.search).get(
        "callbackUrl"
      );

      window.location.replace(callbackUrl || "/dashboard");
    } catch (error) {
      console.error("REGISTER_CLIENT_ERROR:", error);
      setError("Something went wrong. Please try again later.");
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleSignup() {
    if (googleLoading || loading) return;

    setGoogleLoading(true);
    setError("");
    setSuccess("");

    setTimeout(() => {
      setGoogleLoading(false);
      setError("Google sign up will be connected soon.");
    }, 700);
  }

  return (
    <main className="relative min-h-[100svh] overflow-hidden bg-[#050605] text-white selection:bg-[#a6ff00] selection:text-black">
      {/* Ambient system */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_15%_12%,rgba(166,255,0,0.09),transparent_32%),radial-gradient(circle_at_88%_82%,rgba(166,255,0,0.05),transparent_32%)]" />
        <div
          className="absolute inset-0 opacity-[0.045]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,.18) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.18) 1px, transparent 1px)",
            backgroundSize: "42px 42px",
            maskImage:
              "linear-gradient(to bottom, black, transparent 78%)",
          }}
        />

        <motion.div
          animate={{ x: [0, 30, -18, 0], y: [0, -18, 22, 0], scale: [1, 1.08, 0.97, 1] }}
          transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -left-40 -top-40 h-[30rem] w-[30rem] rounded-full bg-[#a6ff00]/[0.06] blur-[110px]"
        />

        <motion.div
          animate={{ x: [0, -25, 18, 0], y: [0, 25, -15, 0], scale: [1, 0.95, 1.07, 1] }}
          transition={{ duration: 22, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -bottom-48 -right-40 h-[34rem] w-[34rem] rounded-full bg-[#a6ff00]/[0.045] blur-[125px]"
        />

        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_20%,rgba(5,6,5,.45)_72%,#050605_100%)]" />
      </div>

      <header className="relative z-20 flex items-center justify-between px-5 py-5 sm:px-8 sm:py-7 lg:px-10">
        <Link href="/" aria-label="Syncly home" className="brand group">
          <span className="brand-mark" aria-hidden="true">
            <span />
            <span />
          </span>
          <span className="brand-name">syncly</span>
        </Link>

        <div className="flex items-center gap-2 text-[9px] uppercase tracking-[0.18em] text-white/35">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#a6ff00] shadow-[0_0_12px_#a6ff00]" />
          <span>New connection</span>
        </div>
      </header>

      <div className="relative z-10 mx-auto flex min-h-[calc(100svh-78px)] w-full max-w-[1180px] items-center px-4 pb-8 pt-3 sm:px-7 lg:px-10 lg:pb-14">
        <div className="grid w-full gap-8 lg:grid-cols-[minmax(0,1fr)_480px] lg:items-center lg:gap-20 xl:grid-cols-[minmax(0,1fr)_500px]">
          {/* Story */}
          <motion.section
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="relative"
          >
            <motion.div variants={itemVariants} className="mb-5 flex items-center gap-2.5">
              <span className="h-1.5 w-1.5 rounded-full bg-[#a6ff00] shadow-[0_0_12px_#a6ff00]" />
              <span className="text-[8px] font-semibold uppercase tracking-[0.32em] text-white/35">
                Music without distance
              </span>
            </motion.div>

            <motion.h1
              variants={itemVariants}
              className="max-w-[700px] text-[clamp(3.7rem,14vw,7.8rem)] font-light leading-[0.82] tracking-[-0.085em]"
            >
              Create
              <br />
              <span className="font-medium text-[#a6ff00]">your space.</span>
            </motion.h1>

            <motion.p
              variants={itemVariants}
              className="mt-6 max-w-[390px] text-[12px] leading-6 text-white/38 sm:text-[13px]"
            >
              One room. One song. Everyone in the same moment. Start your Syncly journey in seconds.
            </motion.p>

            <motion.div variants={itemVariants} className="mt-7 flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#a6ff00]/15 bg-[#a6ff00]/[0.035]">
                <Music2 size={17} className="text-[#a6ff00]" />
              </div>

              <div>
                <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-white/55">
                  Shared listening
                </p>
                <p className="mt-1 text-[9px] uppercase tracking-[0.15em] text-white/22">
                  Same song · Same second
                </p>
              </div>
            </motion.div>

            <div className="mt-8 hidden items-center gap-6 lg:flex">
              <div>
                <p className="text-[8px] uppercase tracking-[0.25em] text-white/20">Distance</p>
                <p className="mt-1 text-[10px] text-white/45">Doesn&apos;t matter</p>
              </div>
              <span className="h-5 w-px bg-white/10" />
              <div>
                <p className="text-[8px] uppercase tracking-[0.25em] text-white/20">Connection</p>
                <p className="mt-1 flex items-center gap-1.5 text-[10px] text-white/45">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#a6ff00]" />
                  Live
                </p>
              </div>
            </div>
          </motion.section>

          {/* Register panel */}
          <motion.section
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="w-full"
          >
            <motion.div variants={itemVariants} className="w-full">
              <div className="mb-4 flex items-end justify-between px-1">
                <div>
                  <div className="mb-2 flex items-center gap-2 text-[8px] font-semibold uppercase tracking-[0.28em] text-white/30">
                    <Sparkles size={11} className="text-[#a6ff00]/60" />
                    New connection
                  </div>
                  <h2 className="text-[25px] font-medium tracking-[-0.05em] sm:text-[29px]">
                    Create your account
                  </h2>
                </div>
                <span className="hidden text-[8px] uppercase tracking-[0.2em] text-white/20 sm:block">
                  01 / 02
                </span>
              </div>

              <div className="relative overflow-hidden rounded-[28px] border border-white/[0.10] bg-white/[0.035] p-1 shadow-[0_25px_100px_rgba(0,0,0,.35)] backdrop-blur-2xl">
                <div className="relative overflow-hidden rounded-[24px] bg-[#090a09]/90 px-4 py-5 sm:px-6 sm:py-6">
                  <div className="absolute left-8 right-8 top-0 h-px bg-gradient-to-r from-transparent via-[#a6ff00]/70 to-transparent" />

                  <div className="mb-5 flex items-center justify-between rounded-2xl border border-white/[0.07] bg-black/20 px-3.5 py-3">
                    <div className="flex items-center gap-2.5">
                      <Radio size={13} className="text-[#a6ff00]/70" />
                      <span className="text-[9px] uppercase tracking-[0.18em] text-white/35">
                        Your listening identity
                      </span>
                    </div>
                    <span className="text-[8px] uppercase tracking-[0.14em] text-white/20">
                      Step 01
                    </span>
                  </div>

                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.985 }}
                    onClick={handleGoogleSignup}
                    disabled={loading || googleLoading}
                    className="group flex h-[52px] w-full items-center justify-center gap-3 rounded-2xl border border-white/[0.10] bg-white/[0.045] text-[11px] font-medium text-white/80 transition-all hover:border-[#a6ff00]/25 hover:bg-[#a6ff00]/[0.045] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {googleLoading ? (
                      <Loader2 size={15} className="animate-spin text-[#a6ff00]" />
                    ) : (
                      <span className="grid h-6 w-6 place-items-center rounded-full bg-white text-[11px] font-bold text-black">
                        G
                      </span>
                    )}
                    {googleLoading ? "CONNECTING..." : "CONTINUE WITH GOOGLE"}
                  </motion.button>

                  <div className="my-5 flex items-center gap-3">
                    <span className="h-px flex-1 bg-white/[0.07]" />
                    <span className="text-[8px] uppercase tracking-[0.28em] text-white/20">or</span>
                    <span className="h-px flex-1 bg-white/[0.07]" />
                  </div>

                  <form onSubmit={handleSubmit} noValidate className="space-y-4">
                    <div>
                      <label htmlFor="name" className="mb-2 block text-[9px] font-semibold uppercase tracking-[0.16em] text-white/38">
                        Your name
                      </label>
                      <input
                        id="name"
                        name="name"
                        type="text"
                        value={form.name}
                        onChange={handleChange}
                        autoComplete="name"
                        maxLength={100}
                        placeholder="How should we call you?"
                        disabled={loading || googleLoading}
                        className="h-[54px] w-full rounded-2xl border border-white/[0.09] bg-black/30 px-4 text-[12px] text-white outline-none transition-all placeholder:text-white/18 hover:border-white/[0.16] focus:border-[#a6ff00]/40 focus:bg-[#a6ff00]/[0.018] focus:ring-4 focus:ring-[#a6ff00]/[0.035] disabled:opacity-50"
                      />
                    </div>

                    <div>
                      <label htmlFor="email" className="mb-2 block text-[9px] font-semibold uppercase tracking-[0.16em] text-white/38">
                        Email address
                      </label>
                      <input
                        id="email"
                        name="email"
                        type="email"
                        value={form.email}
                        onChange={handleChange}
                        autoComplete="email"
                        maxLength={254}
                        placeholder="you@example.com"
                        disabled={loading || googleLoading}
                        className="h-[54px] w-full rounded-2xl border border-white/[0.09] bg-black/30 px-4 text-[12px] text-white outline-none transition-all placeholder:text-white/18 hover:border-white/[0.16] focus:border-[#a6ff00]/40 focus:bg-[#a6ff00]/[0.018] focus:ring-4 focus:ring-[#a6ff00]/[0.035] disabled:opacity-50"
                      />
                    </div>

                    <div>
                      <div className="mb-2 flex items-center justify-between">
                        <label htmlFor="password" className="text-[9px] font-semibold uppercase tracking-[0.16em] text-white/38">
                          Password
                        </label>
                        <AnimatePresence mode="wait">
                          {passwordStrength.label ? (
                            <motion.span
                              key={passwordStrength.label}
                              initial={{ opacity: 0, y: 3 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: -3 }}
                              className="flex items-center gap-1.5 text-[8px] font-semibold uppercase tracking-[0.18em] text-[#a6ff00]/70"
                            >
                              <span className="h-1.5 w-1.5 rounded-full bg-[#a6ff00]" />
                              {passwordStrength.label}
                            </motion.span>
                          ) : (
                            <span className="text-[8px] uppercase tracking-[0.18em] text-white/15">
                              SECURE
                            </span>
                          )}
                        </AnimatePresence>
                      </div>

                      <div className="relative">
                        <input
                          id="password"
                          name="password"
                          type={showPassword ? "text" : "password"}
                          value={form.password}
                          onChange={handleChange}
                          autoComplete="new-password"
                          maxLength={128}
                          placeholder="Create a strong password"
                          disabled={loading || googleLoading}
                          className="h-[54px] w-full rounded-2xl border border-white/[0.09] bg-black/30 px-4 pr-12 text-[12px] text-white outline-none transition-all placeholder:text-white/18 hover:border-white/[0.16] focus:border-[#a6ff00]/40 focus:bg-[#a6ff00]/[0.018] focus:ring-4 focus:ring-[#a6ff00]/[0.035] disabled:opacity-50"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((previous) => !previous)}
                          disabled={loading || googleLoading}
                          aria-label={showPassword ? "Hide password" : "Show password"}
                          className="absolute right-2 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-xl text-white/25 transition-colors hover:bg-white/[0.05] hover:text-[#a6ff00]"
                        >
                          {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                        </button>
                      </div>

                      <AnimatePresence>
                        {form.password && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            className="overflow-hidden"
                          >
                            <div className="mt-3 h-1 overflow-hidden rounded-full bg-white/[0.07]">
                              <motion.div
                                animate={{ width: passwordStrength.width }}
                                transition={{ duration: 0.35, ease }}
                                className="h-full rounded-full bg-[#a6ff00] shadow-[0_0_12px_rgba(166,255,0,.45)]"
                              />
                            </div>

                            <div className="mt-3 grid grid-cols-2 gap-2">
                              {passwordRules.map((rule) => (
                                <div
                                  key={rule.id}
                                  className={`flex items-center gap-2 text-[8px] uppercase tracking-[0.1em] ${
                                    rule.valid ? "text-[#a6ff00]/65" : "text-white/20"
                                  }`}
                                >
                                  <span
                                    className={`grid h-4 w-4 place-items-center rounded-full border ${
                                      rule.valid
                                        ? "border-[#a6ff00]/35 bg-[#a6ff00]/[0.08]"
                                        : "border-white/10"
                                    }`}
                                  >
                                    {rule.valid && <Check size={9} />}
                                  </span>
                                  {rule.label}
                                </div>
                              ))}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>

                    <AnimatePresence mode="wait">
                      {error && (
                        <motion.div
                          key="error"
                          initial={{ opacity: 0, y: -6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -6 }}
                          role="alert"
                          className="rounded-2xl border border-red-400/20 bg-red-400/[0.045] px-4 py-3 text-[10px] leading-5 text-red-300"
                        >
                          {error}
                        </motion.div>
                      )}

                      {success && (
                        <motion.div
                          key="success"
                          initial={{ opacity: 0, y: -6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -6 }}
                          role="status"
                          className="flex items-start gap-2 rounded-2xl border border-[#a6ff00]/20 bg-[#a6ff00]/[0.045] px-4 py-3 text-[10px] leading-5 text-[#a6ff00]/80"
                        >
                          <Check size={13} className="mt-0.5 shrink-0" />
                          <span>{success}</span>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    <motion.button
                      type="submit"
                      whileHover={!loading && !googleLoading ? { y: -1 } : undefined}
                      whileTap={!loading && !googleLoading ? { scale: 0.985 } : undefined}
                      disabled={loading || googleLoading}
                      className="group relative mt-1 flex h-[56px] w-full items-center justify-center gap-3 overflow-hidden rounded-2xl bg-[#a6ff00] text-[10px] font-bold tracking-[0.18em] text-black shadow-[0_12px_40px_rgba(166,255,0,.10)] transition-all hover:bg-[#b7ff38] hover:shadow-[0_16px_50px_rgba(166,255,0,.18)] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <span className="relative z-10">
                        {loading ? "CREATING ACCOUNT..." : "CREATE ACCOUNT"}
                      </span>
                      {loading ? (
                        <Loader2 size={14} className="relative z-10 animate-spin" />
                      ) : (
                        <ArrowRight size={15} className="relative z-10 transition-transform group-hover:translate-x-1" />
                      )}
                      <span className="absolute inset-y-0 -left-[100%] w-[55%] skew-x-[-20deg] bg-white/25 transition-transform duration-700 group-hover:translate-x-[300%]" />
                    </motion.button>
                  </form>

                  <div className="mt-5 flex items-start gap-2 border-t border-white/[0.06] pt-4">
                    <ShieldCheck size={12} className="mt-0.5 shrink-0 text-[#a6ff00]/55" />
                    <p className="text-[8px] leading-4 text-white/25">
                      Your account information is kept private. By creating an account, you agree to Syncly&apos;s{" "}
                      <span className="text-white/45">Terms</span> and{" "}
                      <span className="text-white/45">Privacy Policy</span>.
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between px-1 text-[8px] uppercase tracking-[0.16em]">
                <Link href="/" className="text-white/22 transition-colors hover:text-white/55">
                  ← Back to experience
                </Link>
                <Link href="/login" className="text-white/30 transition-colors hover:text-[#a6ff00]">
                  Already connected? →
                </Link>
              </div>
            </motion.div>
          </motion.section>
        </div>
      </div>

      <div className="pointer-events-none fixed bottom-4 left-4 right-4 z-20 flex items-center justify-between text-[7px] uppercase tracking-[0.2em] text-white/15 sm:left-8 sm:right-8">
        <span className="flex items-center gap-2">
          <Sparkles size={9} />
          Syncly / Authentication
        </span>
        <span>01 — 02</span>
      </div>
    </main>
  );
}
