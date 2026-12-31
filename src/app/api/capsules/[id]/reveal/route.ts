import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { canRevealCapsule, deriveLifecycleStatus } from "@/lib/lifecycle";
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

  const { data: membership } = await supabase
    .from("capsule_members")
    .select("role")
    .eq("capsule_id", id)
    .eq("user_id", user.id)
    .maybeSingle();

  if (!membership) {
    return NextResponse.json({ error: "Not a member of this capsule" }, { status: 403 });
  }

  const { data: capsule } = await supabase
    .from("capsules")
    .select("*")
    .eq("id", id)
    .single();

  if (!capsule) return NextResponse.json({ error: "Capsule not found" }, { status: 404 });

  const now = new Date();
  if (!canRevealCapsule(capsule, now)) {
    return NextResponse.json(
      {
        error: "This capsule is still sealed until its reveal date.",
        reveals_at: capsule.reveals_at,
        server_time: now.toISOString(),
      },
      { status: 403 }
    );
  }

  const { data: members } = await supabase
    .from("capsule_members")
    .select("user_id, display_name")
    .eq("capsule_id", id);

  const memberNameMap = new Map<string, string>(
    (members ?? []).map((m) => [m.user_id, m.display_name])
  );

  // RLS strictly filters contents to authorized rows only
  const { data: contents } = await supabase
    .from("contributions")
    .select(
      `
      id,
      category,
      visibility,
      stationery_theme,
      placement_seed,
      submitted_at,
      author_id,
      content:contribution_contents(title, body, prompt_answers, signature),
      reflection:contribution_reflections(outcome, reflection_text, share_in_recap),
      attachments:contribution_attachments(id, kind, mime_type, caption, duration_seconds),
      reactions(emoji, user_id)
    `
    )
    .eq("capsule_id", id)
    .order("submitted_at", { ascending: true });

  const notes = (contents ?? [])
    .filter((row) => {
      const c = Array.isArray(row.content) ? row.content[0] : row.content;
      return Boolean(c);
    })
    .map((row) => {
      const c = Array.isArray(row.content) ? row.content[0] : row.content;
      const r = Array.isArray(row.reflection) ? row.reflection[0] : row.reflection;
      const isMine = row.author_id === user.id;
      const isAnonymous = row.visibility === "anonymous";

      const reactionCounts: Record<string, { count: number; reactedByMe: boolean }> = {};
      for (const rx of row.reactions ?? []) {
        const entry = reactionCounts[rx.emoji] ?? { count: 0, reactedByMe: false };
        entry.count += 1;
        if (rx.user_id === user.id) entry.reactedByMe = true;
        reactionCounts[rx.emoji] = entry;
      }

      return {
        id: row.id,
        category: row.category,
        visibility: row.visibility,
        stationery_theme: row.stationery_theme,
        placement_seed: row.placement_seed,
        submitted_at: row.submitted_at,
        is_mine: isMine,
        // Strip author identity for anonymous contributions from other members
        author_label: isAnonymous
          ? isMine
            ? "You (anonymous)"
            : "Anonymous friend"
          : memberNameMap.get(row.author_id) ?? "A friend",
        title: c?.title ?? "",
        body: c?.body ?? "",
        prompt_answers: c?.prompt_answers ?? {},
        signature: isAnonymous && !isMine ? "Anonymous" : c?.signature ?? "",
        reflection: r ?? null,
        attachments: row.attachments ?? [],
        reactions: reactionCounts,
      };
    });

  return NextResponse.json({
    capsule: {
      ...capsule,
      effective_status: deriveLifecycleStatus(capsule, now),
    },
    notes,
    server_time: now.toISOString(),
  });
}
