import {
  Clock3,
  Headphones,
  Radio,
  Users,
} from "lucide-react";

import StatCard from "@/components/dashboard/StatCard";

const stats = [
  {
    label: "Listening time",
    value: "0h",
    description: "Total time listening",
    icon: Clock3,
  },
  {
    label: "Songs played",
    value: "0",
    description: "Songs you've listened to",
    icon: Headphones,
  },
  {
    label: "Rooms joined",
    value: "0",
    description: "Shared sessions",
    icon: Radio,
  },
  {
    label: "People synced",
    value: "0",
    description: "People you've listened with",
    icon: Users,
  },
];

export default function StatsGrid() {
  return (
    <section>
      <div className="mb-3 px-1">
        <p className="text-[9px] font-semibold uppercase tracking-[0.25em] text-white/25">
          Your activity
        </p>

        <h2 className="mt-1 text-sm font-medium text-white/70">
          Your Syncly stats
        </h2>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((stat) => (
          <StatCard key={stat.label} {...stat} />
        ))}
      </div>
    </section>
  );
}