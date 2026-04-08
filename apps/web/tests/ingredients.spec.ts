import { expect, test } from "@playwright/test";

async function login(page: import("@playwright/test").Page) {
  const email = process.env.E2E_EMAIL;
  const password = process.env.E2E_PASSWORD;
  if (!email || !password) {
    throw new Error("Missing E2E_EMAIL / E2E_PASSWORD env vars for Clerk login.");
  }

  await page.goto("/sign-in");

  // Clerk SignIn component usually renders identifier/password inputs.
  await page.getByRole("textbox").first().fill(email);
  await page.getByRole("button", { name: /continue|sign in|masuk/i }).first().click();

  // Password step (may be same page).
  await page.getByRole("textbox", { name: /password/i }).fill(password);
  await page.getByRole("button", { name: /sign in|masuk|continue/i }).first().click();

  await page.waitForURL(/\/dashboard|\/ingredients/, { timeout: 60_000 });
}

test("ingredients CRUD: create and delete", async ({ page }) => {
  await login(page);

  await page.goto("/ingredients");
  await expect(page.getByText("Daftar Bahan Baku")).toBeVisible();

  const name = `E2E Ingredient ${Date.now()}`;
  await page.getByPlaceholder("contoh: Biji Kopi Arabika").fill(name);
  await page.getByPlaceholder("contoh: Toraja G3").fill("Playwright");
  await page.getByPlaceholder("g / ml / pcs").fill("g");
  await page.getByPlaceholder("kg / liter / pack").fill("kg");
  await page.getByPlaceholder("contoh: 1000 (1kg = 1000g)").fill("1000");
  await page.getByPlaceholder("contoh: 185 (Rp per gram)").fill("185");

  await page.getByRole("button", { name: /simpan/i }).click();

  await expect(page.getByText(name)).toBeVisible();

  const card = page.locator("div").filter({ hasText: name }).first();
  await card.getByRole("button", { name: /hapus/i }).click();

  await expect(page.getByText(name)).toHaveCount(0);
});

