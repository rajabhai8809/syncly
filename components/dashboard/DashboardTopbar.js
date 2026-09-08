import { Bell, Search } from "lucide-react";

export default function DashboardTopbar({ user }) {
  const firstName = user?.name?.split(" ")[0] || "User";

  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.06] bg-[#050505]/80 backdrop-blur-xl">
      <div className="flex h-[72px] items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Left */}
        <div className="min-w-0">
          <p className="hidden text-[10px] font-medium uppercase tracking-[0.22em] text-white/25 sm:block">
            Your listening space
          </p>

          <h2 className="truncate text-sm font-medium tracking-[-0.02em] text-white/80 sm:mt-1 sm:text-base">
            Hey, {firstName}
          </h2>
        </div>

        {/* Right */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Search */}
          <button
            type="button"
            aria-label="Search music"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.07] bg-white/[0.025] text-white/40 transition hover:border-white/[0.12] hover:bg-white/[0.05] hover:text-white/80"
          >
            <Search size={17} strokeWidth={1.8} />
          </button>

          {/* Notifications */}
          <button
            type="button"
            aria-label="Notifications"
            className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.07] bg-white/[0.025] text-white/40 transition hover:border-white/[0.12] hover:bg-white/[0.05] hover:text-white/80"
          >
            <Bell size={17} strokeWidth={1.8} />

            <span className="absolute right-2.5 top-2.5 h-1.5 w-1.5 rounded-full bg-[#a6ff00]" />
          </button>

          {/* Avatar */}
          <div className="ml-1 flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-white/[0.08] bg-white/[0.05]">
            {user?.image ? (
              <img
                src={user.image}
                alt=""
                className="h-full w-full object-cover"
              />
            ) : (
              <span className="text-xs font-semibold text-[#a6ff00]">
                {firstName.charAt(0).toUpperCase()}
              </span>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}