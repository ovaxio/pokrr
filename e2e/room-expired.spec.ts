import { expect, test } from "@playwright/test";

// Le serveur est simulé : la première connexion est refusée en 4001, comme pour une salle expirée.
test("salle expirée : la modale rouvre la salle sur clic, une seule fois", async ({ page }) => {
  const urls: string[] = [];
  await page.routeWebSocket(/\/parties\/main\//, async (ws) => {
    urls.push(ws.url());
    if (urls.length === 1) await ws.close({ code: 4001, reason: "room_expired" });
    else ws.connectToServer();
  });

  await page.goto("/fr/room/EXPTESTE2E");
  const modal = page.getByRole("alertdialog", { name: "Session expirée" });
  await expect(modal).toBeVisible({ timeout: 15_000 });
  // Attente fixe voulue : on vérifie qu'une reconnexion automatique n'arrive pas.
  // eslint-disable-next-line sonarjs/no-fixed-wait-in-tests
  await page.waitForTimeout(1_500);
  expect(urls).toHaveLength(1);
  expect(urls[0]).not.toContain("reopen=");

  await modal.getByRole("button", { name: "Rouvrir la salle" }).click();
  await expect(modal).toBeHidden();
  await expect.poll(() => urls.length).toBe(2);
  expect(urls[1]).toContain("reopen=1");
});
