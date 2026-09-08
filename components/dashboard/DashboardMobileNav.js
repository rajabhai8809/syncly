import Link from "next/link";
import {
  Compass,
  Home,
  Settings,
  Plus,
  Users,
} from "lucide-react";

const items = [
  {
    label: "Home",
    href: "/dashboard",
    icon: Home,
  },
  {
    label: "Rooms",
    href: "/dashboard/rooms",
    icon: Users,
  },
  {
    label: "Discover",
    href: "/music",
    icon: Compass,
  },
  {
    label: "Profile",
    href: "/settings",
    icon: Settings,
  },
];

function NavItem({ item, active = false }) {
  const Icon = item.icon;

  return (
    <Link
      href={item.href}
      className={`flex h-full min-w-0 flex-col items-center justify-center gap-1.5 transition active:scale-95 ${
        active ? "text-white/70" : "text-white/30"
      }`}
    >
      <Icon
        size={18}
        strokeWidth={active ? 2 : 1.8}
        className={active ? "text-white/70" : ""}
      />

      <span className="text-[8px] font-medium uppercase tracking-[0.08em]">
        {item.label}
      </span>
    </Link>
  );
}

export default function DashboardMobileNav() {
  return (
    <nav
      className="fixed inset-x-3 bottom-3 z-50 lg:hidden"
      style={{
        paddingBottom: "env(safe-area-inset-bottom)",
      }}
    >
      <div className="grid h-[68px] grid-cols-5 items-center rounded-2xl border border-white/[0.08] bg-[#0b0b0b]/95 px-1.5 shadow-2xl shadow-black/50 backdrop-blur-2xl">
        {/* Home */}
        <NavItem item={items[0]} active />

        {/* Rooms */}
        <NavItem item={items[1]} />

        {/* Create Room */}
        <Link
          href="/room/create"
          aria-label="Create room"
          className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#a6ff00] text-black shadow-[0_0_30px_rgba(166,255,0,0.12)] transition hover:brightness-110 active:scale-90"
        >
          <Plus size={22} strokeWidth={2.5} />
        </Link>

        {/* Discover */}
        <NavItem item={items[2]} />

        {/* Library */}
        <NavItem item={items[3]} />
      </div>
    </nav>
  );
}