import Link from "next/link";
import {
  ArrowUpRight,
  Mail,
  Settings2,
  ShieldCheck,
} from "lucide-react";

export default function ProfileCard({ user }) {
  const firstName = user?.name?.split(" ")[0] || "User";
  const initial = firstName.charAt(0).toUpperCase();

  return (
    <section className="overflow-hidden rounded-2xl border border-white/[0.07] bg-white/[0.02]">
      <div className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        {/* User */}
        <div className="flex min-w-0 items-center gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.04]">
            {user?.image ? (
              <img
                src={user.image}
                alt=""
                className="h-full w-full object-cover"
              />
            ) : (
              <span className="text-sm font-semibold text-[#a6ff00]">
                {initial}
              </span>
            )}
          </div>

          <div className="min-w-0">
            <p className="text-[9px] font-semibold uppercase tracking-[0.22em] text-white/20">
              Account
            </p>

            <h3 className="mt-1 truncate text-sm font-medium text-white/70">
              {user?.name || "Syncly User"}
            </h3>

            <div className="mt-1 flex min-w-0 items-center gap-1.5 text-white/20">
              <Mail size={11} strokeWidth={1.8} />

              <span className="truncate text-[10px]">
                {user?.email || "No email"}
              </span>
            </div>
          </div>
        </div>

        {/* Status + settings */}
        <div className="flex items-center gap-2">
          <div className="flex h-9 items-center gap-2 rounded-xl border border-[#a6ff00]/10 bg-[#a6ff00]/[0.035] px-3">
            <ShieldCheck
              size={13}
              strokeWidth={1.8}
              className="text-[#a6ff00]/60"
            />

            <span className="text-[9px] font-medium uppercase tracking-[0.1em] text-[#a6ff00]/55">
              Account secure
            </span>
          </div>

          <Link
            href="/settings"
            aria-label="Account settings"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/[0.07] bg-white/[0.02] text-white/30 transition hover:border-white/[0.12] hover:bg-white/[0.04] hover:text-white/70"
          >
            <Settings2 size={15} strokeWidth={1.8} />
          </Link>

          <Link
            href="/settings"
            aria-label="Open account settings"
            className="hidden h-9 items-center gap-1.5 rounded-xl border border-white/[0.07] px-3 text-[9px] font-semibold uppercase tracking-[0.1em] text-white/35 transition hover:border-white/[0.12] hover:text-white/70 sm:flex"
          >
            Manage

            <ArrowUpRight size={12} />
          </Link>
        </div>
      </div>
    </section>
  );
}