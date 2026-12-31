import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { submitContributionSchema } from "@/lib/validation";
import { hashStringToSeed, isSupabaseConfigured } from "@/lib/utils";
import { checkRateLimit } from "@/lib/rate-limit";
import { recordMetric } from "@/lib/metrics";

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
  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  const rl = checkRateLimit(`seal-note:${user.id}`, 20, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Slow down a touch — too many notes submitted in a minute." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } }
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = submitContributionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid contribution" },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const placementSeed = hashStringToSeed(`${id}:${user.id}:${d.idempotency_key}`);

  const { data: contributionId, error } = await supabase.rpc("submit_contribution", {
    p_capsule_id: id,
    p_category: d.category,
    p_visibility: d.visibility,
    p_stationery_theme: d.stationery_theme,
    p_title: d.title,
    p_body: d.body,
    p_prompt_answers: d.prompt_answers,
    p_signature: d.signature,
    p_placement_seed: placementSeed,
    p_idempotency_key: d.idempotency_key,
    p_target_member_id: d.target_member_id ?? null,
    p_target_consent_granted: d.target_consent_granted,
  });

  if (error) {
    const msg = error.message || "Could not seal note";
    const status =
      msg.includes("deadline") || msg.includes("closed") || msg.includes("not open")
        ? 403
        : msg.includes("Not a member")
          ? 403
          : 400;
    return NextResponse.json({ error: msg }, { status });
  }

  void recordMetric("note_sealed");
  return NextResponse.json(
    {
      contribution_id: contributionId,
      placement_seed: placementSeed,
      category: d.category,
      visibility: d.visibility,
      stationery_theme: d.stationery_theme,
    },
    { status: 201 }
  );
}
