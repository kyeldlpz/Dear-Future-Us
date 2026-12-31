import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/utils";
import { recordMetric } from "@/lib/metrics";

export async function POST(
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

  const { error } = await supabase.rpc("open_capsule", { p_capsule_id: id });
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 403 });
  }

  void recordMetric("capsule_opened");
  return NextResponse.json({ ok: true, status: "opened" });
}
