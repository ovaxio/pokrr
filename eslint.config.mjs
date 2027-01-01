import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import sonarjs from "eslint-plugin-sonarjs";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  sonarjs.configs.recommended,
  {
    rules: {
      // Seuil que le code respecte déjà (sauf PlayerCard, exempté sur place) : bloque les nouveaux dépassements.
      "sonarjs/cognitive-complexity": ["error", 25],
      // Les ternaires imbriqués sont l'usage du repo pour les classes et libellés JSX.
      "sonarjs/no-nested-conditional": "off",
      // `Card = string` est un terme du domaine (voir le glossaire d'AGENTS.md).
      "sonarjs/redundant-type-aliases": "off",
    },
  },
  {
    // La CSP bloque les attributs style du HTML serveur, et le défaut ne se voit pas en dev.
    files: ["src/app/**/*.tsx"],
    ignores: [
      "src/app/**/opengraph-image.tsx",
      // Montés après la connexion, jamais rendus par le serveur : React y pose les styles via CSSOM.
      "src/app/room/**/_PlayerList.tsx",
      "src/app/room/**/_ResultsPanel.tsx",
      "src/app/room/**/_TimerDisplay.tsx",
    ],
    rules: {
      "no-restricted-syntax": [
        "error",
        {
          selector: "JSXAttribute[name.name='style']",
          message: "Attribut style bloqué par la CSP en production : utiliser une classe, par exemple [--delay:80ms].",
        },
      ],
    },
  },
  {
    files: ["tests/**"],
    rules: {
      // Les tests d'origine WebSocket ont besoin d'URL en http.
      "sonarjs/no-clear-text-protocols": "off",
      "sonarjs/no-floating-point-equality": "off",
      // `!(a >= b)` détecte aussi NaN, contrairement à `a < b`.
      "sonarjs/no-inverted-boolean-check": "off",
    },
  },
  {
    // Les smokes définissent leur propre `expect(condition, message)`, complet en un appel.
    files: ["scripts/smoke-*.mjs"],
    rules: { "sonarjs/no-incomplete-assertions": "off" },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Etat local de wrangler dev et types generes par `npm run party:types` (hors git).
    ".wrangler/**",
    "party/worker-configuration.d.ts",
    // Skills d'agents (hors git), absents de la CI.
    ".claude/skills/**",
    ".github/skills/**",
  ]),
]);

export default eslintConfig;
