import { z } from "zod";
import { DEFAULT_TIMEZONE } from "./constants";

export const categoryEnum = z.enum([
  "resolutions",
  "future_self",
  "career",
  "financial",
  "personal_growth",
  "delulu",
  "predictions",
  "barkada_message",
  "photos_memories",
  "custom",
]);

export const visibilityEnum = z.enum(["private", "shared", "anonymous"]);

export const stationeryEnum = z.enum([
  "parchment",
  "sage-ruled",
  "rose-postcard",
  "gold-airmail",
  "sand-linen",
]);

export const jarThemeEnum = z.enum([
  "heirloom-apothecary",
  "ball-mason",
  "meadow-canister",
  "amber-keepsake",
]);

export const reflectionOutcomeEnum = z.enum([
  "did_it",
  "still_working",
  "life_other_plans",
  "changed_mind",
]);

export const createCapsuleSchema = z
  .object({
    title: z.string().trim().min(2, "Give your capsule a name").max(120),
    description: z.string().trim().max(1000).default(""),
    year: z.coerce.number().int().min(2025).max(2100).default(2027),
    jar_theme: jarThemeEnum.default("heirloom-apothecary"),
    color_theme: z.string().default("sage-parchment"),
    opens_at: z.string().datetime({ offset: true }).or(z.string().min(10)),
    closes_at: z.string().datetime({ offset: true }).or(z.string().min(10)),
    reveals_at: z.string().datetime({ offset: true }).or(z.string().min(10)),
    timezone: z.string().min(2).default(DEFAULT_TIMEZONE),
    allowed_categories: z.array(categoryEnum).min(1, "Pick at least one note category"),
    membership_mode: z.enum(["invite_only", "approval_required"]).default("invite_only"),
    allow_anonymous_participation: z.boolean().default(true),
  })
  .refine(
    (data) => new Date(data.closes_at).getTime() > new Date(data.opens_at).getTime(),
    { message: "Submission deadline must be after the opening date", path: ["closes_at"] }
  )
  .refine(
    (data) => new Date(data.reveals_at).getTime() >= new Date(data.closes_at).getTime(),
    { message: "Reveal date must be on or after the submission deadline", path: ["reveals_at"] }
  );

export const submitContributionSchema = z
  .object({
    category: categoryEnum,
    visibility: visibilityEnum,
    stationery_theme: stationeryEnum.default("parchment"),
    title: z.string().trim().max(160).default(""),
    body: z.string().trim().min(1, "Write at least a few words before folding your note").max(8000),
    prompt_answers: z.record(z.string(), z.string().max(2000)).default({}),
    signature: z.string().trim().max(80).default(""),
    idempotency_key: z.string().min(8).max(120),
    target_member_id: z.string().uuid().nullable().optional(),
    target_consent_granted: z.boolean().default(false),
  })
  .refine(
    (data) => !data.target_member_id || data.target_consent_granted === true,
    {
      message: "Predictions about a specific friend require confirming their consent first.",
      path: ["target_consent_granted"],
    }
  );

export const saveDraftSchema = z.object({
  category: categoryEnum,
  visibility: visibilityEnum.default("shared"),
  stationery_theme: stationeryEnum.default("parchment"),
  title: z.string().max(160).default(""),
  body: z.string().max(8000).default(""),
  prompt_answers: z.record(z.string(), z.string().max(2000)).default({}),
  signature: z.string().max(80).default(""),
  current_step: z.number().int().min(0).max(20).default(0),
});

export const acceptInvitationSchema = z.object({
  display_name: z.string().trim().min(1, "Please enter a name for the capsule").max(80),
  hide_identity: z.boolean().default(false),
});

export const createInvitationSchema = z.object({
  label: z.string().trim().min(1).max(80).default("Barkada Invite"),
  max_uses: z.number().int().min(1).max(500).nullable().optional(),
  expires_at: z.string().datetime({ offset: true }).nullable().optional(),
});

export const saveReflectionSchema = z.object({
  contribution_id: z.string().uuid(),
  outcome: reflectionOutcomeEnum,
  reflection_text: z.string().trim().max(2000).default(""),
  share_in_recap: z.boolean().default(false),
});

export const reactionSchema = z.object({
  contribution_id: z.string().uuid(),
  emoji: z.string().trim().min(1).max(8),
});
