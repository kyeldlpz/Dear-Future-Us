import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/utils";
import { checkRateLimit } from "@/lib/rate-limit";

/**
 * DELETE /api/capsules/[id]/contributions/[contributionId]
 * Allows capsule creators/admins to remove any submission (or authors to remove
 * their own before reveal). Cleans up private storage objects and cascades DB rows.
 * Never returns or logs sealed note content.
 */
export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string; contributionId: string }> }
) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Supabase is not configured" }, { status: 503 });
  }

  const { id: capsuleId, contributionId } = await context.params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  const rl = checkRateLimit(`delete-note:${user.id}`, 30, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many removals in a minute. Please wait a moment." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } }
    );
  }

  const { data: membership } = await supabase
    .from("capsule_members")
    .select("role")
    .eq("capsule_id", capsuleId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (!membership) {
    return NextResponse.json({ error: "Not a member of this capsule" }, { status: 403 });
  }

  const admin = createAdminClient();
  const { data: contribution } = await admin
    .from("contributions")
    .select("id, capsule_id, author_id, category")
    .eq("id", contributionId)
    .eq("capsule_id", capsuleId)
    .maybeSingle();

  if (!contribution) {
    return NextResponse.json({ error: "Submission not found" }, { status: 404 });
  }

  const isAdmin = membership.role === "creator" || membership.role === "admin";
  const isAuthor = contribution.author_id === user.id;

  if (!isAdmin && !isAuthor) {
    return NextResponse.json(
      { error: "Only the jar creator/admin or note author can remove this submission." },
      { status: 403 }
    );
  }

  if (!isAdmin && isAuthor) {
    const { data: capsule } = await admin
      .from("capsules")
      .select("reveals_at")
      .eq("id", capsuleId)
      .single();

    if (!capsule || new Date(capsule.reveals_at).getTime() <= Date.now()) {
      return NextResponse.json(
        { error: "Notes can only be removed by their author before reveal day." },
        { status: 403 }
      );
    }
  }

  // 1. Remove any attached Polaroids / voice notes from private Storage first
  const { data: attachments } = await admin
    .from("contribution_attachments")
    .select("storage_path")
    .eq("contribution_id", contributionId)
    .eq("capsule_id", capsuleId);

  if (attachments && attachments.length > 0) {
    await admin.storage
      .from("capsule-attachments")
      .remove(attachments.map((a) => a.storage_path));
  }

  // 2. Delete the contribution (cascades content, attachments, reflections, reactions)
  const { error: deleteErr } = await admin
    .from("contributions")
    .delete()
    .eq("id", contributionId)
    .eq("capsule_id", capsuleId);

  if (deleteErr) {
    return NextResponse.json(
      { error: "Could not remove submission right now." },
      { status: 500 }
    );
  }

  // 3. Record metadata-only audit event (zero message content or PII)
  await admin.from("capsule_events").insert({
    capsule_id: capsuleId,
    actor_id: user.id,
    event_type: "contribution_removed",
    metadata: {
      category: contribution.category,
      removed_by_admin: isAdmin && !isAuthor,
    },
  });

  return NextResponse.json({ removed: true, id: contributionId });
}
