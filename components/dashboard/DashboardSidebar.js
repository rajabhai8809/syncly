import Link from "next/link";
import {
  Compass,
  Home,
  Library,
  LogOut,
  Plus,
  Settings,
  Users,
} from "lucide-react";

import LogoutButton from "@/components/LogoutButton";

const navigation = [
  {
    label: "Overview",
    href: "/dashboard",
    icon: Home,
  },
  {
    label: "My Rooms",
    href: "/dashboard/rooms",
    icon: Users,
  },
  {
    label: "Discover",
    href: "/music",
    icon: Compass,
  },
  {
    label: "Library",
    href: "/music",
    icon: Library,
  },
];

export default function DashboardSidebar() {
  return (
    <aside className="hidden w-[250px] shrink-0 border-r border-white/[0.06] lg:block">
      <div className="sticky top-0 flex h-screen flex-col p-5">
        {/* Logo */}
        <Link
          href="/dashboard"
          className="group mb-10 flex items-center gap-2.5"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#a6ff00] text-black transition-transform duration-300 group-hover:scale-105">
            <span className="text-sm font-black">S</span>
          </div>

          <span className="text-lg font-semibold tracking-[-0.05em]">
            syncly
          </span>
        </Link>

        {/* Create room */}
        <Link
          href="/room/create"
          className="mb-7 flex h-11 items-center justify-center gap-2 rounded-xl bg-[#a6ff00] px-4 text-xs font-bold uppercase tracking-[0.08em] text-black transition hover:brightness-110 active:scale-[0.98]"
        >
          <Plus size={16} strokeWidth={2.5} />
          Create room
        </Link>

        {/* Navigation */}
        <div>
          <p className="mb-3 px-2 text-[9px] font-semibold uppercase tracking-[0.25em] text-white/20">
            Workspace
          </p>

          <nav className="space-y-1">
            {navigation.map((item) => {
              const Icon = item.icon;

              return (
                <Link
                  key={item.label}
                  href={item.href}
                  className={`group flex h-10 items-center gap-3 rounded-xl px-3 text-xs font-medium transition ${
                    item.href === "/dashboard"
                      ? "bg-white/[0.06] text-white"
                      : "text-white/40 hover:bg-white/[0.04] hover:text-white/80"
                  }`}
                >
                  <Icon
                    size={16}
                    strokeWidth={1.8}
                    className={
                      item.href === "/dashboard"
                        ? "text-[#a6ff00]"
                        : "text-white/30 transition group-hover:text-white/70"
                    }
                  />

                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Bottom */}
        <div className="mt-auto space-y-3">
          <Link
            href="/settings"
            className="flex h-10 items-center gap-3 rounded-xl px-3 text-xs font-medium text-white/35 transition hover:bg-white/[0.04] hover:text-white/80"
          >
            <Settings size={16} strokeWidth={1.8} />
            Settings
          </Link>

          <LogoutButton />
        </div>
      </div>
    </aside>
  );
}