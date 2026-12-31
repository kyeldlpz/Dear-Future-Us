import { NextResponse } from "next/server";
import { z } from "zod";
import crypto from "crypto";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/utils";
import { checkRateLimit } from "@/lib/rate-limit";

const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);
const ALLOWED_AUDIO_TYPES = new Set([
  "audio/webm",
  "audio/mp4",
  "audio/mpeg",
  "audio/ogg",
  "audio/wav",
  "audio/x-m4a",
]);

const uploadUrlSchema = z.object({
  contribution_id: z.string().uuid(),
  kind: z.enum(["image", "audio"]),
  mime_type: z.string().min(3).max(80),
  size_bytes: z.number().int().min(1).max(12_582_912),
});

function extensionForMime(mime: string): string {
  switch (mime) {
    case "image/jpeg":
      return "jpg";
    case "image/png":
      return "png";
    case "image/webp":
      return "webp";
    case "image/gif":
      return "gif";
    case "audio/webm":
      return "webm";
    case "audio/mp4":
    case "audio/x-m4a":
      return "m4a";
    case "audio/mpeg":
      return "mp3";
    case "audio/ogg":
      return "ogg";
    case "audio/wav":
      return "wav";
    default:
      return "bin";
  }
}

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

  const rl = checkRateLimit(`upload:${user.id}`, 12, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many uploads right now. Please wait a moment." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } }
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = uploadUrlSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid attachment request" }, { status: 400 });
  }

  const d = parsed.data;
  const allowed =
    d.kind === "image" ? ALLOWED_IMAGE_TYPES.has(d.mime_type) : ALLOWED_AUDIO_TYPES.has(d.mime_type);
  if (!allowed) {
    return NextResponse.json(
      { error: `Unsupported ${d.kind} file format.` },
      { status: 400 }
    );
  }

  // Verify user owns this contribution inside this capsule
  const { data: contrib } = await supabase
    .from("contributions")
    .select("id, author_id, capsule_id")
    .eq("id", d.contribution_id)
    .eq("capsule_id", capsuleId)
    .maybeSingle();

  if (!contrib || contrib.author_id !== user.id) {
    return NextResponse.json({ error: "Not authorized for this note" }, { status: 403 });
  }

  const ext = extensionForMime(d.mime_type);
  const fileName = `${d.kind}-${crypto.randomUUID()}.${ext}`;
  const storagePath = `${capsuleId}/${user.id}/${d.contribution_id}/${fileName}`;

  const admin = createAdminClient();
  const { data, error } = await admin.storage
    .from("capsule-attachments")
    .createSignedUploadUrl(storagePath);

  if (error || !data) {
    return NextResponse.json(
      { error: "Could not prepare private upload URL." },
      { status: 500 }
    );
  }

  return NextResponse.json({
    signed_url: data.signedUrl,
    token: data.token,
    storage_path: storagePath,
  });
}
