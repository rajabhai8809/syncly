"use client";

import { motion } from "framer-motion";
import {
  Crown,
  Mic,
  MicOff,
  Users,
} from "lucide-react";

const ease = [0.22, 1, 0.36, 1];

export default function RoomMembers({
  members = [],
  capacity = 10,
  ownerId,
  currentUserId,
}) {
  const safeMembers = Array.isArray(members) ? members : [];

  return (
    <motion.section
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease }}
      className="overflow-hidden rounded-[26px] border border-white/[0.07] bg-white/[0.018] backdrop-blur-xl"
    >
      <div className="flex items-center justify-between border-b border-white/[0.05] px-5 py-4 sm:px-6">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/[0.06] bg-white/[0.025]">
            <Users size={14} className="text-white/35" />
          </div>

          <div>
            <p className="text-[8px] font-semibold uppercase tracking-[0.22em] text-white/20">
              Listening together
            </p>

            <p className="mt-0.5 text-xs font-medium text-white/65">
              {safeMembers.length}{" "}
              <span className="text-white/20">
                / {capacity}
              </span>
            </p>
          </div>
        </div>

        <span className="relative flex h-2 w-2">
          <span className="absolute inset-0 animate-ping rounded-full bg-[#a6ff00]/40" />
          <span className="relative h-2 w-2 rounded-full bg-[#a6ff00]" />
        </span>
      </div>

      <div className="p-3 sm:p-4">
        {safeMembers.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/[0.06] px-4 py-7 text-center">
            <p className="text-xs text-white/25">
              Waiting for listeners...
            </p>
          </div>
        ) : (
          <div className="space-y-1.5">
            {safeMembers.map((member, index) => {
              const user = member?.user || member;

              const id = String(
                user?._id ||
                  user?.id ||
                  member?._id ||
                  ""
              );

              const isOwner =
                String(ownerId || "") === id;

              const isCurrent =
                String(currentUserId || "") === id;

              const name =
                user?.name ||
                user?.email?.split("@")[0] ||
                "Listener";

              const image = user?.image || null;

              return (
                <motion.div
                  key={id || index}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{
                    delay: index * 0.05,
                    duration: 0.4,
                    ease,
                  }}
                  className="group flex items-center gap-3 rounded-2xl px-2.5 py-2.5 transition hover:bg-white/[0.025]"
                >
                  <div className="relative shrink-0">
                    {image ? (
                      <img
                        src={image}
                        alt=""
                        className="h-9 w-9 rounded-xl object-cover ring-1 ring-white/[0.08]"
                      />
                    ) : (
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/[0.07] bg-white/[0.035] text-xs font-semibold text-white/50">
                        {name
                          .charAt(0)
                          .toUpperCase()}
                      </div>
                    )}

                    <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-[#090909] bg-[#a6ff00]" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <p className="truncate text-[11px] font-medium text-white/65">
                        {name}
                      </p>

                      {isCurrent && (
                        <span className="rounded-full bg-white/[0.05] px-1.5 py-0.5 text-[7px] font-semibold uppercase tracking-[0.12em] text-white/25">
                          You
                        </span>
                      )}
                    </div>

                    <p className="mt-0.5 text-[8px] text-white/15">
                      Listening now
                    </p>
                  </div>

                  {isOwner && (
                    <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#a6ff00]/[0.05] text-[#a6ff00]/55">
                      <Crown size={12} />
                    </div>
                  )}

                  {!isOwner && (
                    <div className="text-white/10">
                      {member?.muted ? (
                        <MicOff size={13} />
                      ) : (
                        <Mic size={13} />
                      )}
                    </div>
                  )}
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </motion.section>
  );
}