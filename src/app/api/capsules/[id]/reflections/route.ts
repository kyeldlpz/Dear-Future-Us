import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { saveReflectionSchema, reactionSchema } from "@/lib/validation";
import { isSupabaseConfigured } from "@/lib/utils";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Supabase is not configured" }, { status: 503 });
  }

  await context.params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Authentication required" }, { status: 401 });

  const body = await request.json().catch(() => null);
  const parsed = saveReflectionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid reflection" }, { status: 400 });
  }

  const d = parsed.data;
  const { data, error } = await supabase
    .from("contribution_reflections")
    .upsert(
      {
        contribution_id: d.contribution_id,
        author_id: user.id,
        outcome: d.outcome,
        reflection_text: d.reflection_text,
        share_in_recap: d.share_in_recap,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "contribution_id" }
    )
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: "Could not save reflection" }, { status: 403 });
  }

  return NextResponse.json({ reflection: data });
}

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Supabase is not configured" }, { status: 503 });
  }

  await context.params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Authentication required" }, { status: 401 });

  const body = await request.json().catch(() => null);
  const parsed = reactionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid reaction" }, { status: 400 });
  }

  const { data: existing } = await supabase
    .from("reactions")
    .select("id")
    .eq("contribution_id", parsed.data.contribution_id)
    .eq("user_id", user.id)
    .eq("emoji", parsed.data.emoji)
    .maybeSingle();

  if (existing) {
    await supabase.from("reactions").delete().eq("id", existing.id);
    return NextResponse.json({ toggled: "removed" });
  }

  const { error } = await supabase.from("reactions").insert({
    contribution_id: parsed.data.contribution_id,
    user_id: user.id,
    emoji: parsed.data.emoji,
  });

  if (error) return NextResponse.json({ error: "Could not react" }, { status: 403 });
  return NextResponse.json({ toggled: "added" });
}
