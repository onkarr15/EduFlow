import { expect, test } from "@playwright/test";

test("landing page renders hero and prevents horizontal overflow", async ({ page }) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: /Your Goals\. Your Focus\. Your Progress\./i })
  ).toBeVisible();

  const hasOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth + 1
  );
  expect(hasOverflow).toBe(false);
});

test("auth pages and PWA manifest are reachable", async ({ page, request }) => {
  await page.goto("/login");
  await expect(page.getByRole("heading", { name: /Welcome back/i })).toBeVisible();

  await page.goto("/signup");
  await expect(page.getByRole("heading", { name: /Create your account/i })).toBeVisible();

  await page.goto("/offline");
  await expect(page.getByRole("heading", { name: /You're offline/i })).toBeVisible();

  const manifestRes = await request.get("/manifest.webmanifest");
  expect(manifestRes.status()).toBe(200);
  const manifest = await manifestRes.json();
  expect(manifest.name).toBe("EduFlow");
  expect(manifest.display).toBe("standalone");
});

test("protected routes fail closed when unauthenticated", async ({ page }) => {
  await page.goto("/dashboard");
  await expect(page).toHaveURL(/\/login/);
});
