import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createCapsuleSchema } from "@/lib/validation";
import { generateInviteToken } from "@/lib/crypto";
import { deriveLifecycleStatus } from "@/lib/lifecycle";
import { isSupabaseConfigured, slugify } from "@/lib/utils";
import { checkRateLimit } from "@/lib/rate-limit";
import { recordMetric } from "@/lib/metrics";
import crypto from "crypto";

export async function GET() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Supabase is not configured yet." }, { status: 503 });
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  const { data: memberships, error } = await supabase
    .from("capsule_members")
    .select("role, capsule:capsules(*)")
    .eq("user_id", user.id)
    .order("joined_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: "Could not load capsules" }, { status: 500 });
  }

  const now = new Date();
  const capsules = (memberships ?? [])
    .filter((m) => m.capsule)
    .map((m) => {
      const cap = Array.isArray(m.capsule) ? m.capsule[0] : m.capsule;
      return {
        ...cap,
        role: m.role,
        effective_status: deriveLifecycleStatus(cap, now),
      };
    });

  return NextResponse.json({ capsules, server_time: now.toISOString() });
}

export async function POST(request: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Supabase is not configured yet." }, { status: 503 });
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  const rl = checkRateLimit(`create-capsule:${user.id}`, 8, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many capsules created right now. Please wait a minute." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } }
    );
  }

  const rawBody = await request.json().catch(() => null);
  const parsed = createCapsuleSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid capsule settings", issues: parsed.error.issues },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const shortSuffix = crypto.randomBytes(3).toString("hex");
  const slug = `${slugify(d.title) || "capsule"}-${d.year}-${shortSuffix}`;

  const displayName =
    (user.user_metadata?.full_name as string | undefined) ||
    (user.user_metadata?.name as string | undefined) ||
    user.email?.split("@")[0] ||
    "Host";

  // Ensure profile exists
  await supabase.from("profiles").upsert(
    { id: user.id, display_name: displayName.slice(0, 80) },
    { onConflict: "id" }
  );

  const { data: capsule, error: capError } = await supabase
    .from("capsules")
    .insert({
      slug,
      title: d.title,
      description: d.description,
      year: d.year,
      jar_theme: d.jar_theme,
      color_theme: d.color_theme,
      opens_at: new Date(d.opens_at).toISOString(),
      closes_at: new Date(d.closes_at).toISOString(),
      reveals_at: new Date(d.reveals_at).toISOString(),
      timezone: d.timezone,
      allowed_categories: d.allowed_categories,
      membership_mode: d.membership_mode,
      allow_anonymous_participation: d.allow_anonymous_participation,
      lifecycle_status: "accepting",
      created_by: user.id,
    })
    .select("*")
    .single();

  if (capError || !capsule) {
    return NextResponse.json({ error: "Could not create capsule" }, { status: 500 });
  }

  await supabase.from("capsule_members").insert({
    capsule_id: capsule.id,
    user_id: user.id,
    role: "creator",
    display_name: displayName.slice(0, 80),
  });

  const invite = generateInviteToken();
  await supabase.from("capsule_invitations").insert({
    capsule_id: capsule.id,
    token_hash: invite.hash,
    token_hint: invite.hint,
    label: "Barkada Invite",
    created_by: user.id,
  });

  const origin = process.env.NEXT_PUBLIC_APP_URL || new URL(request.url).origin;
  void recordMetric("capsule_created");

  return NextResponse.json(
    {
      capsule: {
        ...capsule,
        effective_status: deriveLifecycleStatus(capsule, new Date()),
      },
      invite_url: `${origin}/invite/${invite.raw}`,
    },
    { status: 201 }
  );
}
