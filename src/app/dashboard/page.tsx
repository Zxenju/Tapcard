import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getSupabaseEnv } from "@/lib/supabase/env";
import { DashboardEditor } from "@/components/DashboardEditor";
import { LinkItem, Profile } from "@/types/database";

async function DashboardContent() {
  await connection();
  const { isConfigured } = getSupabaseEnv();
  if (!isConfigured) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 p-6">
        <div className="max-w-md rounded-2xl border border-amber-200 bg-white p-6 text-center space-y-3 shadow-xs">
          <h1 className="text-lg font-bold text-slate-900">
            Configure Supabase Keys
          </h1>
          <p className="text-sm text-slate-600">
            Add <code className="font-mono">NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
            <code className="font-mono">NEXT_PUBLIC_SUPABASE_ANON_KEY</code> to{" "}
            <code className="font-mono">.env.local</code> to use the dashboard.
          </p>
          <Link
            href="/"
            className="inline-block rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white"
          >
            Back Home
          </Link>
        </div>
      </div>
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profileData } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  const { data: linksData } = await supabase
    .from("links")
    .select("*")
    .eq("profile_id", user.id)
    .order("sort_order", { ascending: true });

  return (
    <DashboardEditor
      userId={user.id}
      userEmail={user.email ?? null}
      initialProfile={(profileData as Profile | null) ?? null}
      initialLinks={(linksData as LinkItem[]) ?? []}
    />
  );
}

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-slate-50 text-sm text-slate-500">
          Loading dashboard...
        </div>
      }
    >
      <DashboardContent />
    </Suspense>
  );
}
