import { expect, test } from "@playwright/test";

for (const { path, lang, title, home } of [
  { path: "/fr/inconnu", lang: "fr", title: "Page introuvable", home: "Retour à l'accueil" },
  { path: "/en/unknown", lang: "en", title: "Page not found", home: "Back to home" },
  { path: "/fr/blog/article-inconnu", lang: "fr", title: "Page introuvable", home: "Retour à l'accueil" },
]) {
  test(`404 localisée sur ${path}`, async ({ page }) => {
    const response = await page.goto(path);
    expect(response?.status()).toBe(404);
    await expect(page.locator("html")).toHaveAttribute("lang", lang);
    await expect(page).toHaveTitle(new RegExp(title));
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(title);
    await page.getByRole("link", { name: home }).click();
    await expect(page).toHaveURL(new RegExp(`/${lang}$`));
  });
}

// Article inconnu : Next répond par une coquille remplie côté client, où le script de thème ne tourne pas.
for (const path of ["/fr/inconnu", "/fr/blog/article-inconnu"]) {
  test(`404 en thème sombre sur ${path}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: "dark" });
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.locator("html")).toHaveClass(/\bdark\b/);
  });
}
