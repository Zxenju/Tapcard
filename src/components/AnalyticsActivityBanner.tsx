"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Bell, RefreshCw, Sparkles, X } from "lucide-react";

const STORAGE_PREFIX = "tapcard_analytics_seen_";

interface AnalyticsActivityBannerProps {
  userId: string;
  currentScans: number;
  currentClicks: number;
}

export function AnalyticsActivityBanner({
  userId,
  currentScans,
  currentClicks,
}: AnalyticsActivityBannerProps) {
  const router = useRouter();
  const [deltaSinceLastVisit, setDeltaSinceLastVisit] = useState<{
    scans: number;
    clicks: number;
  } | null>(null);
  const [liveDelta, setLiveDelta] = useState<{
    scans: number;
    clicks: number;
  } | null>(null);

  useEffect(() => {
    let active = true;
    const key = `${STORAGE_PREFIX}${userId}`;

    // Compare against previously seen counts and mark current snapshot as seen
    void Promise.resolve().then(() => {
      if (!active) return;
      try {
        const raw = window.localStorage.getItem(key);
        if (raw) {
          const prev = JSON.parse(raw) as { scans?: number; clicks?: number };
          const newScans = Math.max(0, currentScans - (prev.scans ?? 0));
          const newClicks = Math.max(0, currentClicks - (prev.clicks ?? 0));
          if (newScans > 0 || newClicks > 0) {
            setDeltaSinceLastVisit({ scans: newScans, clicks: newClicks });
          }
        } else if (currentScans > 0 || currentClicks > 0) {
          setDeltaSinceLastVisit({ scans: currentScans, clicks: currentClicks });
        }
        window.localStorage.setItem(
          key,
          JSON.stringify({ scans: currentScans, clicks: currentClicks })
        );
      } catch {
        // Ignore storage errors in private browsing
      }
    });

    const supabase = createClient();

    const checkForNewLiveActivity = async () => {
      try {
        const [{ count }, { data: linksData }] = await Promise.all([
          supabase
            .from("scans")
            .select("*", { count: "exact", head: true })
            .eq("profile_id", userId),
          supabase.from("links").select("clicks").eq("profile_id", userId),
        ]);

        if (!active) return;
        const latestScans = count ?? currentScans;
        const latestClicks = (linksData ?? []).reduce(
          (sum, row) => sum + ((row as { clicks?: number }).clicks ?? 0),
          0
        );

        const diffScans = Math.max(0, latestScans - currentScans);
        const diffClicks = Math.max(0, latestClicks - currentClicks);
        if (diffScans > 0 || diffClicks > 0) {
          setLiveDelta({ scans: diffScans, clicks: diffClicks });
        }
      } catch {
        // Ignore transient network errors
      }
    };

    const interval = setInterval(() => {
      void checkForNewLiveActivity();
    }, 15000);

    const channel = supabase
      .channel(`analytics-live-${userId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "scans",
          filter: `profile_id=eq.${userId}`,
        },
        () => {
          void checkForNewLiveActivity();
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
          void checkForNewLiveActivity();
        }
      )
      .subscribe();

    return () => {
      active = false;
      clearInterval(interval);
      void supabase.removeChannel(channel);
    };
  }, [userId, currentScans, currentClicks]);

  const handleRefresh = () => {
    setLiveDelta(null);
    router.refresh();
  };

  return (
    <div className="space-y-3">
      {liveDelta && (
        <div
          role="status"
          aria-live="polite"
          className="rounded-2xl border border-blue-200 bg-blue-50 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs text-blue-900"
        >
          <div className="flex items-center gap-2 font-medium">
            <Bell className="w-4 h-4 text-blue-600 shrink-0 animate-bounce" />
            <span>
              Live update:{" "}
              <strong>
                {liveDelta.scans > 0 &&
                  `+${liveDelta.scans} ${
                    liveDelta.scans === 1 ? "new scan" : "new scans"
                  }`}
                {liveDelta.scans > 0 && liveDelta.clicks > 0 ? " and " : ""}
                {liveDelta.clicks > 0 &&
                  `+${liveDelta.clicks} ${
                    liveDelta.clicks === 1 ? "new click" : "new clicks"
                  }`}
              </strong>{" "}
              just came in.
            </span>
          </div>
          <button
            type="button"
            onClick={handleRefresh}
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 transition-colors cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Refresh Numbers
          </button>
        </div>
      )}

      {deltaSinceLastVisit && (
        <div
          role="status"
          aria-live="polite"
          className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 flex items-center justify-between gap-3 text-xs text-emerald-900"
        >
          <div className="flex items-center gap-2 font-medium">
            <Sparkles className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>
              New since your last visit:{" "}
              <strong>
                {deltaSinceLastVisit.scans > 0 &&
                  `+${deltaSinceLastVisit.scans} ${
                    deltaSinceLastVisit.scans === 1 ? "scan" : "scans"
                  }`}
                {deltaSinceLastVisit.scans > 0 &&
                deltaSinceLastVisit.clicks > 0
                  ? " • "
                  : ""}
                {deltaSinceLastVisit.clicks > 0 &&
                  `+${deltaSinceLastVisit.clicks} ${
                    deltaSinceLastVisit.clicks === 1
                      ? "link click"
                      : "link clicks"
                  }`}
              </strong>
            </span>
          </div>
          <button
            type="button"
            onClick={() => setDeltaSinceLastVisit(null)}
            aria-label="Dismiss new analytics notice"
            className="text-emerald-700 hover:text-emerald-950 p-1 rounded-lg cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
