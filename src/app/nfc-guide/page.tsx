import type { Metadata } from "next";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Nfc,
  Smartphone,
  Sparkles,
  Wifi,
} from "lucide-react";

export const metadata: Metadata = {
  title: "How to Use NFC with TapCard — Beginner Guide",
  description:
    "Step-by-step tutorial on programming an NFC card or sticker with your TapCard link and sharing it with iPhone and Android users.",
};

const WRITE_STEPS = [
  {
    step: "1",
    title: "Copy your TapCard NFC link",
    detail:
      "In your TapCard Dashboard, scroll to QR & NFC Export and click Copy NFC Link. It ends with ?src=nfc so your Analytics tab tracks every physical tap separately from QR scans.",
  },
  {
    step: "2",
    title: "Open a free NFC writer app",
    detail:
      "Download NFC Tools (free on the Apple App Store and Google Play Store). No account or paid upgrade is required just to write a URL.",
  },
  {
    step: "3",
    title: "Add your URL record",
    detail:
      "In NFC Tools, tap Write → Add a record → URL / URI. Paste your full TapCard link (including https:// and ?src=nfc) and tap OK.",
  },
  {
    step: "4",
    title: "Tap your phone to the blank NFC tag",
    detail:
      "Press Write, then hold your blank NFC card, sticker, or keychain against your phone's NFC antenna for 1–2 seconds until you see Write complete!",
  },
];

const TIPS = [
  {
    title: "Which NFC tags work?",
    body: "Look for NTAG213, NTAG215, or NTAG216 cards, stickers, or keychains. NTAG213 has plenty of space for a short TapCard URL and works with all modern iPhones and Android phones.",
  },
  {
    title: "Avoid sticking tags directly on metal",
    body: "Metal blocks NFC radio signals. If you want to stick a tag onto a metal phone case, laptop, or desk sign, buy an 'Anti-Metal' (ferrite-backed) NFC sticker.",
  },
  {
    title: "Don't lock the tag right away",
    body: "NFC Tools has a 'Lock tag' option—skip that while testing! Locking is permanent, whereas leaving it unlocked lets you rewrite it anytime (even if you change your TapCard slug later).",
  },
  {
    title: "Use your QR code as a backup",
    body: "Older phones without background NFC—or people across a table—can scan your downloaded TapCard QR PNG anytime.",
  },
];

export default function NfcGuidePage() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur-md">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-slate-900 text-white flex items-center justify-center">
              <Nfc className="w-5 h-5" />
            </div>
            <span className="text-lg font-bold tracking-tight text-slate-900">
              TapCard
            </span>
          </Link>

          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-slate-600 hover:text-slate-900"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Home
            </Link>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-slate-800 transition-colors"
            >
              Open Dashboard
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 sm:px-6 py-10 space-y-10">
        {/* Hero */}
        <section className="space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1 text-xs font-semibold text-emerald-700">
            <Sparkles className="w-3.5 h-3.5" />
            Beginner-Friendly NFC Guide
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
            How to set up &amp; share your TapCard with NFC
          </h1>
          <p className="text-sm sm:text-base text-slate-600 max-w-2xl leading-relaxed">
            NFC (Near Field Communication) lets someone open your TapCard
            simply by tapping their phone against your card, sticker, or phone
            back—<strong>they do not need any app installed.</strong>
          </p>
        </section>

        {/* How to Write */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs space-y-6">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Part 1: Put your TapCard link on an NFC tag (once)
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-slate-500">
              Takes about 30 seconds using any blank NTAG213/215/216 tag.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            {WRITE_STEPS.map((item) => (
              <div
                key={item.step}
                className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 space-y-2"
              >
                <div className="flex items-center gap-2.5">
                  <span className="w-6 h-6 rounded-full bg-slate-900 text-white text-xs font-bold flex items-center justify-center shrink-0">
                    {item.step}
                  </span>
                  <h3 className="text-sm font-bold text-slate-900">
                    {item.title}
                  </h3>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {item.detail}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Where to Tap: iPhone vs Android */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs space-y-6">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Part 2: Where to tap on iPhone vs. Android
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-slate-500">
              Most missed taps happen because the phone&apos;s NFC antenna is in
              a different spot depending on the device.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 gap-5">
            <div className="rounded-xl border border-slate-200 p-5 space-y-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                  <Smartphone className="w-4 h-4" />
                </div>
                <h3 className="text-sm font-bold text-slate-900">
                  iPhone (XR / XS / 11 and newer)
                </h3>
              </div>
              <ul className="space-y-2 text-xs text-slate-600">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>
                    <strong className="text-slate-900">Tap spot:</strong> Very{" "}
                    <strong>top edge</strong> of the iPhone (right above the
                    rear camera bump).
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>
                    Screen must be <strong>awake</strong> (Lock Screen or Home
                    Screen—no need to unlock first).
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>
                    Hold steady for ~1 second, then tap the Safari banner that
                    pops down.
                  </span>
                </li>
              </ul>
            </div>

            <div className="rounded-xl border border-slate-200 p-5 space-y-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <Wifi className="w-4 h-4" />
                </div>
                <h3 className="text-sm font-bold text-slate-900">
                  Android (Most modern phones)
                </h3>
              </div>
              <ul className="space-y-2 text-xs text-slate-600">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>
                    <strong className="text-slate-900">Tap spot:</strong>{" "}
                    <strong>Upper-center back</strong> of the phone (slightly
                    below the camera bar).
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>
                    Phone should be <strong>unlocked</strong> with{" "}
                    <strong>NFC turned on</strong> in Quick Settings /
                    Connections.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>
                    Tap opens the browser link automatically or via a quick
                    prompt.
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* Troubleshooting & Pro Tips */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs space-y-5">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-600" />
            <h2 className="text-lg font-bold text-slate-900">
              Tips &amp; Troubleshooting
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            {TIPS.map((tip) => (
              <div
                key={tip.title}
                className="rounded-xl border border-slate-100 bg-slate-50 p-4 space-y-1.5"
              >
                <h3 className="text-xs font-bold text-slate-900">
                  {tip.title}
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {tip.body}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Footer CTA */}
        <section className="rounded-2xl bg-slate-900 text-white p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-base sm:text-lg font-bold">
              Ready to program your NFC card?
            </h2>
            <p className="text-xs sm:text-sm text-slate-300">
              Copy your <code className="font-mono">?src=nfc</code> URL from the
              dashboard and test your first tap.
            </p>
          </div>
          <Link
            href="/dashboard"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-2.5 text-xs sm:text-sm font-semibold text-slate-900 hover:bg-slate-100 transition-colors shrink-0"
          >
            Go to Dashboard
            <ArrowRight className="w-4 h-4" />
          </Link>
        </section>
      </main>
    </div>
  );
}
