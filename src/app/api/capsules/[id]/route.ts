import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { deriveLifecycleStatus } from "@/lib/lifecycle";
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
  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  const { data: membership } = await supabase
    .from("capsule_members")
    .select("role, display_name, hide_identity")
    .eq("capsule_id", id)
    .eq("user_id", user.id)
    .maybeSingle();

  if (!membership) {
    return NextResponse.json({ error: "Not a member of this capsule" }, { status: 403 });
  }

  const { data: capsule, error } = await supabase
    .from("capsules")
    .select("*")
    .eq("id", id)
    .single();

  if (error || !capsule) {
    return NextResponse.json({ error: "Capsule not found" }, { status: 404 });
  }

  const { data: members } = await supabase
    .from("capsule_members")
    .select("id, user_id, display_name, role, hide_identity, joined_at")
    .eq("capsule_id", id)
    .order("joined_at", { ascending: true });

  // Sealed metadata ONLY — never query contribution_contents here
  const { data: notes } = await supabase
    .from("contributions")
    .select("id, category, visibility, stationery_theme, placement_seed, submitted_at, author_id")
    .eq("capsule_id", id)
    .order("submitted_at", { ascending: true });

  // Draft recovery hint for current user ONLY (strictly private via RLS)
  const { data: myDrafts } = await supabase
    .from("contribution_drafts")
    .select("category")
    .eq("capsule_id", id)
    .eq("user_id", user.id);

  const memberNameMap = new Map<string, string>(
    (members ?? []).map((m) => [m.user_id, m.hide_identity ? "Anonymous friend" : m.display_name])
  );
  const isAdminRole = membership.role === "creator" || membership.role === "admin";

  const safeNotes = (notes ?? []).map((n) => {
    const isMine = n.author_id === user.id;
    // Never reveal anonymous authors, even to capsule creators/admins
    const authorLabel =
      n.visibility === "anonymous"
        ? isMine
          ? "You (anonymous)"
          : "Anonymous friend"
        : n.visibility === "private" && !isMine
          ? "Private note"
          : isMine
            ? "You"
            : memberNameMap.get(n.author_id) ?? "A friend";

    return {
      id: n.id,
      category: n.category,
      visibility: n.visibility,
      stationery_theme: n.stationery_theme,
      placement_seed: n.placement_seed,
      submitted_at: n.submitted_at,
      is_mine: isMine,
      ...(isAdminRole ? { author_label: authorLabel } : {}),
    };
  });

  const safeMembers = (members ?? [])
    .filter((m) => !m.hide_identity || m.user_id === user.id || membership.role !== "member")
    .map((m) => ({
      id: m.id,
      user_id: m.user_id,
      display_name: m.hide_identity && m.user_id !== user.id ? "Anonymous friend" : m.display_name,
      role: m.role,
      is_me: m.user_id === user.id,
    }));

  const now = new Date();
  return NextResponse.json({
    capsule: {
      ...capsule,
      effective_status: deriveLifecycleStatus(capsule, now),
    },
    my_membership: membership,
    members: safeMembers,
    participant_count: (members ?? []).length,
    contribution_count: safeNotes.length,
    my_draft_count: (myDrafts ?? []).length,
    notes: safeNotes,
    server_time: now.toISOString(),
  });
}
