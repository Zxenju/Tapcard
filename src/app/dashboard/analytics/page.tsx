import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getSupabaseEnv } from "@/lib/supabase/env";
import { DashboardNav } from "@/components/DashboardNav";
import { AnalyticsActivityBanner } from "@/components/AnalyticsActivityBanner";
import { LinkItem, Profile, Scan } from "@/types/database";
import {
  AlertCircle,
  ArrowUpRight,
  BarChart3,
  Globe,
  MousePointerClick,
  Nfc,
  QrCode,
  ScanLine,
} from "lucide-react";

async function AnalyticsContent() {
  await connection();
  const { isConfigured } = getSupabaseEnv();
  if (!isConfigured) {
    redirect("/dashboard");
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const [
    { data: profileData, error: profileError },
    { data: linksData, error: linksError },
    { data: scansData, error: scansError },
  ] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
    supabase
      .from("links")
      .select("*")
      .eq("profile_id", user.id)
      .order("clicks", { ascending: false }),
    supabase
      .from("scans")
      .select("*")
      .eq("profile_id", user.id)
      .order("created_at", { ascending: false }),
  ]);

  const queryErrors = [
    profileError ? `Profile: ${profileError.message}` : null,
    linksError ? `Links: ${linksError.message}` : null,
    scansError ? `Scans: ${scansError.message}` : null,
  ].filter(Boolean);

  const profile = (profileData as Profile | null) ?? null;
  const links = (linksData as LinkItem[]) ?? [];
  const scans = (scansData as Scan[]) ?? [];

  const totalScans = scans.length;
  const qrScans = scans.filter((s) => s.source === "qr").length;
  const nfcScans = scans.filter((s) => s.source === "nfc").length;
  const directScans = scans.filter((s) => s.source === "direct").length;
  const totalLinkClicks = links.reduce((sum, l) => sum + (l.clicks ?? 0), 0);

  const sourceBreakdown = [
    {
      key: "qr",
      label: "QR Code Scans",
      count: qrScans,
      icon: QrCode,
      barColor: "bg-blue-600",
      badgeBg: "bg-blue-50 text-blue-700",
    },
    {
      key: "nfc",
      label: "NFC Taps",
      count: nfcScans,
      icon: Nfc,
      barColor: "bg-emerald-600",
      badgeBg: "bg-emerald-50 text-emerald-700",
    },
    {
      key: "direct",
      label: "Direct Visits",
      count: directScans,
      icon: Globe,
      barColor: "bg-slate-700",
      badgeBg: "bg-slate-100 text-slate-700",
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <DashboardNav
        userId={user.id}
        savedSlug={profile?.slug ?? null}
        userEmail={user.email ?? null}
      />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 sm:px-6 py-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Analytics
            </h1>
            <p className="text-sm text-slate-500">
              Track QR scans, NFC taps, direct visits, and link engagement.
            </p>
          </div>
          {profile?.slug ? (
            <Link
              href={`/${profile.slug}`}
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 transition-colors self-start sm:self-auto"
            >
              Open Live Card
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          ) : queryErrors.length === 0 ? (
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 transition-colors self-start sm:self-auto"
            >
              Create Your Card First
            </Link>
          ) : null}
        </div>

        {queryErrors.length > 0 && (
          <div
            role="alert"
            className="rounded-2xl border border-red-200 bg-red-50 p-4 text-xs text-red-800 flex items-start gap-3"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
            <div className="space-y-1">
              <p className="font-semibold">
                Could not load some analytics data from Supabase
              </p>
              <p className="text-red-700">{queryErrors.join(" • ")}</p>
            </div>
          </div>
        )}

        <AnalyticsActivityBanner
          userId={user.id}
          currentScans={totalScans}
          currentClicks={totalLinkClicks}
        />

        {/* Summary KPIs */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between text-xs font-medium text-slate-500">
              <span>Total Profile Scans</span>
              <ScanLine className="w-4 h-4 text-slate-400" />
            </div>
            <p className="mt-2 text-3xl font-bold text-slate-900">
              {totalScans}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between text-xs font-medium text-slate-500">
              <span>QR Scans</span>
              <QrCode className="w-4 h-4 text-blue-600" />
            </div>
            <p className="mt-2 text-3xl font-bold text-slate-900">{qrScans}</p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between text-xs font-medium text-slate-500">
              <span>NFC Taps</span>
              <Nfc className="w-4 h-4 text-emerald-600" />
            </div>
            <p className="mt-2 text-3xl font-bold text-slate-900">{nfcScans}</p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between text-xs font-medium text-slate-500">
              <span>Total Link Clicks</span>
              <MousePointerClick className="w-4 h-4 text-violet-600" />
            </div>
            <p className="mt-2 text-3xl font-bold text-slate-900">
              {totalLinkClicks}
            </p>
          </div>
        </div>

        <div className="grid lg:grid-cols-12 gap-6">
          {/* Source Breakdown */}
          <section className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-5">
            <div className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-slate-700" />
              <h2 className="text-sm font-bold text-slate-900">
                Traffic by Source
              </h2>
            </div>

            <div className="space-y-4">
              {sourceBreakdown.map((item) => {
                const Icon = item.icon;
                const pct =
                  totalScans > 0
                    ? Math.round((item.count / totalScans) * 100)
                    : 0;
                return (
                  <div key={item.key} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2 font-medium text-slate-700">
                        <span
                          className={`w-6 h-6 rounded-lg flex items-center justify-center ${item.badgeBg}`}
                        >
                          <Icon className="w-3.5 h-3.5" />
                        </span>
                        {item.label}
                      </div>
                      <span className="font-mono font-semibold text-slate-900">
                        {item.count}{" "}
                        <span className="text-slate-400 font-normal">
                          ({pct}%)
                        </span>
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${item.barColor}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Clicks per link */}
          <section className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MousePointerClick className="w-4 h-4 text-slate-700" />
                <h2 className="text-sm font-bold text-slate-900">
                  Link Performance
                </h2>
              </div>
              <span className="text-xs text-slate-500">
                {links.length} {links.length === 1 ? "link" : "links"}
              </span>
            </div>

            {links.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 p-8 text-center text-xs text-slate-500">
                No links found. Add links in the{" "}
                <Link
                  href="/dashboard"
                  className="font-semibold text-slate-900 underline"
                >
                  Card Editor
                </Link>{" "}
                to start tracking clicks.
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {links.map((link) => (
                  <div
                    key={link.id}
                    className="py-3.5 flex items-center justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 truncate">
                        {link.title}
                      </p>
                      <p className="text-xs font-mono text-slate-400 truncate">
                        {link.url}
                      </p>
                    </div>
                    <div className="shrink-0 rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-800">
                      {link.clicks}{" "}
                      <span className="font-normal text-slate-500">
                        {link.clicks === 1 ? "click" : "clicks"}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Recent Scans */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
          <h2 className="text-sm font-bold text-slate-900">
            Recent Profile Scans
          </h2>
          {scans.length === 0 ? (
            <p className="text-xs text-slate-500">
              No visits recorded yet. Share your QR code, NFC link, or profile
              URL to see scan activity here.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="pb-2.5 font-semibold">Source</th>
                    <th className="pb-2.5 font-semibold">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {scans.slice(0, 15).map((scan) => (
                    <tr key={scan.id}>
                      <td className="py-2.5">
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase ${
                            scan.source === "qr"
                              ? "bg-blue-50 text-blue-700"
                              : scan.source === "nfc"
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-slate-100 text-slate-700"
                          }`}
                        >
                          {scan.source}
                        </span>
                      </td>
                      <td className="py-2.5 font-mono text-slate-500">
                        {new Date(scan.created_at).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default function AnalyticsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-slate-50 text-sm text-slate-500">
          Loading analytics...
        </div>
      }
    >
      <AnalyticsContent />
    </Suspense>
  );
}
