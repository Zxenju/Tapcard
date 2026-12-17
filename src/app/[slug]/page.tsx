import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import { getSupabaseEnv } from "@/lib/supabase/env";
import { parseScanSource } from "@/lib/utils";
import { CardView } from "@/components/CardView";
import { LinkItem, Profile } from "@/types/database";

interface PublicCardPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ src?: string | string[] }>;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { url, anonKey, isConfigured } = getSupabaseEnv();
  if (!isConfigured) {
    return { title: "TapCard" };
  }

  const supabase = createSupabaseClient(url, anonKey);
  const { data } = await supabase
    .from("profiles")
    .select("business_name, bio")
    .eq("slug", slug.toLowerCase())
    .maybeSingle();

  if (!data) {
    return { title: "Card Not Found — TapCard" };
  }

  return {
    title: `${data.business_name} — TapCard`,
    description:
      data.bio || `Connect with ${data.business_name} on TapCard.`,
  };
}

async function PublicCardContent({
  params,
  searchParams,
}: PublicCardPageProps) {
  await connection();
  const { isConfigured } = getSupabaseEnv();
  if (!isConfigured) {
    notFound();
  }

  const [{ slug }, resolvedSearchParams] = await Promise.all([
    params,
    searchParams,
  ]);
  const cleanSlug = slug.toLowerCase();

  const supabase = await createClient();
  const { data: profileData } = await supabase
    .from("profiles")
    .select("*")
    .eq("slug", cleanSlug)
    .maybeSingle();

  const profile = profileData as Profile | null;
  if (!profile) {
    notFound();
  }

  const source = parseScanSource(resolvedSearchParams.src);

  const [{ data: linksData }] = await Promise.all([
    supabase
      .from("links")
      .select("*")
      .eq("profile_id", profile.id)
      .order("sort_order", { ascending: true }),
    supabase.from("scans").insert({
      profile_id: profile.id,
      source,
    }),
  ]);

  const links = (linksData as LinkItem[]) ?? [];

  return (
    <div
      className="min-h-screen w-full flex justify-center sm:py-8 sm:px-4"
      style={{ backgroundColor: profile.bg_color || "#ffffff" }}
    >
      <div className="w-full max-w-[440px] min-h-screen sm:min-h-[680px] sm:rounded-3xl sm:shadow-2xl sm:overflow-hidden sm:border sm:border-black/10 flex flex-col">
        <CardView
          businessName={profile.business_name}
          bio={profile.bio}
          avatarUrl={profile.avatar_url}
          phone={profile.phone}
          email={profile.email}
          themeColor={profile.theme_color}
          bgColor={profile.bg_color}
          slug={profile.slug}
          links={links.map((l) => ({
            id: l.id,
            title: l.title,
            url: l.url,
          }))}
          mode="public"
        />
      </div>
    </div>
  );
}

export default function PublicCardPage(props: PublicCardPageProps) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-slate-50 text-sm text-slate-400">
          Loading card...
        </div>
      }
    >
      <PublicCardContent {...props} />
    </Suspense>
  );
}
