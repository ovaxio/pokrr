#!/usr/bin/env node
// Garde de déploiement du Worker : liste les salles actives avant `wrangler deploy`.
// Un déploiement redémarre les Durable Objects : votes, story, deck et admin de chaque salle sont perdus.
//
// Source : API GraphQL Cloudflare (durableObjectsPeriodicGroups, à la minute, ~1 min de retard).
// Une salle connectée apparaît chaque minute (pas d'hibernation). La salle `__probe__` de la sonde
// du VPS est ignorée, mais son dernier passage prouve jusqu'à quand les données sont complètes.
// Une salle ouverte après ce passage peut manquer : au-delà de FRESH_MIN, confirmation demandée.
//
// Sorties : 0 = aucune salle active, ou confirmation donnée ; 1 = déploiement annulé.
// Salle active ou vérification impossible : confirmation demandée (refus si pas de terminal).
//
// Variables : CF_ANALYTICS_TOKEN (droit « Account Analytics : Read »), lue dans l'environnement
// ou dans ~/.config/pokrr/cloudflare.env (POKRR_DEPLOY_ENV_FILE pour un autre chemin).
// CLOUDFLARE_ACCOUNT_ID (lue aussi par wrangler) ou CF_ACCOUNT_ID, à défaut le compte mis en cache par wrangler. POKRR_DEPLOY_FORCE=1 : pas de garde.

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import readline from "node:readline/promises";
import { pathToFileURL } from "node:url";

const GRAPHQL_URL = "https://api.cloudflare.com/client/v4/graphql";
const PROBE_ROOM = "__probe__";
// La sonde passe toutes les 10 min : 12 min de fenêtre la contiennent toujours malgré le retard.
const WINDOW_MIN = 12;
const FRESH_MIN = 5;
const ROW_LIMIT = 2000;
const UNNAMED_ROOM = "(sans nom)";

const QUERY = `query($acc: string!, $since: Time!) {
  viewer { accounts(filter: {accountTag: $acc}) {
    durableObjectsPeriodicGroups(limit: ${ROW_LIMIT}, orderBy: [datetimeMinute_DESC], filter: {datetimeMinute_geq: $since}) {
      dimensions { name datetimeMinute }
      sum { inboundWebsocketMsgCount }
    }
  } }
}`;

export function windowStart(now, minutes = WINDOW_MIN) {
  const d = new Date(now.getTime() - minutes * 60_000);
  d.setUTCSeconds(0, 0);
  return d.toISOString().replace(".000Z", "Z");
}

// Regroupe les lignes par salle : dernière minute vue, minutes actives, messages reçus.
export function summarizeRooms(rows) {
  const rooms = new Map();
  let probeLast = null;
  for (const row of rows) {
    const minute = row?.dimensions?.datetimeMinute;
    if (!minute) continue;
    // Une activité sans nom reste une activité : ne jamais l'écarter en silence.
    const name = row.dimensions.name || UNNAMED_ROOM;
    if (name === PROBE_ROOM) {
      if (!probeLast || minute > probeLast) probeLast = minute;
      continue;
    }
    const room = rooms.get(name) ?? { name, lastMinute: minute, minutes: 0, messages: 0 };
    if (minute > room.lastMinute) room.lastMinute = minute;
    room.minutes += 1;
    room.messages += row?.sum?.inboundWebsocketMsgCount ?? 0;
    rooms.set(name, room);
  }
  const list = [...rooms.values()].sort((a, b) => b.lastMinute.localeCompare(a.lastMinute));
  return { rooms: list, probeLast };
}

const minutesAgo = (minute, now) => Math.max(0, Math.round((now.getTime() - Date.parse(minute)) / 60_000));

// problem non nul : les données ne suffisent pas à conclure qu'aucune salle n'est active.
export function assess(rows, now) {
  const { rooms, probeLast } = summarizeRooms(rows);
  let problem = null;
  if (rows.length >= ROW_LIMIT) {
    problem = `résultat tronqué à ${ROW_LIMIT} lignes`;
  } else if (!probeLast) {
    problem = `la sonde ${PROBE_ROOM} n'apparaît pas dans les ${WINDOW_MIN} dernières minutes : données en retard ou sonde arrêtée`;
  } else if (minutesAgo(probeLast, now) > FRESH_MIN) {
    problem = `données prouvées jusqu'à il y a ${minutesAgo(probeLast, now)} min seulement (dernier passage de la sonde), relancer dans quelques minutes`;
  }
  return { rooms, problem };
}

export function parseEnvFile(text) {
  const out = {};
  for (const line of text.split("\n")) {
    const eq = line.indexOf("=");
    if (eq === -1) continue;
    const key = line.slice(0, eq).trim().replace(/^export\s+/, "");
    if (!/^[A-Z_][A-Z0-9_]*$/.test(key)) continue;
    out[key] = line.slice(eq + 1).trim().replace(/^(["'])(.*)\1$/, "$2");
  }
  return out;
}

function readToken(env) {
  if (env.CF_ANALYTICS_TOKEN) return env.CF_ANALYTICS_TOKEN;
  const file = env.POKRR_DEPLOY_ENV_FILE || path.join(os.homedir(), ".config/pokrr/cloudflare.env");
  try {
    return parseEnvFile(fs.readFileSync(file, "utf8")).CF_ANALYTICS_TOKEN || null;
  } catch {
    return null;
  }
}

function readAccountId(env) {
  const fromEnv = env.CLOUDFLARE_ACCOUNT_ID || env.CF_ACCOUNT_ID;
  if (fromEnv) return fromEnv;
  try {
    const cache = JSON.parse(fs.readFileSync("node_modules/.cache/wrangler/wrangler-account.json", "utf8"));
    return cache?.account?.id || null;
  } catch {
    return null;
  }
}

// Renvoie { rows } ou { error } ; le token n'apparaît jamais dans un message.
async function fetchRows(token, accountId, since) {
  try {
    const res = await fetch(GRAPHQL_URL, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ query: QUERY, variables: { acc: accountId, since } }),
      signal: AbortSignal.timeout(15_000),
    });
    const body = await res.json().catch(() => null);
    if (!res.ok || body?.errors?.length) {
      const reason = body?.errors?.[0]?.message ?? "HTTP " + res.status;
      return { error: `API Cloudflare : ${reason}` };
    }
    const account = body?.data?.viewer?.accounts?.[0];
    if (!account) return { error: "API Cloudflare : compte introuvable" };
    return { rows: account.durableObjectsPeriodicGroups ?? [] };
  } catch (e) {
    return { error: `API Cloudflare injoignable (${e?.name ?? "erreur"})` };
  }
}

function formatRoom(room, now) {
  const ago = minutesAgo(room.lastMinute, now);
  const activity = room.messages > 0 ? `${room.messages} message(s) reçu(s)` : "aucun message (onglet ouvert ou minuterie d'élection)";
  return `  - ${room.name} : vue il y a ${ago} min, active ${room.minutes} min sur ${WINDOW_MIN}, ${activity}`;
}

async function confirm(question) {
  if (!process.stdin.isTTY) {
    console.log("Pas de terminal pour confirmer (POKRR_DEPLOY_FORCE=1 pour passer outre).");
    return false;
  }
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  try {
    const answer = await rl.question(`${question} [o/N] `);
    return /^(o|oui|y|yes)$/i.test(answer.trim());
  } catch {
    // Ctrl+D ou Ctrl+C : vaut refus.
    console.log("");
    return false;
  } finally {
    rl.close();
  }
}

async function main(env = process.env, now = new Date()) {
  if (env.POKRR_DEPLOY_FORCE === "1") {
    console.log("POKRR_DEPLOY_FORCE=1 : vérification des salles actives ignorée.");
    return 0;
  }

  const token = readToken(env);
  const accountId = readAccountId(env);
  let problem = null;
  let rooms = [];
  if (!token) {
    problem = "CF_ANALYTICS_TOKEN introuvable (environnement ou ~/.config/pokrr/cloudflare.env)";
  } else if (!accountId) {
    problem = "compte Cloudflare inconnu (CF_ACCOUNT_ID, ou lancer `npx wrangler whoami`)";
  } else {
    const result = await fetchRows(token, accountId, windowStart(now));
    if (result.error) problem = result.error;
    else ({ rooms, problem } = assess(result.rows, now));
  }

  if (rooms.length) {
    console.log(`Salles actives sur les ${WINDOW_MIN} dernières minutes (${rooms.length}) :`);
    for (const room of rooms) console.log(formatRoom(room, now));
    console.log("Déployer le Worker les vide : votes, story, deck et admin perdus.");
  }
  if (problem) console.log(`Vérification incomplète : ${problem}.`);

  if (!problem && !rooms.length) {
    console.log(`Aucune salle active sur les ${WINDOW_MIN} dernières minutes.`);
    return 0;
  }
  if (await confirm("Déployer quand même ?")) return 0;
  console.log("Déploiement annulé.");
  return 1;
}

// realpath : import.meta.url est résolu, pas argv[1] ; sans lui, un lien symbolique rendrait la garde muette.
if (process.argv[1] && import.meta.url === pathToFileURL(fs.realpathSync(process.argv[1])).href) {
  process.exitCode = await main();
}
