"use client";

import { motion } from "framer-motion";
import {
  Activity,
  Music2,
  Pause,
  Play,
  Radio,
  SkipForward,
  UserPlus,
} from "lucide-react";

const ease = [0.22, 1, 0.36, 1];

const iconMap = {
  play: Play,
  pause: Pause,
  next: SkipForward,
  join: UserPlus,
  song: Music2,
  sync: Radio,
};

export default function RoomActivity({
  activities = [],
}) {
  const safeActivities = Array.isArray(activities)
    ? activities
    : [];

  return (
    <motion.section
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease }}
      className="overflow-hidden rounded-[26px] border border-white/[0.07] bg-white/[0.018] backdrop-blur-xl"
    >
      <div className="flex items-center gap-2.5 border-b border-white/[0.05] px-5 py-4 sm:px-6">
        <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/[0.06] bg-white/[0.025]">
          <Activity size={14} className="text-white/35" />
        </div>

        <div>
          <p className="text-[8px] font-semibold uppercase tracking-[0.22em] text-white/20">
            Room activity
          </p>

          <p className="mt-0.5 text-xs font-medium text-white/55">
            Live moments
          </p>
        </div>
      </div>

      <div className="p-4 sm:p-5">
        {safeActivities.length === 0 ? (
          <div className="py-6 text-center">
            <p className="text-[10px] text-white/20">
              Activity will appear here.
            </p>
          </div>
        ) : (
          <div className="relative">
            <div className="absolute bottom-4 left-[17px] top-4 w-px bg-white/[0.05]" />

            <div className="space-y-5">
              {safeActivities.map((activity, index) => {
                const Icon =
                  iconMap[activity?.type] || Activity;

                return (
                  <motion.div
                    key={
                      activity?.id ||
                      activity?._id ||
                      index
                    }
                    initial={{
                      opacity: 0,
                      x: -8,
                    }}
                    animate={{
                      opacity: 1,
                      x: 0,
                    }}
                    transition={{
                      delay: index * 0.04,
                      duration: 0.4,
                      ease,
                    }}
                    className="relative flex gap-3"
                  >
                    <div className="relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/[0.07] bg-[#0b0b0b] text-white/25">
                      <Icon size={13} />
                    </div>

                    <div className="min-w-0 pt-0.5">
                      <p className="text-[10px] leading-4 text-white/45">
                        {activity?.message ||
                          "Something happened in the room."}
                      </p>

                      <p className="mt-1 text-[8px] text-white/12">
                        {activity?.time || "Just now"}
                      </p>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </motion.section>
  );
}