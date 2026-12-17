import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Contact,
  Nfc,
  QrCode,
  Sparkles,
} from "lucide-react";
import { LandingDemo } from "@/components/LandingDemo";

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-slate-50 via-white to-slate-50">
      {/* Navigation */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/85 backdrop-blur-md">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-slate-900 text-white flex items-center justify-center shadow-sm">
              <Nfc className="w-5 h-5" />
            </div>
            <span className="text-lg font-bold tracking-tight text-slate-900">
              TapCard
            </span>
          </Link>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/nfc-guide"
              className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs sm:text-sm font-semibold text-emerald-800 hover:bg-emerald-100 transition-colors"
            >
              <Nfc className="w-3.5 h-3.5 text-emerald-600" />
              <span>NFC Guide</span>
            </Link>
            <Link
              href="/login"
              className="text-sm font-medium text-slate-600 hover:text-slate-900 px-2.5 py-2 transition-colors"
            >
              Sign in
            </Link>
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-slate-800 transition-colors"
            >
              Get Started
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1">
        <section className="mx-auto max-w-6xl px-4 sm:px-6 pt-12 pb-20 lg:pt-16 lg:pb-24">
          <div className="grid lg:grid-cols-12 gap-12 lg:gap-8 items-center">
            <div className="lg:col-span-6 space-y-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-700 shadow-xs">
                <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                Digital Business Card + Link Hub + QR/NFC Tracking
              </div>

              <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-slate-900 leading-[1.12]">
                One tap or scan to share your entire business.
              </h1>

              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
                Build a sleek mobile business card with your links, contact
                vCard download, custom brand colors, and trackable QR &amp; NFC
                exports — ready in under two minutes.
              </p>

              <div className="flex flex-col sm:flex-row gap-3">
                <Link
                  href="/login"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-6 py-3.5 text-sm font-semibold text-white shadow-md hover:bg-slate-800 transition-all"
                >
                  Create Your TapCard
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <a
                  href="#features"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-6 py-3.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
                >
                  See how it works
                </a>
              </div>

              <ul className="pt-2 grid sm:grid-cols-2 gap-2.5 text-sm text-slate-600">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  Custom QR code PNG export
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  One-tap .vcf Save Contact
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  NFC tap URL with source tracking
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  Real-time scan &amp; link analytics
                </li>
              </ul>
            </div>

            <div className="lg:col-span-6 flex justify-center">
              <LandingDemo />
            </div>
          </div>
        </section>

        {/* Features Grid */}
        <section
          id="features"
          className="border-t border-slate-200 bg-white py-16 sm:py-20"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="max-w-2xl">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                Everything you need to connect in person and online
              </h2>
              <p className="mt-3 text-slate-600 text-sm sm:text-base">
                Replace paper business cards that get lost with a fast,
                customizable profile built for phones first.
              </p>
            </div>

            <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="rounded-2xl border border-slate-200 p-6 bg-slate-50/50">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mb-4">
                  <QrCode className="w-5 h-5" />
                </div>
                <h3 className="font-semibold text-slate-900">Styled QR Codes</h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  Generate a high-resolution QR code matched to your theme color
                  and download it as PNG for print, flyers, or lock screens.
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 p-6 bg-slate-50/50 flex flex-col justify-between gap-3">
                <div>
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-4">
                    <Nfc className="w-5 h-5" />
                  </div>
                  <h3 className="font-semibold text-slate-900">NFC Ready</h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                    Copy your dedicated{" "}
                    <code className="text-xs font-mono">?src=nfc</code> URL in
                    one click to write onto any NFC tag or smart card.
                  </p>
                </div>
                <Link
                  href="/nfc-guide"
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700 transition-colors"
                >
                  Read NFC Setup Tutorial
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              <div className="rounded-2xl border border-slate-200 p-6 bg-slate-50/50">
                <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center mb-4">
                  <Contact className="w-5 h-5" />
                </div>
                <h3 className="font-semibold text-slate-900">Instant vCard</h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  Visitors tap Save Contact to download a ready-to-import{" "}
                  <code className="text-xs font-mono">.vcf</code> directly into
                  iOS or Android Contacts.
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 p-6 bg-slate-50/50">
                <div className="w-10 h-10 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center mb-4">
                  <BarChart3 className="w-5 h-5" />
                </div>
                <h3 className="font-semibold text-slate-900">Source Analytics</h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  Compare QR scans, NFC taps, and direct visits alongside click
                  counts for every link on your card.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-slate-50 py-8">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <span>TapCard — Digital Business Cards &amp; QR/NFC Profiles</span>
          <Link href="/login" className="font-medium text-slate-700 hover:text-slate-900">
            Sign in to Dashboard →
          </Link>
        </div>
      </footer>
    </div>
  );
}
