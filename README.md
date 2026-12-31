# Dear Future Us

**A little piece of today, saved for tomorrow.**

Dear Future Us is a private digital time capsule made for friend groups, families, and *barkadas*. Create a glass jar, share one invite link in your group chat, drop in notes, Polaroid photos, and short voice messages, then wait until your chosen date to open everything together.

---

## How it works

1. **Create a jar.** Choose who it's for (New Year, Barkada, Graduation, Christmas, Wedding, or Future Self), set your close and reveal dates (Manila time by default), and pick your glass tint and bow.
2. **Invite your people.** Share the private invite link. Friends can preview the jar before signing in, then join with their email.
3. **Fill it up.** Write as many notes as you want. Skip any prompt that doesn't fit, save drafts privately, attach a Polaroid photo with a caption, or record a 60-second voice note.
4. **Keep it sealed.** Once the deadline passes (or the host closes submissions early), the jar stays locked on the server until reveal day. Nobody can peek early—not even the host.
5. **Open it together.** When the countdown hits zero, unseal the jar, browse tickets at your own pace, or use **Pass the Mic** to draw one random note at a time out loud. Leave reactions, write gentle reflections on how the year actually went, and export a PNG recap card.

## What you can put inside

Every note is saved as a folded ticket inside the interactive 3D jar, color-coded by type:

- **Resolutions** — Goals and habits you're claiming for the year.
- **Future Self** — A private letter to read when the year ends.
- **Career** — Work ambitions and milestones you're hoping for.
- **Money Goals** — Savings targets and financial promises (private by default).
- **Personal Growth** — Quiet changes you want to make.
- **Delulu** — Big, unhinged manifestations.
- **Predictions** — Bets about what happens to your year or your barkada.
- **Barkada** — Messages, inside jokes, and shout-outs for the group.
- **Polaroid** — A photo with a handwritten caption.
- **Freeform** — Anything else worth remembering.

You can also add a **Polaroid photo** or a **voice note (up to 60 seconds)** to any note.

## Privacy & what others can see

Before sealing each note, you pick who gets to read it after reveal:

- **Private** — Only you can read it, even after the jar opens. Personal letters and money goals default to private.
- **Shared** — Everyone in the capsule can read it after reveal.
- **Anonymous** — Everyone in the capsule can read it after reveal without seeing your name.

You can also hide your name from the capsule's participant list when joining. In **Settings**, you can export your metadata as JSON or permanently delete your account along with your notes, drafts, photos, and voice recordings.

**A quick honest note:** Notes are protected at the app and database level until your reveal date using server-side rules and private storage links. Dear Future Us does **not** use end-to-end encryption, so please don't store passwords, IDs, or sensitive legal documents inside a capsule.

## Questions

**Do we all need to be online at the same time to open the jar?**  
No. Anyone in the capsule can open it and read authorized notes whenever they're ready—or play **Pass the Mic** together on a call or in the same room.

**Can the host peek at notes or open the jar early?**  
No. Submissions can be closed early to stop new notes, but sealed contents stay locked until the configured reveal time.

**What if I didn't finish my resolution?**  
When reflecting after reveal, you can mark a goal as *I Did It*, *Still Working On It*, *Life Had Other Plans*, or *I Changed My Mind*.

**Does it work on phones?**  
Yes. You can drag to spin the 3D jar, write notes, take/upload Polaroids, and record voice messages on mobile and desktop browsers.

---

## Running your own copy

If you want to host your own instance, the app runs on Next.js (App Router), TypeScript, Tailwind CSS, Three.js, and Supabase, and deploys cleanly on Vercel.

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment variables**  
   Copy `.env.example` to `.env.local` and fill in your Supabase keys:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` *(server-only — never expose to the browser)*
   - `NEXT_PUBLIC_APP_URL`

3. **Run the database migrations** in your Supabase SQL Editor, in order:
   - `supabase/migrations/0001_initial_schema.sql`
   - `supabase/migrations/0002_storage_policies.sql`
   - `supabase/migrations/0003_voice_notes_and_health.sql`
   - `supabase/migrations/0004_fix_pgcrypto_digest.sql`

4. **Configure Auth in Supabase**  
   Enable Email authentication (Magic Link / Password) and add `{YOUR_URL}/auth/callback` to **Authentication → URL Configuration → Redirect URLs**.

5. **Start locally**
   ```bash
   npm run dev
   ```

### Useful scripts

- `npm run dev` — Start the local dev server
- `npm run build` — Create a production build
- `npm run typecheck` — Run strict TypeScript checks
- `npm run lint` — Run ESLint
- `npm run test` — Run Vitest unit tests
- `npm run test:e2e` — Run Playwright responsive tests *(run `npx playwright install` first)*
