import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { hashInviteToken } from "@/lib/crypto";
import { acceptInvitationSchema } from "@/lib/validation";
import { isSupabaseConfigured } from "@/lib/utils";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { recordMetric } from "@/lib/metrics";

/**
 * Safe public invite preview: returns ONLY capsule title, year, jar_theme,
 * description, and dates. Never exposes member names or contribution details.
 */
export async function GET(
  _request: Request,
  context: { params: Promise<{ token: string }> }
) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Supabase is not configured" }, { status: 503 });
  }

  const { token } = await context.params;
  const tokenHash = hashInviteToken(token);

  const admin = createAdminClient();
  const { data: inv } = await admin
    .from("capsule_invitations")
    .select(
      "id, revoked_at, expires_at, max_uses, uses_count, capsule:capsules(id, title, description, year, jar_theme, closes_at, reveals_at, timezone)"
    )
    .eq("token_hash", tokenHash)
    .maybeSingle();

  if (!inv || !inv.capsule) {
    return NextResponse.json({ error: "Invitation link not found" }, { status: 404 });
  }
  if (inv.revoked_at) {
    return NextResponse.json({ error: "This invitation link has been revoked" }, { status: 410 });
  }
  if (inv.expires_at && new Date(inv.expires_at).getTime() <= Date.now()) {
    return NextResponse.json({ error: "This invitation link has expired" }, { status: 410 });
  }
  if (inv.max_uses && inv.uses_count >= inv.max_uses) {
    return NextResponse.json({ error: "This invitation link is full" }, { status: 410 });
  }

  const cap = Array.isArray(inv.capsule) ? inv.capsule[0] : inv.capsule;
  return NextResponse.json({ capsule: cap });
}

export async function POST(
  request: Request,
  context: { params: Promise<{ token: string }> }
) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Supabase is not configured" }, { status: 503 });
  }

  const { token } = await context.params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Please sign in to join this capsule" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = acceptInvitationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid details" },
      { status: 400 }
    );
  }

  const rl = checkRateLimit(`invite-accept:${getClientIp(request)}`, 15, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many join attempts. Please wait a minute." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } }
    );
  }

  const { data: capsuleId, error } = await supabase.rpc("accept_capsule_invitation", {
    p_token: token,
    p_display_name: parsed.data.display_name,
    p_hide_identity: parsed.data.hide_identity,
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  void recordMetric("invite_accepted");
  return NextResponse.json({ capsule_id: capsuleId });
}
