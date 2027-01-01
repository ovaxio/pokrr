#!/usr/bin/env node
// Smoke de l'expiration après éviction : redémarre son propre wrangler dev entre deux connexions, le
// Durable Object renaît donc avec son seul stockage. Autonome (port et stockage dédiés), local et CI.

import { spawn } from "node:child_process";
import fs from "node:fs";
import net from "node:net";
import os from "node:os";
import path from "node:path";
import { setTimeout as sleep } from "node:timers/promises";

const PORT = Number(process.env.POKRR_EVICTION_PORT ?? 1997);
const IDLE = 25_000;
const EXPIRED_CODE = 4001; // ROOM_EXPIRED_CLOSE_CODE de party/types.ts
const URL_ROOM = `ws://localhost:${PORT}/parties/main/smoke-eviction`;
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "pokrr-eviction-"));
const envFile = path.join(tmp, "env");
fs.writeFileSync(envFile, `POKRR_IDLE_TIMEOUT_MS=${IDLE}\n`);

function expect(condition, label) {
  console.log(`  ${condition ? "✓" : "✗"} ${label}`);
  if (!condition) process.exitCode = 1;
}

async function waitFor(condition, ms, label) {
  const end = Date.now() + ms;
  while (!(await condition())) {
    if (Date.now() > end) throw new Error(`délai dépassé : ${label}`);
    await sleep(50);
  }
}

const portOpen = () =>
  new Promise((resolve) => {
    const s = net.connect(PORT, "localhost");
    s.on("connect", () => {
      s.destroy();
      resolve(true);
    });
    s.on("error", () => resolve(false));
  });

let server = null;

async function startServer() {
  const args = ["node_modules/wrangler/bin/wrangler.js", "dev", "--port", String(PORT), "--inspector-port", String(PORT + 1000)];
  server = spawn(process.execPath, [...args, "--persist-to", path.join(tmp, "state"), "--env-file", envFile], {
    detached: true, // groupe de process propre : stopServer arrête aussi workerd
    stdio: "ignore",
  });
  await waitFor(portOpen, 60_000, "démarrage de wrangler dev");
}

async function stopServer() {
  if (!server) return;
  const { pid } = server;
  server = null;
  process.kill(-pid, "SIGTERM");
  await waitFor(async () => !(await portOpen()), 15_000, "arrêt de wrangler dev");
}

// Retente : le port peut répondre juste avant que le Worker soit prêt.
async function connect(query = "") {
  for (let attempt = 0; ; attempt++) {
    try {
      return await open(query);
    } catch (e) {
      if (attempt >= 20) throw e;
      await sleep(250);
    }
  }
}

function open(query) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(URL_ROOM + query);
    ws.addEventListener("open", () => resolve(ws));
    ws.addEventListener("error", () => reject(new Error("connexion refusée")));
    ws.addEventListener("close", (e) => {
      ws.closeCode = e.code;
      ws.closedAt = Date.now();
    });
    ws.addEventListener("message", (e) => {
      const data = JSON.parse(String(e.data));
      if (data.type !== "room_state") return;
      ws.firstState ??= data;
      ws.lastState = data;
    });
  });
}

const join = (ws, role = {}) => ws.send(JSON.stringify({ type: "join", voterId: "voter-ghost", name: "Ghost", ...role }));
const joined = (ws) => () => ws.lastState?.players.length === 1;
const closed = (ws) => () => ws.closeCode !== undefined;

try {
  if (await portOpen()) throw new Error(`port ${PORT} déjà utilisé (POKRR_EVICTION_PORT pour en changer)`);
  await startServer();
  const first = await connect();
  join(first);
  const t0 = Date.now();
  await waitFor(joined(first), 5000, "premier join");
  expect(first.lastState.players[0].isViewer === true, "sans rôle précisé, le créateur arrive spectateur");
  // Durée fixe faute de condition observable : le client ne voit pas l'écriture de la date, faite après la réponse.
  await sleep(2000);
  first.close();
  await stopServer();

  console.log("→ Retour avant l'échéance, après éviction : le join ne la repousse pas");
  await startServer();
  // Écart net avec la tolérance : si le join repoussait l'échéance, la coupure tomberait 8 s trop tard.
  await sleep(Math.max(0, t0 + 8000 - Date.now()));
  const ghost = await connect();
  await waitFor(() => ghost.firstState, 5000, "état initial");
  expect(ghost.firstState.players.length === 0, "l'état de jeu n'a pas survécu (éviction réelle)");
  join(ghost);
  await waitFor(closed(ghost), IDLE * 2, "coupure");
  const elapsed = ghost.closedAt - t0;
  expect(ghost.closeCode === EXPIRED_CODE, `fermé en ${EXPIRED_CODE}`);
  expect(Math.abs(elapsed - IDLE) < 2000, `coupé ${elapsed} ms après la première action (attendu : ${IDLE})`);
  await stopServer();

  console.log("→ Retour après l'échéance, après éviction : seule une réouverture explicite passe");
  await startServer();
  const late = await connect();
  await waitFor(closed(late), 5000, "refus");
  expect(late.closeCode === EXPIRED_CODE && !late.firstState, "refusé, aucun état envoyé");
  const reopened = await connect("?reopen=1");
  join(reopened, { asViewer: false }); // rôle que le client renvoie pour un votant
  await waitFor(joined(reopened), 5000, "join après réouverture");
  expect(reopened.closeCode === undefined, "réouverture acceptée");
  expect(reopened.lastState.players[0].isViewer === false, "un votant revenu le premier reste votant");
  reopened.close();
} catch (e) {
  expect(false, e.message);
} finally {
  await stopServer();
  fs.rmSync(tmp, { recursive: true, force: true });
}

console.log(process.exitCode === 1 ? "❌ FAIL" : "✅ OK");
process.exit(process.exitCode ?? 0);
