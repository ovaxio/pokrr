import { expect, test, type WebSocketRoute } from "@playwright/test";

// Le rôle doit partir avec chaque join de reconnexion : si la salle a été évincée entre-temps,
// le serveur n'a plus que ce message pour savoir que le premier arrivé votait.
test("reconnexion : le client renvoie le rôle en cours, sans l'imposer au premier join", async ({ page }) => {
  const joins: { asViewer?: boolean }[] = [];
  let drop = async () => {};
  await page.routeWebSocket(/\/parties\/main\//, (ws: WebSocketRoute) => {
    const server = ws.connectToServer();
    ws.onMessage((raw) => {
      const msg = JSON.parse(String(raw));
      if (msg.type === "join") joins.push(msg);
      server.send(raw);
    });
    drop = async () => {
      await server.close();
      await ws.close({ code: 1012, reason: "restart" });
    };
  });

  await page.goto(`/fr/room/ROLE${Date.now()}`);
  await page.getByRole("textbox", { name: "Pseudo" }).fill("Alice");
  await page.getByRole("button", { name: /entrer/i }).click();

  // Créateur : spectateur par défaut, le client n'impose rien.
  const joinVote = page.getByRole("button", { name: /rejoindre le vote/i });
  await expect(joinVote).toBeVisible({ timeout: 15_000 });
  expect(joins[0]).not.toHaveProperty("asViewer");

  await joinVote.click();
  const goSpectator = page.getByRole("button", { name: /spectateur/i });
  await expect(goSpectator).toBeVisible();
  await drop();
  await expect.poll(() => joins.length, { timeout: 15_000 }).toBe(2);
  expect(joins[1]).toHaveProperty("asViewer", false);

  await goSpectator.click();
  await expect(joinVote).toBeVisible();
  await drop();
  await expect.poll(() => joins.length, { timeout: 15_000 }).toBe(3);
  expect(joins[2]).toHaveProperty("asViewer", true);
});
