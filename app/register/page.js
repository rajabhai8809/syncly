"use client";

import Link from "next/link";
import { signIn } from "next-auth/react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  Loader2,
  Music2,
  Plus,
  Radio,
  ShieldCheck,
  X,
} from "lucide-react";
import { useMemo, useState } from "react";

const ease = [0.22, 1, 0.36, 1];

const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.07,
    },
  },
};

const itemVariants = {
  hidden: {
    opacity: 0,
    y: 22,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.7,
      ease,
    },
  },
};

function getPasswordRules(password) {
  return [
    {
      id: "length",
      label: "8+ characters",
      valid: password.length >= 8,
    },
    {
      id: "upper",
      label: "Uppercase",
      valid: /[A-Z]/.test(password),
    },
    {
      id: "lower",
      label: "Lowercase",
      valid: /[a-z]/.test(password),
    },
    {
      id: "number",
      label: "Number",
      valid: /\d/.test(password),
    },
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
    if (!form.password) {
      return {
        label: "",
        width: "0%",
      };
    }

    if (passwordScore <= 1) {
      return {
        label: "Weak",
        width: "25%",
      };
    }

    if (passwordScore === 2) {
      return {
        label: "Fair",
        width: "50%",
      };
    }

    if (passwordScore === 3) {
      return {
        label: "Good",
        width: "75%",
      };
    }

    return {
      label: "Strong",
      width: "100%",
    };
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
        headers: {
          "Content-Type": "application/json",
        },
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

      const callbackUrl =
        new URLSearchParams(window.location.search).get(
          "callbackUrl"
        );

      window.location.replace(
        callbackUrl || "/dashboard"
      );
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

    // Google / NextAuth connection will be added later.
    setTimeout(() => {
      setGoogleLoading(false);
      setError("Google sign up will be connected soon.");
    }, 700);
  }

  return (
    <main className="relative min-h-[100svh] overflow-hidden bg-[#050605] text-white selection:bg-[#a6ff00] selection:text-black">
      {/* =====================================================
          CINEMATIC BACKGROUND
      ====================================================== */}

      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden"
      >
        {/* Diagonal technical grid */}
        <div
          className="absolute inset-[-20%] opacity-[0.075]"
          style={{
            backgroundImage: `
              repeating-linear-gradient(
                112deg,
                rgba(255,255,255,0.12) 0px,
                rgba(255,255,255,0.12) 1px,
                transparent 1px,
                transparent 5px
              )
            `,
          }}
        />

        {/* Large diagonal fade */}
        <div
          className="absolute inset-0 opacity-60"
          style={{
            backgroundImage: `
              linear-gradient(
                135deg,
                rgba(166,255,0,0.04),
                transparent 32%,
                transparent 70%,
                rgba(166,255,0,0.035)
              )
            `,
          }}
        />

        {/* Main green atmospheric glow */}
        <motion.div
          animate={{
            x: [0, 35, -20, 0],
            y: [0, -25, 25, 0],
            scale: [1, 1.08, 0.96, 1],
          }}
          transition={{
            duration: 18,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="absolute -left-48 -top-40 h-[34rem] w-[34rem] rounded-full bg-[#a6ff00]/[0.055] blur-[120px]"
        />

        {/* Right glow */}
        <motion.div
          animate={{
            x: [0, -35, 20, 0],
            y: [0, 25, -20, 0],
            scale: [1, 0.94, 1.07, 1],
          }}
          transition={{
            duration: 21,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="absolute -bottom-56 -right-48 h-[38rem] w-[38rem] rounded-full bg-[#a6ff00]/[0.04] blur-[130px]"
        />

        {/* Center darkness */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(5,6,5,0.35)_55%,#050605_100%)]" />

        {/* Noise-like overlay */}
        <div
          className="absolute inset-0 opacity-[0.035] mix-blend-screen"
          style={{
            backgroundImage:
              "radial-gradient(rgba(255,255,255,0.8) 0.5px, transparent 0.5px)",
            backgroundSize: "5px 5px",
          }}
        />
      </div>

      {/* =====================================================
          ORBITAL SYSTEM
      ====================================================== */}

      <div
        aria-hidden="true"
        className="pointer-events-none fixed left-1/2 top-1/2 hidden h-[850px] w-[850px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#a6ff00]/[0.07] lg:block"
      >
        <div className="absolute inset-[12%] rounded-full border border-[#a6ff00]/[0.045]" />

        <div className="absolute inset-[25%] rounded-full border border-white/[0.025]" />

        <motion.div
          animate={{
            rotate: 360,
          }}
          transition={{
            duration: 35,
            repeat: Infinity,
            ease: "linear",
          }}
          className="absolute inset-0"
        >
          <span className="absolute left-1/2 top-0 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-[#a6ff00] shadow-[0_0_14px_#a6ff00]" />
        </motion.div>
      </div>

      {/* =====================================================
          HEADER
      ====================================================== */}

      <header className="relative z-30 flex items-center justify-between px-5 py-5 sm:px-8 lg:px-10">
        <Link
          href="/"
          aria-label="Syncly home"
          className="group flex items-center gap-2.5"
        >
          {/* Syncly mark */}
          <span className="flex items-end gap-[2px]">
            <span className="h-3 w-[3px] rounded-full bg-[#a6ff00]" />
            <span className="h-5 w-[3px] rounded-full bg-[#a6ff00]" />
            <span className="h-4 w-[3px] rounded-full bg-[#a6ff00]" />
          </span>

          <span className="text-[17px] font-semibold tracking-[-0.045em]">
            syncly
          </span>
        </Link>

        <div className="flex items-center gap-2 text-[9px] uppercase tracking-[0.16em] text-white/35 sm:text-[10px]">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#a6ff00] shadow-[0_0_10px_#a6ff00]" />

          <span className="hidden sm:inline">Live experience</span>
          <span className="sm:hidden">Secure access</span>
        </div>
      </header>

      {/* =====================================================
          MAIN CONTENT
      ====================================================== */}

      <div className="relative z-20 mx-auto flex min-h-[calc(100svh-76px)] w-full max-w-[1500px] items-center px-5 pb-10 pt-6 sm:px-8 lg:px-10 lg:pb-14">
        <div className="grid w-full items-center gap-12 lg:grid-cols-[minmax(0,1fr)_500px] lg:gap-20 xl:grid-cols-[minmax(0,1fr)_530px] xl:gap-28">
          {/* =================================================
              LEFT CINEMATIC STORY
          ================================================== */}

          <motion.section
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="relative hidden min-h-[560px] items-center lg:flex"
          >
            <div className="relative w-full">
              {/* Micro label */}
              <motion.div
                variants={itemVariants}
                className="mb-7 flex items-center gap-3"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[#a6ff00] shadow-[0_0_12px_#a6ff00]" />

                <span className="text-[9px] font-medium uppercase tracking-[0.36em] text-white/35">
                  Music without distance
                </span>
              </motion.div>

              {/* Main heading */}
              <motion.h1
                variants={itemVariants}
                className="max-w-[760px] text-[clamp(5rem,8vw,8.6rem)] font-light leading-[0.82] tracking-[-0.085em]"
              >
                Create
                <br />

                <span className="font-medium text-[#a6ff00]">
                  your space.
                </span>
              </motion.h1>

              {/* Description */}
              <motion.p
                variants={itemVariants}
                className="mt-10 max-w-[420px] text-[14px] leading-7 text-white/40"
              >
                One room. One song. Everyone in the same moment.
                Create your Syncly space and start listening together.
              </motion.p>

              {/* Experience indicator */}
              <motion.div
                variants={itemVariants}
                className="mt-14 flex items-center gap-5"
              >
                <div className="relative flex h-11 w-11 items-center justify-center">
                  <motion.span
                    animate={{
                      scale: [1, 1.3, 1],
                      opacity: [0.5, 0.08, 0.5],
                    }}
                    transition={{
                      duration: 2.4,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                    className="absolute inset-0 rounded-full border border-[#a6ff00]/40"
                  />

                  <span className="relative flex h-8 w-8 items-center justify-center rounded-full border border-[#a6ff00]/20 bg-[#a6ff00]/[0.05]">
                    <Music2
                      size={13}
                      className="text-[#a6ff00]"
                    />
                  </span>
                </div>

                <div>
                  <p className="text-[11px] font-medium text-white/65">
                    Shared listening
                  </p>

                  <p className="mt-1 text-[9px] uppercase tracking-[0.16em] text-white/25">
                    Same song · Same second
                  </p>
                </div>
              </motion.div>

              {/* Technical metadata */}
              <motion.div
                variants={itemVariants}
                className="absolute -bottom-24 left-0 hidden items-center gap-8 xl:flex"
              >
                <div>
                  <p className="text-[8px] uppercase tracking-[0.28em] text-white/20">
                    Distance
                  </p>

                  <p className="mt-1 text-[10px] text-white/40">
                    Doesn&apos;t matter
                  </p>
                </div>

                <div className="h-6 w-px bg-white/10" />

                <div>
                  <p className="text-[8px] uppercase tracking-[0.28em] text-white/20">
                    Connection
                  </p>

                  <p className="mt-1 flex items-center gap-1.5 text-[10px] text-white/40">
                    <span className="h-1 w-1 rounded-full bg-[#a6ff00]" />
                    Live
                  </p>
                </div>
              </motion.div>
            </div>
          </motion.section>

          {/* =================================================
              MOBILE HERO
          ================================================== */}

          <motion.section
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="lg:hidden"
          >
            <motion.div
              variants={itemVariants}
              className="mb-5 flex items-center gap-2.5"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[#a6ff00] shadow-[0_0_10px_#a6ff00]" />

              <span className="text-[8px] font-medium uppercase tracking-[0.3em] text-white/35">
                Music without distance
              </span>
            </motion.div>

            <motion.h1
              variants={itemVariants}
              className="text-[4.25rem] font-light leading-[0.82] tracking-[-0.075em] sm:text-[5rem]"
            >
              Create
              <br />

              <span className="font-medium text-[#a6ff00]">
                your space.
              </span>
            </motion.h1>

            <motion.p
              variants={itemVariants}
              className="mt-6 max-w-[330px] text-[11px] leading-5 text-white/40"
            >
              One room. One song. Everyone in the same moment.
            </motion.p>
          </motion.section>

          {/* =================================================
              REGISTER FORM
          ================================================== */}

          <motion.section
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="w-full"
          >
            <motion.div
              variants={itemVariants}
              className="mx-auto w-full max-w-[530px] lg:ml-auto"
            >
              {/* Form heading outside panel */}
              <div className="mb-5 flex items-end justify-between px-1">
                <div>
                  <div className="mb-2 flex items-center gap-2">
                    <span className="h-1 w-1 rounded-full bg-[#a6ff00]" />

                    <span className="text-[8px] font-semibold uppercase tracking-[0.3em] text-white/30">
                      New connection
                    </span>
                  </div>

                  <h2 className="text-[25px] font-medium tracking-[-0.045em] text-white sm:text-[29px]">
                    Create your account
                  </h2>
                </div>

                <span className="hidden text-[8px] uppercase tracking-[0.2em] text-white/20 sm:block">
                  01 / 02
                </span>
              </div>

              {/* =================================================
                  FORM FRAME
              ================================================== */}

              <div className="relative overflow-hidden border border-white/[0.12] bg-[#080908]/80 backdrop-blur-xl">
                {/* Top lime signal */}
                <div className="absolute left-0 right-0 top-0 h-px bg-gradient-to-r from-transparent via-[#a6ff00]/60 to-transparent" />

                {/* Corner details */}
                <div className="absolute left-3 top-3 h-2 w-2 border-l border-t border-[#a6ff00]/30" />
                <div className="absolute right-3 top-3 h-2 w-2 border-r border-t border-[#a6ff00]/30" />
                <div className="absolute bottom-3 left-3 h-2 w-2 border-b border-l border-[#a6ff00]/20" />
                <div className="absolute bottom-3 right-3 h-2 w-2 border-b border-r border-[#a6ff00]/20" />

                <div className="p-5 sm:p-7">
                  {/* Google */}
                  <motion.button
                    type="button"
                    whileHover={{
                      y: -1,
                    }}
                    whileTap={{
                      scale: 0.985,
                    }}
                    onClick={handleGoogleSignup}
                    disabled={loading || googleLoading}
                    className="group flex h-[50px] w-full items-center justify-center gap-3 border border-white/[0.12] bg-white/[0.035] text-[12px] font-medium text-white/85 transition-all duration-300 hover:border-[#a6ff00]/25 hover:bg-[#a6ff00]/[0.045] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {googleLoading ? (
                      <Loader2
                        size={15}
                        className="animate-spin text-[#a6ff00]"
                      />
                    ) : (
                      <span className="grid h-6 w-6 place-items-center rounded-full bg-white text-[11px] font-bold text-black transition-transform duration-300 group-hover:scale-105">
                        G
                      </span>
                    )}

                    <span>
                      {googleLoading
                        ? "CONNECTING..."
                        : "CONTINUE WITH GOOGLE"}
                    </span>
                  </motion.button>

                  {/* Divider */}
                  <div className="my-6 flex items-center gap-4">
                    <span className="h-px flex-1 bg-white/[0.08]" />

                    <span className="text-[8px] font-medium uppercase tracking-[0.3em] text-white/20">
                      or
                    </span>

                    <span className="h-px flex-1 bg-white/[0.08]" />
                  </div>

                  {/* Form */}
                  <form onSubmit={handleSubmit} noValidate>
                    <div className="space-y-4">
                      {/* Name */}
                      <div>
                        <label
                          htmlFor="name"
                          className="mb-2 flex items-center justify-between text-[9px] font-medium uppercase tracking-[0.16em] text-white/40"
                        >
                          <span>Your name</span>

                          <span className="text-white/15">
                            REQUIRED
                          </span>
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
                          className="h-[50px] w-full rounded-none border border-white/[0.1] bg-black/30 px-4 text-[12px] text-white outline-none transition-all duration-300 placeholder:text-white/18 hover:border-white/[0.18] focus:border-[#a6ff00]/45 focus:bg-[#a6ff00]/[0.018] focus:shadow-[0_0_30px_rgba(166,255,0,0.04)] disabled:cursor-not-allowed disabled:opacity-50"
                        />
                      </div>

                      {/* Email */}
                      <div>
                        <label
                          htmlFor="email"
                          className="mb-2 flex items-center justify-between text-[9px] font-medium uppercase tracking-[0.16em] text-white/40"
                        >
                          <span>Email address</span>

                          <span className="text-white/15">
                            REQUIRED
                          </span>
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
                          className="h-[50px] w-full rounded-none border border-white/[0.1] bg-black/30 px-4 text-[12px] text-white outline-none transition-all duration-300 placeholder:text-white/18 hover:border-white/[0.18] focus:border-[#a6ff00]/45 focus:bg-[#a6ff00]/[0.018] focus:shadow-[0_0_30px_rgba(166,255,0,0.04)] disabled:cursor-not-allowed disabled:opacity-50"
                        />
                      </div>

                      {/* Password */}
                      <div>
                        <div className="mb-2 flex items-center justify-between">
                          <label
                            htmlFor="password"
                            className="text-[9px] font-medium uppercase tracking-[0.16em] text-white/40"
                          >
                            Password
                          </label>

                          <AnimatePresence mode="wait">
                            {passwordStrength.label ? (
                              <motion.span
                                key={passwordStrength.label}
                                initial={{
                                  opacity: 0,
                                  y: 3,
                                }}
                                animate={{
                                  opacity: 1,
                                  y: 0,
                                }}
                                exit={{
                                  opacity: 0,
                                  y: -3,
                                }}
                                className="flex items-center gap-1.5 text-[8px] font-semibold uppercase tracking-[0.18em] text-[#a6ff00]/65"
                              >
                                <span className="h-1 w-1 rounded-full bg-[#a6ff00]" />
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
                            className="h-[50px] w-full rounded-none border border-white/[0.1] bg-black/30 px-4 pr-12 text-[12px] text-white outline-none transition-all duration-300 placeholder:text-white/18 hover:border-white/[0.18] focus:border-[#a6ff00]/45 focus:bg-[#a6ff00]/[0.018] focus:shadow-[0_0_30px_rgba(166,255,0,0.04)] disabled:cursor-not-allowed disabled:opacity-50"
                          />

                          <button
                            type="button"
                            onClick={() =>
                              setShowPassword((previous) => !previous)
                            }
                            disabled={loading || googleLoading}
                            aria-label={
                              showPassword
                                ? "Hide password"
                                : "Show password"
                            }
                            className="absolute right-2 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center text-white/25 transition-colors hover:text-[#a6ff00]"
                          >
                            {showPassword ? (
                              <EyeOff size={15} />
                            ) : (
                              <Eye size={15} />
                            )}
                          </button>
                        </div>

                        {/* Password meter */}
                        <AnimatePresence>
                          {form.password && (
                            <motion.div
                              initial={{
                                opacity: 0,
                                height: 0,
                                marginTop: 0,
                              }}
                              animate={{
                                opacity: 1,
                                height: "auto",
                                marginTop: 11,
                              }}
                              exit={{
                                opacity: 0,
                                height: 0,
                                marginTop: 0,
                              }}
                              className="overflow-hidden"
                            >
                              <div className="h-[2px] w-full bg-white/[0.07]">
                                <motion.div
                                  animate={{
                                    width: passwordStrength.width,
                                  }}
                                  transition={{
                                    duration: 0.35,
                                    ease,
                                  }}
                                  className="h-full bg-[#a6ff00] shadow-[0_0_10px_rgba(166,255,0,0.5)]"
                                />
                              </div>

                              <div className="mt-3 grid grid-cols-2 gap-x-5 gap-y-2">
                                {passwordRules.map((rule) => (
                                  <div
                                    key={rule.id}
                                    className="flex items-center gap-1.5"
                                  >
                                    <span
                                      className={`grid h-3 w-3 place-items-center border ${rule.valid
                                        ? "border-[#a6ff00]/60 bg-[#a6ff00] text-black"
                                        : "border-white/[0.12] text-transparent"
                                        }`}
                                    >
                                      {rule.valid && (
                                        <Check size={8} />
                                      )}
                                    </span>

                                    <span
                                      className={`text-[8px] ${rule.valid
                                        ? "text-white/55"
                                        : "text-white/22"
                                        }`}
                                    >
                                      {rule.label}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    </div>

                    {/* Messages */}
                    <AnimatePresence mode="wait">
                      {error && (
                        <motion.div
                          key="error"
                          initial={{
                            opacity: 0,
                            y: -6,
                          }}
                          animate={{
                            opacity: 1,
                            y: 0,
                          }}
                          exit={{
                            opacity: 0,
                            y: -6,
                          }}
                          role="alert"
                          className="mt-4 border border-red-400/20 bg-red-400/[0.04] px-4 py-3 text-[10px] leading-5 text-red-300"
                        >
                          {error}
                        </motion.div>
                      )}

                      {success && (
                        <motion.div
                          key="success"
                          initial={{
                            opacity: 0,
                            y: -6,
                          }}
                          animate={{
                            opacity: 1,
                            y: 0,
                          }}
                          exit={{
                            opacity: 0,
                            y: -6,
                          }}
                          role="status"
                          className="mt-4 flex items-start gap-2 border border-[#a6ff00]/20 bg-[#a6ff00]/[0.045] px-4 py-3 text-[10px] leading-5 text-[#a6ff00]/80"
                        >
                          <Check
                            size={13}
                            className="mt-0.5 shrink-0"
                          />

                          <span>{success}</span>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {/* Submit */}
                    <motion.button
                      type="submit"
                      whileHover={
                        !loading && !googleLoading
                          ? {
                            y: -1,
                          }
                          : undefined
                      }
                      whileTap={
                        !loading && !googleLoading
                          ? {
                            scale: 0.985,
                          }
                          : undefined
                      }
                      disabled={loading || googleLoading}
                      className="group relative mt-6 flex h-[54px] w-full items-center justify-center gap-3 overflow-hidden bg-[#a6ff00] text-[10px] font-bold tracking-[0.18em] text-black shadow-[0_0_30px_rgba(166,255,0,0.08)] transition-all duration-300 hover:bg-[#b5ff33] hover:shadow-[0_0_45px_rgba(166,255,0,0.16)] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <span className="relative z-10">
                        {loading
                          ? "CREATING ACCOUNT..."
                          : "CREATE ACCOUNT"}
                      </span>

                      {loading ? (
                        <Loader2
                          size={14}
                          className="relative z-10 animate-spin"
                        />
                      ) : (
                        <ArrowRight
                          size={15}
                          className="relative z-10 transition-transform duration-300 group-hover:translate-x-1"
                        />
                      )}

                      {/* Hover sweep */}
                      <span className="absolute inset-y-0 -left-[100%] w-[60%] skew-x-[-20deg] bg-white/20 transition-transform duration-700 group-hover:translate-x-[300%]" />
                    </motion.button>
                  </form>

                  {/* Security / terms */}
                  <div className="mt-5 flex items-start gap-2 border-t border-white/[0.06] pt-4">
                    <ShieldCheck
                      size={12}
                      className="mt-0.5 shrink-0 text-[#a6ff00]/50"
                    />

                    <p className="text-[8px] leading-4 text-white/22">
                      Your account information is kept private. By
                      creating an account, you agree to Syncly&apos;s{" "}
                      <span className="text-white/40">
                        Terms
                      </span>{" "}
                      and{" "}
                      <span className="text-white/40">
                        Privacy Policy
                      </span>
                      .
                    </p>
                  </div>
                </div>
              </div>

              {/* Bottom navigation */}
              <div className="mt-5 flex items-center justify-between px-1">
                <Link
                  href="/"
                  className="group flex items-center gap-2 text-[8px] uppercase tracking-[0.2em] text-white/20 transition-colors hover:text-white/50"
                >
                  <ArrowRight
                    size={10}
                    className="rotate-180 transition-transform group-hover:-translate-x-1"
                  />

                  Back to experience
                </Link>

                <Link
                  href="/login"
                  className="group flex items-center gap-2 text-[8px] uppercase tracking-[0.2em] text-white/30 transition-colors hover:text-[#a6ff00]"
                >
                  Already connected?

                  <span className="text-white/70 underline decoration-white/20 underline-offset-4">
                    Sign in
                  </span>
                </Link>
              </div>
            </motion.div>
          </motion.section>
        </div>
      </div>

      {/* =====================================================
          FOOTER TECHNICAL DATA
      ====================================================== */}

      <div
        aria-hidden="true"
        className="pointer-events-none fixed bottom-5 left-5 right-5 z-20 flex items-end justify-between sm:left-8 sm:right-8 lg:left-10 lg:right-10"
      >
        <div className="flex items-center gap-2 text-[7px] uppercase tracking-[0.2em] text-white/15">
          <Radio size={9} />

          <span className="hidden sm:inline">
            Syncly / Authentication
          </span>

          <span className="sm:hidden">
            Syncly
          </span>
        </div>

        <div className="flex items-center gap-3 text-[7px] uppercase tracking-[0.2em] text-white/15">
          <span>01</span>

          <span className="h-px w-8 bg-white/10" />

          <span>02</span>
        </div>
      </div>
    </main>
  );
}