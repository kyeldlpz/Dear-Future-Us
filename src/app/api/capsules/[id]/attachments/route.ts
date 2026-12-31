import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/utils";
import { recordMetric } from "@/lib/metrics";

const registerAttachmentSchema = z.object({
  contribution_id: z.string().uuid(),
  storage_path: z.string().min(10).max(500),
  kind: z.enum(["image", "audio"]),
  mime_type: z.enum([
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/gif",
    "audio/webm",
    "audio/mp4",
    "audio/mpeg",
    "audio/ogg",
    "audio/wav",
    "audio/x-m4a",
  ]),
  size_bytes: z.number().int().min(1).max(12_582_912),
  caption: z.string().trim().max(200).default(""),
  duration_seconds: z.number().int().min(1).max(120).nullable().optional(),
});

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Supabase is not configured" }, { status: 503 });
  }

  const { id: capsuleId } = await context.params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Authentication required" }, { status: 401 });

  const body = await request.json().catch(() => null);
  const parsed = registerAttachmentSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid attachment metadata" },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const expectedPrefix = `${capsuleId}/${user.id}/${d.contribution_id}/`;
  if (!d.storage_path.startsWith(expectedPrefix)) {
    return NextResponse.json({ error: "Invalid attachment path" }, { status: 403 });
  }

  const { data: contrib } = await supabase
    .from("contributions")
    .select("id, author_id, capsule_id")
    .eq("id", d.contribution_id)
    .eq("capsule_id", capsuleId)
    .maybeSingle();

  if (!contrib || contrib.author_id !== user.id) {
    return NextResponse.json({ error: "Not authorized for this note" }, { status: 403 });
  }

  const { data, error } = await supabase
    .from("contribution_attachments")
    .insert({
      contribution_id: d.contribution_id,
      capsule_id: capsuleId,
      owner_id: user.id,
      storage_path: d.storage_path,
      kind: d.kind,
      mime_type: d.mime_type,
      size_bytes: d.size_bytes,
      caption: d.caption,
      duration_seconds: d.duration_seconds ?? null,
    })
    .select("id, kind, mime_type, caption, duration_seconds")
    .single();

  if (error || !data) {
    return NextResponse.json(
      { error: "Could not save attachment record." },
      { status: 500 }
    );
  }

  void recordMetric(d.kind === "audio" ? "audio_attached" : "photo_attached");
  return NextResponse.json({ attachment: data }, { status: 201 });
}
