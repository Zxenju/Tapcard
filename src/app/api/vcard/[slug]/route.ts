import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getSupabaseEnv } from "@/lib/supabase/env";
import { Profile } from "@/types/database";

function escapeVCardText(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/\r?\n/g, "\\n")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,");
}

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const { isConfigured } = getSupabaseEnv();

  if (!isConfigured) {
    return NextResponse.json(
      { error: "Supabase is not configured" },
      { status: 503 }
    );
  }

  const supabase = await createClient();
  const { data } = await supabase
    .from("profiles")
    .select("*")
    .eq("slug", slug.toLowerCase())
    .maybeSingle();

  const profile = data as Profile | null;
  if (!profile) {
    return NextResponse.json({ error: "Profile not found" }, { status: 404 });
  }

  const profileUrl = `${request.nextUrl.origin}/${profile.slug}`;
  const lines = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `FN:${escapeVCardText(profile.business_name)}`,
    `ORG:${escapeVCardText(profile.business_name)}`,
  ];

  if (profile.phone) {
    lines.push(`TEL;TYPE=CELL:${profile.phone.trim()}`);
  }
  if (profile.email) {
    lines.push(`EMAIL;TYPE=INTERNET:${profile.email.trim()}`);
  }
  lines.push(`URL:${profileUrl}`);
  if (profile.bio) {
    lines.push(`NOTE:${escapeVCardText(profile.bio)}`);
  }
  lines.push("END:VCARD");

  const vcardBody = `${lines.join("\r\n")}\r\n`;

  return new NextResponse(vcardBody, {
    status: 200,
    headers: {
      "Content-Type": "text/vcard; charset=utf-8",
      "Content-Disposition": `attachment; filename="${profile.slug}.vcf"`,
      "Cache-Control": "no-store",
    },
  });
}
