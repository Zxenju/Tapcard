"use client";

import React, { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import type QRCodeStylingType from "qr-code-styling";
import {
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  ExternalLink,
  HelpCircle,
  Nfc,
  QrCode,
} from "lucide-react";

const subscribeNoop = () => () => {};

interface QrNfcCardProps {
  slug: string;
  savedSlug: string | null;
  themeColor: string;
  hasUnsavedSlugChanges: boolean;
}

export function QrNfcCard({
  slug,
  savedSlug,
  themeColor,
  hasUnsavedSlugChanges,
}: QrNfcCardProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const qrRef = useRef<QRCodeStylingType | null>(null);
  const [copiedNfc, setCopiedNfc] = useState(false);
  const [showNfcGuide, setShowNfcGuide] = useState(true);

  const origin = useSyncExternalStore(
    subscribeNoop,
    () => window.location.origin,
    () => ""
  );

  const activeSlug = savedSlug || slug;
  const qrUrl = origin && activeSlug ? `${origin}/${activeSlug}?src=qr` : "";
  const nfcUrl = origin && activeSlug ? `${origin}/${activeSlug}?src=nfc` : "";

  useEffect(() => {
    if (!qrUrl || !containerRef.current) return;

    let cancelled = false;

    const renderQr = async () => {
      const { default: QRCodeStyling } = await import("qr-code-styling");
      if (cancelled || !containerRef.current) return;

      const dotColor = themeColor || "#111827";

      if (!qrRef.current) {
        const instance = new QRCodeStyling({
          width: 210,
          height: 210,
          type: "svg",
          data: qrUrl,
          margin: 8,
          qrOptions: {
            errorCorrectionLevel: "M",
          },
          dotsOptions: {
            color: dotColor,
            type: "rounded",
          },
          cornersSquareOptions: {
            color: dotColor,
            type: "extra-rounded",
          },
          cornersDotOptions: {
            color: dotColor,
            type: "dot",
          },
          backgroundOptions: {
            color: "#ffffff",
          },
        });
        qrRef.current = instance;
        containerRef.current.innerHTML = "";
        instance.append(containerRef.current);
      } else {
        qrRef.current.update({
          data: qrUrl,
          dotsOptions: { color: dotColor, type: "rounded" },
          cornersSquareOptions: { color: dotColor, type: "extra-rounded" },
          cornersDotOptions: { color: dotColor, type: "dot" },
        });
      }
    };

    void renderQr();

    return () => {
      cancelled = true;
    };
  }, [qrUrl, themeColor]);

  const handleDownloadPng = async () => {
    if (!qrRef.current || !savedSlug) return;
    await qrRef.current.download({
      name: `tapcard-${savedSlug}`,
      extension: "png",
    });
  };

  const handleCopyNfc = async () => {
    if (!nfcUrl || !savedSlug) return;
    try {
      await navigator.clipboard.writeText(nfcUrl);
      setCopiedNfc(true);
      setTimeout(() => setCopiedNfc(false), 2200);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-slate-100 text-slate-800 flex items-center justify-center">
            <QrCode className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              QR &amp; NFC Export
            </h2>
            <p className="text-xs text-slate-500">
              Trackable entry points for print &amp; NFC tags
            </p>
          </div>
        </div>
      </div>

      {!savedSlug ? (
        <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-5 text-center text-xs text-slate-500">
          Claim a slug and click <strong>Save Profile</strong> to activate your
          QR code and NFC link.
        </div>
      ) : (
        <>
          {hasUnsavedSlugChanges && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
              Export currently points to your saved slug{" "}
              <code className="font-mono font-semibold">/{savedSlug}</code>.
              Save changes to update.
            </div>
          )}

          <div className="flex flex-col items-center justify-center rounded-xl border border-slate-100 bg-slate-50/70 p-4">
            <div
              ref={containerRef}
              className="rounded-xl bg-white p-2 shadow-xs border border-slate-200/70 min-h-[226px] min-w-[226px] flex items-center justify-center"
            />
            <p className="mt-2.5 text-[11px] font-mono text-slate-500 break-all text-center">
              {qrUrl}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={handleDownloadPng}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Download PNG
            </button>

            <button
              type="button"
              onClick={handleCopyNfc}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              {copiedNfc ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  Copied NFC Link
                </>
              ) : (
                <>
                  <Nfc className="w-3.5 h-3.5" />
                  Copy NFC Link
                </>
              )}
            </button>
          </div>

          <div className="rounded-xl bg-slate-50 border border-slate-200/70 px-3 py-2 flex items-center justify-between gap-2">
            <span className="text-[11px] font-mono text-slate-500 truncate">
              {nfcUrl}
            </span>
            <button
              type="button"
              onClick={handleCopyNfc}
              aria-label="Copy NFC URL"
              className="text-slate-500 hover:text-slate-900 shrink-0 cursor-pointer"
            >
              {copiedNfc ? (
                <Check className="w-3.5 h-3.5 text-emerald-600" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
            </button>
          </div>

          {/* Beginner NFC Setup Tutorial */}
          <div className="rounded-xl border-2 border-emerald-200 bg-emerald-50/60 overflow-hidden shadow-xs">
            <button
              type="button"
              onClick={() => setShowNfcGuide((prev) => !prev)}
              aria-expanded={showNfcGuide}
              className="w-full px-3.5 py-3 flex items-center justify-between gap-2 text-xs font-bold text-emerald-950 hover:bg-emerald-100/60 transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-lg bg-emerald-600 text-white flex items-center justify-center shrink-0">
                  <HelpCircle className="w-3.5 h-3.5" />
                </span>
                <span>
                  New to NFC? Setup Tutorial
                  <span className="ml-2 inline-flex items-center rounded-full bg-emerald-200/80 px-2 py-0.5 text-[10px] font-semibold text-emerald-900">
                    Guide
                  </span>
                </span>
              </span>
              {showNfcGuide ? (
                <ChevronUp className="w-4 h-4 text-emerald-700 shrink-0" />
              ) : (
                <ChevronDown className="w-4 h-4 text-emerald-700 shrink-0" />
              )}
            </button>

            {showNfcGuide && (
              <div className="border-t border-emerald-200 bg-white px-3.5 py-3.5 space-y-2.5 text-xs text-slate-600">
                <ol className="space-y-2 list-decimal list-inside">
                  <li>
                    <span className="font-semibold text-slate-900">
                      Get any blank NFC card or sticker
                    </span>{" "}
                    (NTAG213 / 215 / 216) and install the free{" "}
                    <strong className="text-slate-900">NFC Tools</strong> app on
                    iOS or Android.
                  </li>
                  <li>
                    Tap <strong className="text-slate-900">Copy NFC Link</strong>{" "}
                    above to copy your <code className="font-mono">?src=nfc</code>{" "}
                    URL.
                  </li>
                  <li>
                    In NFC Tools, go to{" "}
                    <strong className="text-slate-900">
                      Write → Add a record → URL / URI
                    </strong>
                    , paste your link, then tap{" "}
                    <strong className="text-slate-900">Write</strong>.
                  </li>
                  <li>
                    Hold the tag against the{" "}
                    <strong className="text-slate-900">
                      top edge of an iPhone
                    </strong>{" "}
                    or{" "}
                    <strong className="text-slate-900">
                      upper-back of an Android
                    </strong>{" "}
                    until it confirms.
                  </li>
                </ol>
                <p className="rounded-lg bg-emerald-50 border border-emerald-200/80 px-2.5 py-2 text-[11px] text-emerald-900">
                  Visitors don&apos;t need any app — they just tap their phone
                  (screen awake) on your card to open your TapCard.
                </p>
                <Link
                  href="/nfc-guide"
                  target="_blank"
                  className="inline-flex items-center justify-center gap-1.5 w-full rounded-xl bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-700 transition-colors"
                >
                  Open Full NFC Tutorial &amp; Troubleshooting
                  <ExternalLink className="w-3.5 h-3.5" />
                </Link>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
