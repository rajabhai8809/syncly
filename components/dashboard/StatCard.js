import { ArrowUpRight } from "lucide-react";

export default function StatCard({
  label,
  value,
  description,
  icon: Icon,
}) {
  return (
    <div className="group relative overflow-hidden rounded-2xl border border-white/[0.07] bg-white/[0.02] p-4 transition duration-300 hover:border-white/[0.12] hover:bg-white/[0.035] sm:p-5">
      {/* Hover glow */}
      <div className="pointer-events-none absolute -right-10 -top-10 h-24 w-24 rounded-full bg-[#a6ff00]/[0.05] opacity-0 blur-3xl transition duration-500 group-hover:opacity-100" />

      <div className="relative z-10">
        {/* Top */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/[0.07] bg-white/[0.035] text-white/40 transition group-hover:border-[#a6ff00]/15 group-hover:text-[#a6ff00]/70">
            <Icon size={16} strokeWidth={1.8} />
          </div>

          <ArrowUpRight
            size={14}
            strokeWidth={1.8}
            className="text-white/10 transition duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-white/30"
          />
        </div>

        {/* Value */}
        <div className="mt-6">
          <p className="text-2xl font-semibold tracking-[-0.05em] text-white/90 sm:text-3xl">
            {value}
          </p>

          <p className="mt-1 text-[10px] font-medium uppercase tracking-[0.12em] text-white/35">
            {label}
          </p>
        </div>

        {/* Description */}
        <p className="mt-3 text-[10px] leading-4 text-white/20">
          {description}
        </p>
      </div>
    </div>
  );
}