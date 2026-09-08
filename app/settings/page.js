"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Bell,
  Check,
  ChevronRight,
  CircleUserRound,
  Eye,
  KeyRound,
  Lock,
  LogOut,
  Monitor,
  Moon,
  Palette,
  ShieldCheck,
  Sparkles,
  UserRound,
} from "lucide-react";

import LogoutButton from "@/components/LogoutButton";

const settingsItems = [
  {
    id: "profile",
    label: "Profile",
    description: "Your public identity",
    icon: UserRound,
  },
  {
    id: "account",
    label: "Account",
    description: "Email and account details",
    icon: CircleUserRound,
  },
  {
    id: "security",
    label: "Security",
    description: "Password and sessions",
    icon: ShieldCheck,
  },
  {
    id: "notifications",
    label: "Notifications",
    description: "Control your alerts",
    icon: Bell,
  },
  {
    id: "appearance",
    label: "Appearance",
    description: "Personalize Syncly",
    icon: Palette,
  },
];

const containerVariants = {
  hidden: {
    opacity: 0,
  },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.07,
    },
  },
};

const itemVariants = {
  hidden: {
    opacity: 0,
    y: 18,
  },
  show: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.45,
      ease: [0.22, 1, 0.36, 1],
    },
  },
};

function SectionHeading({
  eyebrow,
  title,
  description,
}) {
  return (
    <div>
      <p className="text-[9px] font-semibold uppercase tracking-[0.24em] text-white/20">
        {eyebrow}
      </p>

      <h2 className="mt-1.5 text-sm font-semibold tracking-tight text-white/70">
        {title}
      </h2>

      {description && (
        <p className="mt-1.5 max-w-lg text-[11px] leading-5 text-white/25">
          {description}
        </p>
      )}
    </div>
  );
}

function SettingsNavItem({ item }) {
  const Icon = item.icon;

  return (
    <a
      href={`#${item.id}`}
      className="group flex w-full items-center gap-3 rounded-xl border border-transparent px-3 py-3 text-left transition hover:border-white/[0.06] hover:bg-white/[0.025]"
    >
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/[0.06] bg-white/[0.02] text-white/25 transition group-hover:border-[#a6ff00]/15 group-hover:text-[#a6ff00]">
        <Icon size={14} />
      </span>

      <span className="min-w-0 flex-1">
        <span className="block text-[11px] font-medium text-white/45 transition group-hover:text-white/70">
          {item.label}
        </span>

        <span className="mt-0.5 block truncate text-[9px] text-white/15">
          {item.description}
        </span>
      </span>

      <ChevronRight
        size={13}
        className="shrink-0 text-white/10 transition group-hover:translate-x-0.5 group-hover:text-white/30"
      />
    </a>
  );
}

function SettingRow({
  icon: Icon,
  title,
  description,
  action,
}) {
  return (
    <div className="group flex items-center gap-3 border-b border-white/[0.05] py-4 last:border-b-0 last:pb-0">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/[0.06] bg-white/[0.02] text-white/25 transition group-hover:border-[#a6ff00]/10 group-hover:text-[#a6ff00]">
        <Icon size={15} />
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-xs font-medium text-white/55">
          {title}
        </p>

        <p className="mt-1 text-[10px] leading-4 text-white/20">
          {description}
        </p>
      </div>

      {action}
    </div>
  );
}

export default function SettingsPage() {
  return (
    <main className="min-h-screen overflow-x-hidden bg-[#050505] text-white">
      {/* =========================================================
          BACKGROUND
      ========================================================= */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        {/* Main glow */}
        <motion.div
          initial={{
            opacity: 0,
            scale: 0.8,
          }}
          animate={{
            opacity: 1,
            scale: 1,
          }}
          transition={{
            duration: 1.2,
            ease: "easeOut",
          }}
          className="absolute left-1/2 top-[-300px] h-[620px] w-[620px] -translate-x-1/2 rounded-full bg-[#a6ff00]/[0.035] blur-[150px]"
        />

        {/* Secondary glow */}
        <motion.div
          animate={{
            x: [0, 25, 0],
            y: [0, 20, 0],
          }}
          transition={{
            duration: 12,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="absolute -bottom-40 -right-40 h-[420px] w-[420px] rounded-full bg-[#a6ff00]/[0.018] blur-[130px]"
        />

        {/* Grid */}
        <div
          className="absolute inset-0 opacity-[0.025]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.8) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.8) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />

        {/* Vignette */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,#050505_82%)]" />
      </div>

      {/* =========================================================
          HEADER
      ========================================================= */}
      <header className="sticky top-0 z-50 border-b border-white/[0.05] bg-[#050505]/80 backdrop-blur-xl">
        <div className="mx-auto grid h-[68px] w-full max-w-[1200px] grid-cols-[1fr_auto_1fr] items-center px-4 sm:h-[72px] sm:px-6">
          {/* Left */}
          <div className="min-w-0 justify-self-start">
            <Link
              href="/dashboard"
              className="group inline-flex h-9 items-center gap-2 rounded-xl border border-transparent px-2 text-xs text-white/35 transition hover:border-white/[0.06] hover:bg-white/[0.025] hover:text-white/70 sm:px-2.5"
            >
              <ArrowLeft
                size={15}
                className="shrink-0 transition-transform group-hover:-translate-x-0.5"
              />

              <span className="hidden sm:inline">
                Dashboard
              </span>

              <span className="sm:hidden">
                Back
              </span>
            </Link>
          </div>

          {/* Logo */}
          <Link
            href="/dashboard"
            aria-label="Syncly dashboard"
            className="flex shrink-0 items-center gap-2"
          >
            <span className="relative flex h-7 w-7 items-center justify-center">
              <span className="absolute h-7 w-7 rounded-full border border-[#a6ff00]/25" />

              <span className="absolute h-4 w-4 rounded-full border border-[#a6ff00]/15" />

              <motion.span
                animate={{
                  scale: [1, 1.15, 1],
                  opacity: [0.8, 1, 0.8],
                }}
                transition={{
                  duration: 2.5,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className="absolute h-2 w-2 rounded-full bg-[#a6ff00] shadow-[0_0_14px_rgba(166,255,0,0.55)]"
              />
            </span>

            <span className="text-sm font-semibold tracking-[-0.02em]">
              syncly
            </span>
          </Link>

          {/* Right */}
          <div className="justify-self-end">
            <Link
              href="/dashboard"
              className="group inline-flex h-9 items-center gap-2 rounded-xl border border-white/[0.06] bg-white/[0.02] px-2.5 text-[10px] font-semibold uppercase tracking-wider text-white/30 transition hover:border-[#a6ff00]/15 hover:bg-[#a6ff00]/[0.03] hover:text-[#a6ff00] sm:px-3"
            >
              <span className="hidden sm:inline">
                Back to app
              </span>

              <span className="sm:inline md:hidden">
                App
              </span>

              <ArrowRight
                size={12}
                className="transition-transform group-hover:translate-x-0.5"
              />
            </Link>
          </div>
        </div>
      </header>

      {/* =========================================================
          CONTENT
      ========================================================= */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="relative z-10 mx-auto w-full max-w-[1200px] px-4 pb-28 pt-8 sm:px-6 sm:pt-12 lg:px-8 lg:pb-16"
      >
        {/* Page heading */}
        <motion.div
          variants={itemVariants}
          className="mb-8 max-w-2xl"
        >
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#a6ff00]/10 bg-[#a6ff00]/[0.035]">
              <Sparkles
                size={12}
                className="text-[#a6ff00]/70"
              />
            </span>

            <p className="text-[9px] font-semibold uppercase tracking-[0.25em] text-[#a6ff00]/50">
              Syncly control center
            </p>
          </div>

          <h1 className="mt-5 text-3xl font-semibold tracking-[-0.045em] text-white sm:text-4xl lg:text-5xl">
            Account & settings.
          </h1>

          <p className="mt-3 max-w-xl text-xs leading-6 text-white/25 sm:text-sm">
            Manage your profile, account security,
            notifications and the way Syncly feels.
          </p>
        </motion.div>

        {/* =======================================================
            MAIN GRID
        ======================================================= */}
        <div className="grid gap-6 lg:grid-cols-[240px_minmax(0,1fr)] lg:items-start lg:gap-8">
          {/* =====================================================
              SIDEBAR
          ===================================================== */}
          <motion.aside
            variants={itemVariants}
            className="hidden lg:block lg:sticky lg:top-[96px]"
          >
            <div className="rounded-2xl border border-white/[0.06] bg-white/[0.015] p-2">
              <div className="px-3 pb-3 pt-2">
                <p className="text-[8px] font-semibold uppercase tracking-[0.2em] text-white/15">
                  Settings
                </p>
              </div>

              <div className="space-y-0.5">
                {settingsItems.map((item) => (
                  <SettingsNavItem
                    key={item.id}
                    item={item}
                  />
                ))}
              </div>
            </div>

            {/* Security indicator */}
            <div className="mt-3 rounded-2xl border border-[#a6ff00]/[0.08] bg-[#a6ff00]/[0.018] p-4">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#a6ff00]/10 bg-[#a6ff00]/[0.035]">
                  <Lock
                    size={12}
                    className="text-[#a6ff00]/60"
                  />
                </span>

                <div>
                  <p className="text-[10px] font-medium text-white/45">
                    Account protected
                  </p>

                  <p className="mt-0.5 text-[8px] text-white/15">
                    Syncly security
                  </p>
                </div>
              </div>
            </div>
          </motion.aside>

          {/* =====================================================
              SETTINGS CONTENT
          ===================================================== */}
          <div className="min-w-0 space-y-5">
            {/* Mobile navigation */}
            <motion.div
              variants={itemVariants}
              className="overflow-x-auto lg:hidden"
            >
              <div className="flex min-w-max gap-2 pb-1">
                {settingsItems.map((item) => {
                  const Icon = item.icon;

                  return (
                    <a
                      key={item.id}
                      href={`#${item.id}`}
                      className="inline-flex h-9 items-center gap-2 rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 text-[9px] font-semibold uppercase tracking-wider text-white/30 transition hover:border-[#a6ff00]/15 hover:text-[#a6ff00]"
                    >
                      <Icon size={12} />
                      {item.label}
                    </a>
                  );
                })}
              </div>
            </motion.div>

            {/* ===================================================
                PROFILE
            =================================================== */}
            <motion.section
              id="profile"
              variants={itemVariants}
              className="scroll-mt-28 overflow-hidden rounded-3xl border border-white/[0.07] bg-white/[0.018]"
            >
              <div className="border-b border-white/[0.05] p-5 sm:p-6">
                <SectionHeading
                  eyebrow="Identity"
                  title="Profile"
                  description="How you appear across Syncly."
                />
              </div>

              <div className="p-5 sm:p-6">
                <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                  {/* Avatar */}
                  <div className="relative mx-auto sm:mx-0">
                    <div className="flex h-20 w-20 items-center justify-center rounded-3xl border border-[#a6ff00]/10 bg-[#a6ff00]/[0.035]">
                      <UserRound
                        size={28}
                        strokeWidth={1.4}
                        className="text-[#a6ff00]/60"
                      />
                    </div>

                    <span className="absolute -bottom-1.5 -right-1.5 flex h-6 w-6 items-center justify-center rounded-full border-4 border-[#050505] bg-[#a6ff00]">
                      <Check
                        size={11}
                        strokeWidth={3}
                        className="text-black"
                      />
                    </span>
                  </div>

                  {/* User */}
                  <div className="min-w-0 flex-1 text-center sm:text-left">
                    <p className="text-base font-semibold text-white/75">
                      Syncly User
                    </p>

                    <p className="mt-1 text-[11px] text-white/25">
                      Your Syncly profile
                    </p>

                    <div className="mt-3 inline-flex items-center gap-2 rounded-full border border-white/[0.06] bg-white/[0.02] px-3 py-1.5">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#a6ff00] shadow-[0_0_8px_rgba(166,255,0,0.5)]" />

                      <span className="text-[8px] font-semibold uppercase tracking-[0.16em] text-white/30">
                        Active account
                      </span>
                    </div>
                  </div>

                  {/* Edit */}
                  <button
                    type="button"
                    className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-white/[0.07] bg-white/[0.02] px-4 text-[9px] font-semibold uppercase tracking-wider text-white/35 transition hover:border-[#a6ff00]/15 hover:bg-[#a6ff00]/[0.025] hover:text-[#a6ff00]"
                  >
                    Edit profile
                    <ArrowRight size={12} />
                  </button>
                </div>
              </div>
            </motion.section>

            {/* ===================================================
                ACCOUNT
            =================================================== */}
            <motion.section
              id="account"
              variants={itemVariants}
              className="scroll-mt-28 overflow-hidden rounded-3xl border border-white/[0.07] bg-white/[0.018]"
            >
              <div className="border-b border-white/[0.05] p-5 sm:p-6">
                <SectionHeading
                  eyebrow="Account"
                  title="Account details"
                  description="Manage the information connected to your Syncly account."
                />
              </div>

              <div className="px-5 sm:px-6">
                <SettingRow
                  icon={CircleUserRound}
                  title="Email address"
                  description="Your account's primary email address."
                  action={
                    <span className="shrink-0 rounded-lg border border-white/[0.06] bg-white/[0.02] px-2.5 py-1.5 text-[8px] font-semibold uppercase tracking-wider text-white/25">
                      Protected
                    </span>
                  }
                />

                <SettingRow
                  icon={Eye}
                  title="Account visibility"
                  description="Control what other room members can see."
                  action={
                    <span className="shrink-0 text-[9px] font-medium text-white/25">
                      Private
                    </span>
                  }
                />
              </div>
            </motion.section>

            {/* ===================================================
                SECURITY
            =================================================== */}
            <motion.section
              id="security"
              variants={itemVariants}
              className="scroll-mt-28 overflow-hidden rounded-3xl border border-white/[0.07] bg-white/[0.018]"
            >
              <div className="border-b border-white/[0.05] p-5 sm:p-6">
                <SectionHeading
                  eyebrow="Protection"
                  title="Security"
                  description="Keep your account and sessions protected."
                />
              </div>

              <div className="px-5 sm:px-6">
                <SettingRow
                  icon={KeyRound}
                  title="Password"
                  description="Update your account password."
                  action={
                    <button
                      type="button"
                      className="shrink-0 text-[9px] font-semibold uppercase tracking-wider text-white/30 transition hover:text-[#a6ff00]"
                    >
                      Change
                    </button>
                  }
                />

                <SettingRow
                  icon={Monitor}
                  title="Active sessions"
                  description="Review devices currently signed into Syncly."
                  action={
                    <button
                      type="button"
                      className="shrink-0 text-[9px] font-semibold uppercase tracking-wider text-white/30 transition hover:text-[#a6ff00]"
                    >
                      Review
                    </button>
                  }
                />

                <SettingRow
                  icon={ShieldCheck}
                  title="Security status"
                  description="Your current authentication session is protected."
                  action={
                    <span className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-[#a6ff00]/10 bg-[#a6ff00]/[0.035] px-2.5 py-1.5 text-[8px] font-semibold uppercase tracking-wider text-[#a6ff00]/60">
                      <span className="h-1 w-1 rounded-full bg-[#a6ff00]" />
                      Secure
                    </span>
                  }
                />
              </div>
            </motion.section>

            {/* ===================================================
                NOTIFICATIONS
            =================================================== */}
            <motion.section
              id="notifications"
              variants={itemVariants}
              className="scroll-mt-28 overflow-hidden rounded-3xl border border-white/[0.07] bg-white/[0.018]"
            >
              <div className="border-b border-white/[0.05] p-5 sm:p-6">
                <SectionHeading
                  eyebrow="Stay connected"
                  title="Notifications"
                  description="Choose how Syncly keeps you informed."
                />
              </div>

              <div className="p-5 sm:p-6">
                <div className="flex items-center justify-between gap-4 rounded-2xl border border-white/[0.06] bg-black/20 p-4">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/[0.06] bg-white/[0.02]">
                      <Bell
                        size={15}
                        className="text-white/30"
                      />
                    </div>

                    <div className="min-w-0">
                      <p className="text-xs font-medium text-white/55">
                        Room activity
                      </p>

                      <p className="mt-1 text-[10px] leading-4 text-white/20">
                        Get notified about important room
                        activity.
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    aria-label="Toggle room activity notifications"
                    className="relative h-6 w-11 shrink-0 rounded-full bg-[#a6ff00]/80 transition"
                  >
                    <span className="absolute right-1 top-1 h-4 w-4 rounded-full bg-black shadow-sm" />
                  </button>
                </div>
              </div>
            </motion.section>

            {/* ===================================================
                APPEARANCE
            =================================================== */}
            <motion.section
              id="appearance"
              variants={itemVariants}
              className="scroll-mt-28 overflow-hidden rounded-3xl border border-white/[0.07] bg-white/[0.018]"
            >
              <div className="border-b border-white/[0.05] p-5 sm:p-6">
                <SectionHeading
                  eyebrow="Experience"
                  title="Appearance"
                  description="Syncly is designed around a dark, immersive interface."
                />
              </div>

              <div className="grid gap-3 p-5 sm:grid-cols-3 sm:p-6">
                {/* Dark */}
                <button
                  type="button"
                  className="group relative overflow-hidden rounded-2xl border border-[#a6ff00]/20 bg-[#a6ff00]/[0.035] p-4 text-left"
                >
                  <div className="absolute right-3 top-3 flex h-5 w-5 items-center justify-center rounded-full bg-[#a6ff00]">
                    <Check
                      size={11}
                      strokeWidth={3}
                      className="text-black"
                    />
                  </div>

                  <Moon
                    size={17}
                    className="text-[#a6ff00]/70"
                  />

                  <p className="mt-5 text-xs font-medium text-white/60">
                    Dark
                  </p>

                  <p className="mt-1 text-[9px] text-white/20">
                    Current theme
                  </p>
                </button>

                {/* System */}
                <button
                  type="button"
                  className="group rounded-2xl border border-white/[0.06] bg-black/20 p-4 text-left transition hover:border-white/[0.12]"
                >
                  <Monitor
                    size={17}
                    className="text-white/25 transition group-hover:text-white/50"
                  />

                  <p className="mt-5 text-xs font-medium text-white/45">
                    System
                  </p>

                  <p className="mt-1 text-[9px] text-white/15">
                    Follow device
                  </p>
                </button>

                {/* Accent */}
                <div className="rounded-2xl border border-white/[0.06] bg-black/20 p-4">
                  <Palette
                    size={17}
                    className="text-white/25"
                  />

                  <p className="mt-5 text-xs font-medium text-white/45">
                    Syncly Lime
                  </p>

                  <div className="mt-3 flex items-center gap-2">
                    <span className="h-4 w-4 rounded-full bg-[#a6ff00] shadow-[0_0_12px_rgba(166,255,0,0.3)]" />

                    <span className="text-[9px] text-white/20">
                      #A6FF00
                    </span>
                  </div>
                </div>
              </div>
            </motion.section>

            {/* ===================================================
                DANGER / LOGOUT
            =================================================== */}
            <motion.section
              variants={itemVariants}
              className="overflow-hidden rounded-3xl border border-red-400/[0.08] bg-red-400/[0.015]"
            >
              <div className="p-5 sm:p-6">
                <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-start gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-red-400/[0.08] bg-red-400/[0.025]">
                      <LogOut
                        size={14}
                        className="text-red-300/50"
                      />
                    </div>

                    <div>
                      <p className="text-xs font-medium text-white/55">
                        Sign out
                      </p>

                      <p className="mt-1 max-w-md text-[10px] leading-5 text-white/20">
                        End your current Syncly session on
                        this device.
                      </p>
                    </div>
                  </div>

                  <LogoutButton />
                </div>
              </div>
            </motion.section>

            {/* Footer */}
            <motion.div
              variants={itemVariants}
              className="flex flex-col items-center justify-center gap-2 py-4 text-center"
            >
              <div className="flex items-center gap-2">
                <span className="h-1 w-1 rounded-full bg-[#a6ff00]/60" />

                <span className="text-[8px] font-semibold uppercase tracking-[0.22em] text-white/15">
                  Syncly
                </span>

                <span className="h-1 w-1 rounded-full bg-white/10" />
              </div>

              <p className="text-[8px] text-white/10">
                One song. Same moment.
              </p>
            </motion.div>
          </div>
        </div>
      </motion.div>
    </main>
  );
}