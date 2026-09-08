"use client";

import { useCallback, useEffect, useState } from "react";
import { Loader2 } from "lucide-react";

import WelcomeCard from "@/components/dashboard/WelcomeCard";
import QuickActions from "@/components/dashboard/QuickActions";
import StatsGrid from "@/components/dashboard/StatsGrid";
import RecentlyPlayed from "@/components/dashboard/RecentlyPlayed";
import ProfileCard from "@/components/dashboard/ProfileCard";

export default function DashboardHome({ user: initialUser }) {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");


  const loadDashboard = useCallback(
    async (showRefreshState = false) => {
      try {
        if (showRefreshState) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        setError("");

        const response = await fetch("/api/dashboard", {
          method: "GET",

          cache: "no-store",

          headers: {
            Accept: "application/json",
          },

          credentials: "include",
        });

        const result = await response.json();

        if (!response.ok || !result?.success) {
          throw new Error(
            result?.error ||
              "Unable to load dashboard."
          );
        }

        setDashboard(result.data);
      } catch (error) {
        console.error(
          "DASHBOARD_LOAD_ERROR:",
          error
        );

        setError(
          error instanceof Error
            ? error.message
            : "Unable to load dashboard."
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    []
  );

  /*
   * =========================================================
   * INITIAL LOAD
   * =========================================================
   */

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  /*
   * =========================================================
   * DATA
   * =========================================================
   */

  const user =
    dashboard?.user ||
    initialUser ||
    {};

  const stats =
    dashboard?.stats || {
      listeningTimeMinutes: 0,
      songsPlayed: 0,
      roomsJoined: 0,
      peopleSynced: 0,
      activeRooms: 0,
    };

  const rooms = Array.isArray(
    dashboard?.rooms
  )
    ? dashboard.rooms
    : [];

  const recentlyPlayed = Array.isArray(
    dashboard?.recentlyPlayed
  )
    ? dashboard.recentlyPlayed
    : [];

  /*
   * =========================================================
   * INITIAL LOADING
   * =========================================================
   */

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#a6ff00]/10 bg-[#a6ff00]/[0.04]">
            <Loader2
              size={20}
              className="animate-spin text-[#a6ff00]"
            />
          </div>

          <p className="mt-4 text-xs font-medium text-white/40">
            Preparing your listening space...
          </p>
        </div>
      </div>
    );
  }

  /*
   * =========================================================
   * ERROR STATE
   * =========================================================
   */

  if (error) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-4">
        <div className="w-full max-w-md rounded-3xl border border-red-400/10 bg-red-400/[0.03] p-6 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-red-400/10 bg-red-400/[0.05] text-red-300">
            !
          </div>

          <h2 className="mt-4 text-sm font-semibold text-white/80">
            Dashboard unavailable
          </h2>

          <p className="mt-2 text-xs leading-5 text-white/30">
            {error}
          </p>

          <button
            type="button"
            onClick={() => loadDashboard()}
            className="mt-5 rounded-xl bg-[#a6ff00] px-4 py-2.5 text-xs font-bold text-black transition hover:brightness-105"
          >
            Try again
          </button>
        </div>
      </div>
    );
  }

  /*
   * =========================================================
   * DASHBOARD
   * =========================================================
   *
   * No visible refresh button here.
   *
   * The dashboard stays visually clean.
   * Data refresh will happen programmatically when needed.
   */

  return (
    <div className="space-y-6 sm:space-y-7 lg:space-y-8">
      <WelcomeCard user={user} />

      <QuickActions />

      <StatsGrid stats={stats} />

      <RecentlyPlayed
        songs={recentlyPlayed}
      />

      <ProfileCard user={user} />
    </div>
  );
}