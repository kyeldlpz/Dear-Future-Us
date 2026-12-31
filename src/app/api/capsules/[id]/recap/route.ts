import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { canRevealCapsule } from "@/lib/lifecycle";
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

  const { data: capsule } = await supabase
    .from("capsules")
    .select("*")
    .eq("id", id)
    .single();

  if (!capsule) return NextResponse.json({ error: "Capsule not found" }, { status: 404 });

  if (!canRevealCapsule(capsule, new Date())) {
    return NextResponse.json(
      { error: "Recap becomes available after the capsule reveal date." },
      { status: 403 }
    );
  }

  const { data: members } = await supabase
    .from("capsule_members")
    .select("user_id, display_name")
    .eq("capsule_id", id);

  const { data: rows } = await supabase
    .from("contributions")
    .select(
      "id, category, visibility, submitted_at, content:contribution_contents(title, body, signature), reflection:contribution_reflections(outcome, reflection_text, share_in_recap)"
    )
    .eq("capsule_id", id);

  const allRows = rows ?? [];
  // Exclude private notes unless author explicitly opted into share_in_recap
  const exportable = allRows.filter((row) => {
    const ref = Array.isArray(row.reflection) ? row.reflection[0] : row.reflection;
    if (row.visibility === "private") {
      return Boolean(ref?.share_in_recap);
    }
    return true;
  });

  const completedResolutions = exportable.filter((row) => {
    const ref = Array.isArray(row.reflection) ? row.reflection[0] : row.reflection;
    return ref?.outcome === "did_it";
  }).length;

  const selectedMessages = exportable.slice(0, 6).map((row) => {
    const c = Array.isArray(row.content) ? row.content[0] : row.content;
    return {
      id: row.id,
      category: row.category,
      title: c?.title ?? "",
      excerpt: (c?.body ?? "").slice(0, 180),
      signature: row.visibility === "anonymous" ? "Anonymous" : c?.signature ?? "",
    };
  });

  return NextResponse.json({
    capsule_title: capsule.title,
    year: capsule.year,
    contribution_count: allRows.length,
    participant_count: (members ?? []).length,
    completed_resolutions: completedResolutions,
    selected_messages: selectedMessages,
    closing_message:
      capsule.closing_message ||
      `Here's to everything we dreamed, survived, and laughed through together in ${capsule.year}.`,
  });
}
