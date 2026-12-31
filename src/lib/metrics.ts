import { createAdminClient } from "@/lib/supabase/admin";

type MetricEvent =
  | "capsule_created"
  | "invite_accepted"
  | "note_sealed"
  | "photo_attached"
  | "audio_attached"
  | "capsule_opened"
  | "recap_viewed"
  | "account_deleted";

/**
 * Increments an anonymized daily aggregate counter in PostgreSQL.
 * Strictly zero PII and zero private letter content. Best-effort / non-blocking.
 */
export async function recordMetric(eventName: MetricEvent): Promise<void> {
  try {
    const admin = createAdminClient();
    await admin.rpc("increment_daily_metric", { p_event_name: eventName });
  } catch {
    // Non-blocking: ignore if migration 0003 hasn't been run yet
  }
}
