import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { canRevealCapsule } from "@/lib/lifecycle";
import { isSupabaseConfigured } from "@/lib/utils";

/**
 * Issues a short-lived (60s) signed URL ONLY if the requester is the attachment
 * owner OR an authorized capsule member reading a revealed non-private note.
 */
export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Supabase is not configured" }, { status: 503 });
  }

  const { id: capsuleId } = await context.params;
  const { searchParams } = new URL(request.url);
  const attachmentId = searchParams.get("attachmentId");
  if (!attachmentId) {
    return NextResponse.json({ error: "Missing attachmentId" }, { status: 400 });
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Authentication required" }, { status: 401 });

  const { data: att } = await supabase
    .from("contribution_attachments")
    .select("id, capsule_id, contribution_id, owner_id, storage_path, kind, caption")
    .eq("id", attachmentId)
    .eq("capsule_id", capsuleId)
    .maybeSingle();

  if (!att) {
    return NextResponse.json({ error: "Attachment not found or unauthorized" }, { status: 404 });
  }

  const isOwner = att.owner_id === user.id;
  if (!isOwner) {
    const { data: capsule } = await supabase
      .from("capsules")
      .select("lifecycle_status, opens_at, closes_at, reveals_at, early_closed_at, opened_at, archived_at")
      .eq("id", capsuleId)
      .single();

    if (!capsule || !canRevealCapsule(capsule, new Date())) {
      return NextResponse.json({ error: "This capsule is still sealed." }, { status: 403 });
    }

    const { data: contrib } = await supabase
      .from("contributions")
      .select("visibility")
      .eq("id", att.contribution_id)
      .single();

    if (!contrib || contrib.visibility === "private") {
      return NextResponse.json({ error: "Private attachment" }, { status: 403 });
    }
  }

  const admin = createAdminClient();
  const { data: signed, error } = await admin.storage
    .from("capsule-attachments")
    .createSignedUrl(att.storage_path, 60);

  if (error || !signed?.signedUrl) {
    return NextResponse.json({ error: "Could not sign attachment URL" }, { status: 500 });
  }

  return NextResponse.json({ url: signed.signedUrl, expires_in: 60 });
}
