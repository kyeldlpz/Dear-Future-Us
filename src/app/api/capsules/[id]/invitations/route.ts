import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createInvitationSchema } from "@/lib/validation";
import { generateInviteToken } from "@/lib/crypto";
import { isSupabaseConfigured } from "@/lib/utils";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Supabase is not configured" }, { status: 503 });
  }

  const { id } = await context.params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Authentication required" }, { status: 401 });

  const { data, error } = await supabase
    .from("capsule_invitations")
    .select("id, label, token_hint, max_uses, uses_count, expires_at, revoked_at, created_at")
    .eq("capsule_id", id)
    .order("created_at", { ascending: false });

  if (error) return NextResponse.json({ error: "Not authorized" }, { status: 403 });
  return NextResponse.json({ invitations: data ?? [] });
}

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Supabase is not configured" }, { status: 503 });
  }

  const { id } = await context.params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Authentication required" }, { status: 401 });

  const body = await request.json().catch(() => ({}));
  const parsed = createInvitationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid invitation settings" }, { status: 400 });
  }

  const invite = generateInviteToken();
  const { data, error } = await supabase
    .from("capsule_invitations")
    .insert({
      capsule_id: id,
      token_hash: invite.hash,
      token_hint: invite.hint,
      label: parsed.data.label,
      max_uses: parsed.data.max_uses ?? null,
      expires_at: parsed.data.expires_at ?? null,
      created_by: user.id,
    })
    .select("id, label, token_hint, max_uses, uses_count, expires_at, revoked_at, created_at")
    .single();

  if (error || !data) {
    return NextResponse.json({ error: "Only capsule admins can create invitations" }, { status: 403 });
  }

  const origin = process.env.NEXT_PUBLIC_APP_URL || new URL(request.url).origin;
  return NextResponse.json(
    {
      invitation: data,
      invite_url: `${origin}/invite/${invite.raw}`,
    },
    { status: 201 }
  );
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Supabase is not configured" }, { status: 503 });
  }

  const { id } = await context.params;
  const { searchParams } = new URL(request.url);
  const invitationId = searchParams.get("invitationId");
  if (!invitationId) {
    return NextResponse.json({ error: "Missing invitationId" }, { status: 400 });
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Authentication required" }, { status: 401 });

  const { error } = await supabase
    .from("capsule_invitations")
    .update({ revoked_at: new Date().toISOString() })
    .eq("id", invitationId)
    .eq("capsule_id", id);

  if (error) return NextResponse.json({ error: "Could not revoke invitation" }, { status: 403 });
  return NextResponse.json({ ok: true });
}
