import { test, expect } from "@playwright/test";

test.describe("Dear Future Us — buttons, flows & responsive audit", () => {
  test("landing page renders hero, CTAs, stickers, and has no horizontal overflow", async ({ page }) => {
    const pageErrors: string[] = [];
    page.on("pageerror", (err) => pageErrors.push(err.message));

    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1, name: /Seal it for/i })).toBeVisible();
    await expect(page.getByRole("link", { name: "Create a Jar" }).first()).toBeVisible();
    await expect(page.getByRole("link", { name: "Join with Invite" }).first()).toBeVisible();

    const hasOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1
    );
    expect(hasOverflow).toBe(false);
    expect(pageErrors).toEqual([]);
  });

  test("sticker drop button and glass tint swatch update landing jar state", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByText(/30 notes · spin/i)).toBeVisible();

    await page.getByRole("button", { name: /Drop Resolutions ticket/i }).click();
    await expect(page.getByText(/\+ Resolutions!/i)).toBeVisible();

    await page.getByRole("button", { name: /Select /i }).nth(1).click();
    await expect(page.getByText(/31 notes · spin/i)).toBeVisible();
  });

  test("create wizard steps Who -> When -> Look work and validate dates", async ({ page }) => {
    await page.goto("/create");
    await expect(page.getByRole("heading", { name: /Who is this jar for/i })).toBeVisible();

    await page.getByRole("button", { name: /New Year 2027/i }).click();
    await page.getByRole("button", { name: /Next: When it opens/i }).click();
    await expect(page.getByRole("heading", { name: /When should it open/i })).toBeVisible();

    // Verify invalid reveal < close date is blocked inline
    const dateInputs = page.locator('input[type="datetime-local"]');
    await dateInputs.nth(0).fill("2027-12-31T20:00");
    await dateInputs.nth(1).fill("2027-01-01T10:00");
    await page.getByRole("button", { name: /Next: Make it theirs/i }).click();
    await expect(page.getByText(/Reveal date must be on or after the close date/i)).toBeVisible();

    // Pick valid preset and continue
    await page.getByRole("button", { name: /New Year’s Eve 2027/i }).click();
    await page.getByRole("button", { name: /Next: Make it theirs/i }).click();
    await expect(page.getByRole("heading", { name: /Make it theirs/i })).toBeVisible();
    await expect(page.getByRole("button", { name: /Create Jar & Get Invite Link/i })).toBeVisible();
  });

  test("join page validates empty and invalid invite links", async ({ page }) => {
    await page.goto("/join");
    await page.getByRole("button", { name: /Preview Capsule/i }).click();
    await expect(page.getByText(/Paste your invitation link or token/i)).toBeVisible();

    await page.getByLabel(/Invitation link or code/i).fill("abc");
    await page.getByRole("button", { name: /Preview Capsule/i }).click();
    await expect(page.getByText(/doesn’t look like a valid invite link/i)).toBeVisible();
  });

  test("auth page switches cleanly between magic link and password modes", async ({ page }) => {
    await page.goto("/auth");
    await expect(page.getByRole("button", { name: /Send Magic Link/i })).toBeVisible();

    await page.getByRole("button", { name: /Use password instead/i }).click();
    await expect(page.getByRole("button", { name: /Sign In/i })).toBeVisible();
    await expect(page.getByLabel(/Password/i)).toBeVisible();

    await page.getByRole("button", { name: /Need an account/i }).click();
    await expect(page.getByRole("button", { name: /Create Account/i })).toBeVisible();
  });
});
