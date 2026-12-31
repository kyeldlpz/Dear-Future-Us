import { test, expect } from "@playwright/test";

test.describe("Dear Future Us responsive landing & flows", () => {
  test("renders hero, jar illustration, and CTAs without horizontal overflow", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByRole("link", { name: "Create a Capsule" }).first()).toBeVisible();
    await expect(page.getByRole("link", { name: "Join a Capsule" }).first()).toBeVisible();
    await expect(page.getByRole("img", { name: /Time capsule jar/i })).toBeVisible();

    const hasOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1
    );
    expect(hasOverflow).toBe(false);
  });

  test("sample note drops into the interactive jar on landing page", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: /Drop a sample note/i }).click();
    await expect(page.getByText(/Folded a/i)).toBeVisible();
  });
});
