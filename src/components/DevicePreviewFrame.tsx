"use client";

import React from "react";
import { Lock } from "lucide-react";
import { DevicePreviewMode } from "./CardView";

interface DevicePreviewFrameProps {
  deviceMode: DevicePreviewMode;
  slug?: string;
  bgColor: string;
  toast: string | null;
  children: React.ReactNode;
}

export function DevicePreviewFrame({
  deviceMode,
  slug,
  bgColor,
  toast,
  children,
}: DevicePreviewFrameProps) {
  if (deviceMode === "desktop") {
    return (
      <div className="relative w-full rounded-2xl border border-slate-300 bg-white shadow-xl overflow-hidden">
        {/* Desktop browser chrome */}
        <div className="h-9 border-b border-slate-200 bg-slate-100 px-3 flex items-center gap-3">
          <div className="flex items-center gap-1.5 shrink-0">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-400" />
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
          </div>
          <div className="flex-1 min-w-0 rounded-md bg-white border border-slate-200 px-2.5 py-1 flex items-center gap-1.5 text-[11px] font-mono text-slate-500">
            <Lock className="w-3 h-3 text-emerald-600 shrink-0" />
            <span className="truncate">
              tapcard.app/{slug || "your-slug"}
            </span>
          </div>
        </div>

        {/* Desktop backdrop + centered card */}
        <div
          className="h-[460px] w-full overflow-y-auto p-5 flex justify-center items-start"
          style={{ backgroundColor: bgColor || "#ffffff" }}
        >
          <div className="w-full max-w-[350px] rounded-2xl shadow-xl overflow-hidden border border-black/10">
            {children}
          </div>
        </div>

        {toast && (
          <div
            role="status"
            aria-live="polite"
            className="absolute bottom-4 left-1/2 -translate-x-1/2 w-[90%] max-w-xs rounded-xl bg-slate-900/95 text-white text-xs px-3 py-2 shadow-lg text-center"
          >
            {toast}
          </div>
        )}
      </div>
    );
  }

  if (deviceMode === "foldable") {
    return (
      <div className="relative w-full max-w-[440px] rounded-[1.8rem] bg-slate-900 p-2.5 shadow-xl">
        <div className="relative h-[470px] w-full overflow-y-auto rounded-[1.3rem] bg-white">
          {/* Subtle foldable hinge crease */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-5 z-10 bg-gradient-to-r from-transparent via-black/[0.06] to-transparent"
          />
          {children}
        </div>
        {toast && (
          <div
            role="status"
            aria-live="polite"
            className="absolute bottom-5 left-6 right-6 rounded-xl bg-slate-900/95 text-white text-xs px-3 py-2 shadow-lg text-center z-20"
          >
            {toast}
          </div>
        )}
      </div>
    );
  }

  if (deviceMode === "tablet") {
    return (
      <div className="relative w-full max-w-[460px] rounded-[1.6rem] bg-slate-900 p-3.5 shadow-xl">
        <div className="mx-auto mb-2 h-1.5 w-1.5 rounded-full bg-slate-700" />
        <div className="h-[500px] w-full overflow-y-auto rounded-[1.1rem] bg-white">
          {children}
        </div>
        {toast && (
          <div
            role="status"
            aria-live="polite"
            className="absolute bottom-6 left-6 right-6 rounded-xl bg-slate-900/95 text-white text-xs px-3 py-2 shadow-lg text-center"
          >
            {toast}
          </div>
        )}
      </div>
    );
  }

  // Default: Phone
  return (
    <div className="relative w-full max-w-[320px] rounded-[2.6rem] bg-slate-900 p-3 shadow-xl">
      <div className="mx-auto mb-2.5 h-5 w-24 rounded-full bg-slate-800 flex items-center justify-center">
        <div className="h-1.5 w-10 rounded-full bg-slate-700" />
      </div>
      <div className="h-[520px] w-full overflow-y-auto rounded-[1.9rem] bg-white">
        {children}
      </div>
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="absolute bottom-6 left-6 right-6 rounded-xl bg-slate-900/95 text-white text-xs px-3 py-2 shadow-lg text-center"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
