"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import {
  ArrowRight,
  BarChart3,
  Bell,
  BookOpen,
  ExternalLink,
  LayoutGrid,
  LogOut,
  Nfc,
  X,
} from "lucide-react";

const STORAGE_PREFIX = "tapcard_analytics_seen_";

interface DashboardNavProps {
  userId?: string;
  savedSlug?: string | null;
  userEmail?: string | null;
}

export function DashboardNav({
  userId,
  savedSlug,
  userEmail,
}: DashboardNavProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);
  const [unseenStats, setUnseenStats] = useState<{
    scans: number;
    clicks: number;
  }>({ scans: 0, clicks: 0 });
  const [toastDismissed, setToastDismissed] = useState(false);

  const isEditor = pathname === "/dashboard";
  const isAnalytics = pathname.startsWith("/dashboard/analytics");

  useEffect(() => {
    if (!userId || isAnalytics) return;

    let active = true;
    const supabase = createClient();
    const storageKey = `${STORAGE_PREFIX}${userId}`;

    const checkAnalytics = async () => {
      try {
        const [{ count }, { data: linksData }] = await Promise.all([
          supabase
            .from("scans")
            .select("*", { count: "exact", head: true })
            .eq("profile_id", userId),
          supabase.from("links").select("clicks").eq("profile_id", userId),
        ]);

        if (!active) return;

        const currentScans = count ?? 0;
        const currentClicks = (linksData ?? []).reduce(
          (sum, row) => sum + ((row as { clicks?: number }).clicks ?? 0),
          0
        );

        let seenScans = 0;
        let seenClicks = 0;
        try {
          const raw = window.localStorage.getItem(storageKey);
          if (raw) {
            const parsed = JSON.parse(raw) as {
              scans?: number;
              clicks?: number;
            };
            seenScans = parsed.scans ?? 0;
            seenClicks = parsed.clicks ?? 0;
          }
        } catch {
          // Ignore storage access errors
        }

        setUnseenStats({
          scans: Math.max(0, currentScans - seenScans),
          clicks: Math.max(0, currentClicks - seenClicks),
        });
      } catch {
        // Ignore transient fetch errors
      }
    };

    void checkAnalytics();

    const interval = setInterval(() => {
      void checkAnalytics();
    }, 15000);

    const channel = supabase
      .channel(`nav-analytics-${userId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "scans",
          filter: `profile_id=eq.${userId}`,
        },
        () => {
          void checkAnalytics();
        }
      )
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "links",
          filter: `profile_id=eq.${userId}`,
        },
        () => {
          void checkAnalytics();
        }
      )
      .subscribe();

    return () => {
      active = false;
      clearInterval(interval);
      void supabase.removeChannel(channel);
    };
  }, [userId, isAnalytics]);

  const totalUnseen = isAnalytics ? 0 : unseenStats.scans + unseenStats.clicks;

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
      router.push("/login");
      router.refresh();
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur-md">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 sm:gap-5">
            <Link href="/" className="flex items-center gap-2.5 shrink-0">
              <div className="w-9 h-9 rounded-xl bg-slate-900 text-white flex items-center justify-center">
                <Nfc className="w-5 h-5" />
              </div>
              <span className="text-lg font-bold tracking-tight text-slate-900 hidden sm:inline">
                TapCard
              </span>
            </Link>

            <nav className="flex items-center gap-1 rounded-xl bg-slate-100 p-1">
              <Link
                href="/dashboard"
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 sm:px-3 py-1.5 text-xs sm:text-sm font-medium transition-all ${
                  isEditor
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <LayoutGrid className="w-4 h-4" />
                Editor
              </Link>
              <Link
                href="/dashboard/analytics"
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 sm:px-3 py-1.5 text-xs sm:text-sm font-medium transition-all ${
                  isAnalytics
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <BarChart3 className="w-4 h-4" />
                <span>Analytics</span>
                {totalUnseen > 0 && (
                  <span
                    aria-label={`${totalUnseen} new analytics updates`}
                    className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-1.5 py-0.5 text-[10px] font-bold leading-none text-white"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                    +{totalUnseen}
                  </span>
                )}
              </Link>
            </nav>

            <Link
              href="/nfc-guide"
              target="_blank"
              className="hidden md:inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 transition-colors"
            >
              <BookOpen className="w-3.5 h-3.5 text-emerald-600" />
              NFC Tutorial
            </Link>
          </div>

          <div className="flex items-center gap-2">
            {savedSlug && (
              <Link
                href={`/${savedSlug}`}
                target="_blank"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
              >
                <span className="hidden md:inline font-mono">/{savedSlug}</span>
                <span className="md:hidden">Card</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </Link>
            )}

            {userEmail && (
              <span className="hidden xl:inline text-xs text-slate-500 max-w-[180px] truncate">
                {userEmail}
              </span>
            )}

            <button
              type="button"
              onClick={handleSignOut}
              disabled={signingOut}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      {/* Floating New Analytics Notification Toast on Editor */}
      {totalUnseen > 0 && !toastDismissed && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-40 max-w-xs rounded-2xl border border-emerald-200 bg-white p-4 shadow-xl ring-1 ring-black/5 space-y-2.5"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                <Bell className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-900">
                  New Analytics Activity!
                </p>
                <p className="text-[11px] text-slate-600">
                  {unseenStats.scans > 0 &&
                    `+${unseenStats.scans} ${
                      unseenStats.scans === 1 ? "scan" : "scans"
                    }`}
                  {unseenStats.scans > 0 && unseenStats.clicks > 0 ? " • " : ""}
                  {unseenStats.clicks > 0 &&
                    `+${unseenStats.clicks} ${
                      unseenStats.clicks === 1 ? "link click" : "link clicks"
                    }`}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setToastDismissed(true)}
              aria-label="Dismiss notification"
              className="text-slate-400 hover:text-slate-700 p-0.5 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <Link
            href="/dashboard/analytics"
            className="inline-flex items-center justify-center gap-1.5 w-full rounded-xl bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-700 transition-colors"
          >
            View Analytics
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}
    </>
  );
}
