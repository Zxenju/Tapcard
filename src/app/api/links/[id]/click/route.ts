import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getSupabaseEnv } from "@/lib/supabase/env";
import {
  checkRateLimit,
  getClientIp,
  isAutomatedRequest,
} from "@/lib/rate-limit";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  if (!UUID_REGEX.test(id)) {
    return NextResponse.json({ error: "Invalid link id" }, { status: 400 });
  }

  if (isAutomatedRequest(request.headers)) {
    return NextResponse.json({ ok: true, skipped: true });
  }

  const ip = getClientIp(request.headers);
  const allowedPerLink = checkRateLimit(`click:${ip}:${id}`, 3, 30_000);
  const allowedPerIp = checkRateLimit(`click-ip:${ip}`, 30, 60_000);

  if (!allowedPerLink || !allowedPerIp) {
    return NextResponse.json(
      { ok: false, rateLimited: true },
      { status: 429 }
    );
  }

  const { isConfigured } = getSupabaseEnv();
  if (!isConfigured) {
    return NextResponse.json({ ok: false }, { status: 503 });
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("increment_link_click", {
    target_link_id: id,
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
