"use client";

import React from "react";
import {
  ArrowUpRight,
  Building2,
  Clover,
  Flame,
  Flower2,
  Ghost,
  Heart,
  Leaf,
  Mail,
  Phone,
  Snowflake,
  Sparkles,
  Star,
  Sun,
  UserPlus,
} from "lucide-react";
import { getContrastTextColor, isColorLight, normalizeUrl } from "@/lib/utils";
import { matchMonthlyTheme, MonthlyTheme } from "@/lib/themes";

export interface CardLinkPreview {
  id: string;
  title: string;
  url: string;
}

export type DevicePreviewMode = "phone" | "foldable" | "tablet" | "desktop";

interface CardViewProps {
  businessName: string;
  bio?: string | null;
  avatarUrl?: string | null;
  phone?: string | null;
  email?: string | null;
  themeColor: string;
  bgColor: string;
  slug?: string;
  links: CardLinkPreview[];
  mode: "demo" | "preview" | "public";
  deviceMode?: DevicePreviewMode;
  onDemoAction?: (message: string) => void;
}

function SeasonalBannerDecor({
  theme,
  textColor,
}: {
  theme: MonthlyTheme;
  textColor: string;
}) {
  const Icon = (() => {
    switch (theme.accentKind) {
      case "christmas":
        return Snowflake;
      case "hearts":
        return Heart;
      case "clover":
        return Clover;
      case "blossom":
        return Flower2;
      case "sun":
      case "sunset":
        return Sun;
      case "leaves":
        return Leaf;
      case "spooky":
        return Ghost;
      case "harvest":
        return Flame;
      case "stars":
        return Star;
      default:
        return Sparkles;
    }
  })();

  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 pointer-events-none overflow-hidden"
      style={{ color: textColor }}
    >
      <Icon className="w-12 h-12 absolute -top-2 left-3 opacity-15 rotate-[-14deg]" />
      <Icon className="w-6 h-6 absolute top-4 left-24 opacity-20 rotate-12" />
      <Icon className="w-9 h-9 absolute bottom-1 right-16 opacity-15 rotate-12" />
      <Icon className="w-14 h-14 absolute -top-3 -right-2 opacity-15 rotate-[-18deg]" />
      <span
        className="absolute top-2.5 right-3 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold backdrop-blur-xs"
        style={{
          backgroundColor: "rgba(255,255,255,0.18)",
          color: textColor,
        }}
      >
        <Icon className="w-3 h-3" />
        {theme.badge}
      </span>
    </div>
  );
}

export function CardView({
  businessName,
  bio,
  avatarUrl,
  phone,
  email,
  themeColor,
  bgColor,
  slug,
  links,
  mode,
  deviceMode = "phone",
  onDemoAction,
}: CardViewProps) {
  const safeTheme = themeColor || "#111827";
  const safeBg = bgColor || "#ffffff";
  const lightBg = isColorLight(safeBg);
  const themeTextColor = getContrastTextColor(safeTheme);
  const seasonalTheme = matchMonthlyTheme(safeTheme, safeBg);

  const primaryText = lightBg ? "text-slate-900" : "text-white";
  const secondaryText = lightBg ? "text-slate-600" : "text-slate-300";
  const mutedText = lightBg ? "text-slate-500" : "text-slate-300";
  const focusRing = lightBg
    ? "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
    : "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

  const cardSurfaceStyle: React.CSSProperties = {
    backgroundColor: lightBg
      ? "rgba(15, 23, 42, 0.04)"
      : "rgba(255, 255, 255, 0.08)",
    borderColor: lightBg
      ? "rgba(15, 23, 42, 0.1)"
      : "rgba(255, 255, 255, 0.14)",
  };

  const trackClick = (linkId: string) => {
    if (mode !== "public" || !linkId) return;
    try {
      const endpoint = `/api/links/${encodeURIComponent(linkId)}/click`;
      if (typeof navigator !== "undefined" && navigator.sendBeacon) {
        navigator.sendBeacon(endpoint);
      } else {
        void fetch(endpoint, { method: "POST", keepalive: true });
      }
    } catch {
      // Never block link navigation if tracking fails
    }
  };

  const displayTitle = businessName.trim() || "Your Business Name";
  const initials = displayTitle
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");

  const isWidePreview = deviceMode !== "phone";
  const useTwoColLinks =
    (deviceMode === "foldable" || deviceMode === "tablet") && links.length >= 4;

  return (
    <div
      className="w-full min-h-full flex flex-col justify-between transition-colors duration-200"
      style={{ backgroundColor: safeBg }}
    >
      {/* Top accent banner */}
      <div>
        <div
          className={`${isWidePreview ? "h-28" : "h-24"} w-full relative overflow-hidden`}
          style={{ backgroundColor: safeTheme }}
        >
          <div
            className="absolute inset-0 opacity-20"
            style={{
              backgroundImage:
                "radial-gradient(circle at 20% 20%, rgba(255,255,255,0.6), transparent 60%)",
            }}
          />
          {seasonalTheme && (
            <SeasonalBannerDecor
              theme={seasonalTheme}
              textColor={themeTextColor}
            />
          )}
        </div>

        {/* Profile header */}
        <div className="px-5 pb-6 -mt-12 relative mx-auto max-w-md w-full">
          <div className="flex flex-col items-center text-center">
            <div
              className="w-24 h-24 rounded-2xl shadow-lg flex items-center justify-center overflow-hidden border-4"
              style={{
                borderColor: safeBg,
                backgroundColor: safeTheme,
                color: themeTextColor,
              }}
            >
              {avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={avatarUrl}
                  alt={displayTitle}
                  className="w-full h-full object-cover"
                />
              ) : initials ? (
                <span className="text-2xl font-bold tracking-tight">
                  {initials}
                </span>
              ) : (
                <Building2 className="w-9 h-9" />
              )}
            </div>

            <h1
              className={`mt-3.5 text-xl font-bold tracking-tight ${primaryText}`}
            >
              {displayTitle}
            </h1>

            {slug && (
              <p className={`mt-0.5 text-xs font-mono ${mutedText}`}>
                /{slug}
              </p>
            )}

            {bio && (
              <p
                className={`mt-2.5 text-sm leading-relaxed max-w-sm whitespace-pre-line ${secondaryText}`}
              >
                {bio}
              </p>
            )}
          </div>

          {/* Primary Save Contact CTA */}
          <div className="mt-5">
            {mode === "public" && slug ? (
              <a
                href={`/api/vcard/${encodeURIComponent(slug)}`}
                download={`${slug}.vcf`}
                className={`w-full py-3 px-4 rounded-xl font-semibold text-sm shadow-sm flex items-center justify-center gap-2 transition-transform active:scale-[0.98] ${focusRing}`}
                style={{
                  backgroundColor: safeTheme,
                  color: themeTextColor,
                }}
              >
                <UserPlus className="w-4 h-4" />
                Save Contact
              </a>
            ) : (
              <button
                type="button"
                onClick={() =>
                  onDemoAction?.(
                    "Downloads a .vcf contact card with phone, email, and profile URL."
                  )
                }
                className={`w-full py-3 px-4 rounded-xl font-semibold text-sm shadow-sm flex items-center justify-center gap-2 transition-transform active:scale-[0.98] cursor-pointer ${focusRing}`}
                style={{
                  backgroundColor: safeTheme,
                  color: themeTextColor,
                }}
              >
                <UserPlus className="w-4 h-4" />
                Save Contact
              </button>
            )}
          </div>

          {/* Quick Contact Pills */}
          {(phone || email) && (
            <div className="mt-3 grid grid-cols-2 gap-2.5">
              {phone && (
                <a
                  href={mode === "public" ? `tel:${phone}` : undefined}
                  aria-label={`Call ${phone}`}
                  onClick={(e) => {
                    if (mode !== "public") {
                      e.preventDefault();
                      onDemoAction?.(`Calls ${phone}`);
                    }
                  }}
                  style={cardSurfaceStyle}
                  className={`border rounded-xl py-2.5 px-3 flex items-center justify-center gap-2 text-xs font-medium transition-opacity hover:opacity-80 ${primaryText} ${focusRing} ${
                    !email ? "col-span-2" : ""
                  }`}
                >
                  <Phone
                    className="w-3.5 h-3.5 shrink-0"
                    style={{ color: safeTheme }}
                  />
                  <span className="truncate">{phone}</span>
                </a>
              )}
              {email && (
                <a
                  href={mode === "public" ? `mailto:${email}` : undefined}
                  aria-label={`Email ${email}`}
                  onClick={(e) => {
                    if (mode !== "public") {
                      e.preventDefault();
                      onDemoAction?.(`Emails ${email}`);
                    }
                  }}
                  style={cardSurfaceStyle}
                  className={`border rounded-xl py-2.5 px-3 flex items-center justify-center gap-2 text-xs font-medium transition-opacity hover:opacity-80 ${primaryText} ${focusRing} ${
                    !phone ? "col-span-2" : ""
                  }`}
                >
                  <Mail
                    className="w-3.5 h-3.5 shrink-0"
                    style={{ color: safeTheme }}
                  />
                  <span className="truncate">{email}</span>
                </a>
              )}
            </div>
          )}

          {/* Custom Links */}
          <div
            className={`mt-5 ${
              useTwoColLinks ? "grid grid-cols-2 gap-2.5" : "space-y-2.5"
            }`}
          >
            {links.length === 0 ? (
              <div
                style={cardSurfaceStyle}
                className={`border border-dashed rounded-xl py-6 px-4 text-center text-xs ${mutedText} ${
                  useTwoColLinks ? "col-span-2" : ""
                }`}
              >
                No links added yet.
              </div>
            ) : (
              links.map((link) => {
                const safeHref = normalizeUrl(link.url);
                if (mode === "public") {
                  return (
                    <a
                      key={link.id}
                      href={safeHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => trackClick(link.id)}
                      style={cardSurfaceStyle}
                      className={`group border rounded-xl py-3.5 px-4 flex items-center justify-between gap-3 transition-all hover:scale-[1.01] active:scale-[0.99] ${primaryText} ${focusRing}`}
                    >
                      <span className="text-sm font-medium truncate">
                        {link.title || safeHref}
                      </span>
                      <ArrowUpRight
                        className="w-4 h-4 shrink-0 opacity-60 group-hover:opacity-100 transition-opacity"
                        style={{ color: safeTheme }}
                      />
                    </a>
                  );
                }

                return (
                  <button
                    key={link.id}
                    type="button"
                    onClick={() =>
                      onDemoAction?.(
                        `Opens ${link.title || safeHref} (${safeHref}) and tracks click.`
                      )
                    }
                    style={cardSurfaceStyle}
                    className={`w-full text-left group border rounded-xl py-3.5 px-4 flex items-center justify-between gap-3 transition-all hover:scale-[1.01] cursor-pointer ${primaryText} ${focusRing}`}
                  >
                    <span className="text-sm font-medium truncate">
                      {link.title || "Untitled Link"}
                    </span>
                    <ArrowUpRight
                      className="w-4 h-4 shrink-0 opacity-60 group-hover:opacity-100 transition-opacity"
                      style={{ color: safeTheme }}
                    />
                  </button>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Subtle Powered-by Footer */}
      <div className="px-5 py-4 text-center">
        <span className={`text-[11px] font-medium tracking-wide ${mutedText}`}>
          Powered by <span className={primaryText}>TapCard</span>
        </span>
      </div>
    </div>
  );
}
