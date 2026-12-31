import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { saveDraftSchema } from "@/lib/validation";
import { isSupabaseConfigured } from "@/lib/utils";

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Supabase is not configured" }, { status: 503 });
  }

  const { id } = await context.params;
  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category");

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Authentication required" }, { status: 401 });

  let query = supabase
    .from("contribution_drafts")
    .select("*")
    .eq("capsule_id", id)
    .eq("user_id", user.id);

  if (category) {
    query = query.eq("category", category);
  }

  const { data, error } = await query;
  if (error) return NextResponse.json({ error: "Could not load drafts" }, { status: 500 });

  return NextResponse.json({ drafts: data ?? [] });
}

export async function PUT(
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

  const body = await request.json().catch(() => null);
  const parsed = saveDraftSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid draft payload" }, { status: 400 });
  }

  const d = parsed.data;
  const { data, error } = await supabase
    .from("contribution_drafts")
    .upsert(
      {
        capsule_id: id,
        user_id: user.id,
        category: d.category,
        visibility: d.visibility,
        stationery_theme: d.stationery_theme,
        title: d.title,
        body: d.body,
        prompt_answers: d.prompt_answers,
        signature: d.signature,
        current_step: d.current_step,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "capsule_id,user_id,category" }
    )
    .select("*")
    .single();

  if (error) return NextResponse.json({ error: "Could not save draft" }, { status: 500 });
  return NextResponse.json({ draft: data });
}
