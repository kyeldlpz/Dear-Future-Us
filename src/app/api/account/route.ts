import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/utils";
import { recordMetric } from "@/lib/metrics";

/**
 * GET /api/account — Export user's own account & authored capsule metadata (no private content of others).
 */
export async function GET() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Supabase is not configured" }, { status: 503 });
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Authentication required" }, { status: 401 });

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, display_name, preferred_timezone, created_at")
    .eq("id", user.id)
    .maybeSingle();

  const { data: memberships } = await supabase
    .from("capsule_members")
    .select("capsule_id, role, display_name, hide_identity, joined_at")
    .eq("user_id", user.id);

  const { data: authoredMeta } = await supabase
    .from("contributions")
    .select("id, capsule_id, category, visibility, submitted_at")
    .eq("author_id", user.id)
    .order("submitted_at", { ascending: false });

  return NextResponse.json({
    exported_at: new Date().toISOString(),
    email: user.email,
    profile,
    memberships: memberships ?? [],
    authored_contributions_metadata: authoredMeta ?? [],
  });
}

/**
 * DELETE /api/account — Cleanly deletes the authenticated user's storage files,
 * profile (cascading drafts, notes, reactions, reflections), and auth user.
 */
export async function DELETE() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Supabase is not configured" }, { status: 503 });
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Authentication required" }, { status: 401 });

  const admin = createAdminClient();

  // 1. Clean up private storage objects owned by this user
  const { data: attachments } = await admin
    .from("contribution_attachments")
    .select("storage_path")
    .eq("owner_id", user.id);

  if (attachments && attachments.length > 0) {
    const paths = attachments.map((a) => a.storage_path);
    await admin.storage.from("capsule-attachments").remove(paths);
  }

  // 2. Delete auth user (FK ON DELETE CASCADE removes profiles, drafts, notes, etc.)
  const { error } = await admin.auth.admin.deleteUser(user.id);
  if (error) {
    return NextResponse.json(
      { error: "Could not delete account right now. Please contact support." },
      { status: 500 }
    );
  }

  void recordMetric("account_deleted");
  return NextResponse.json({ deleted: true });
}
