import { describe, it, expect } from "vitest";
import { buildMarkdown } from "@/app/room/[code]/_ResultsPanel";
import { computeStats } from "@/lib/stats";
import { fr } from "@/i18n/fr";
import type { PlayerView } from "../../../party/types";

const LINK = "[pokrr.app](https://pokrr.app)";

function player(name: string, vote: string | null): PlayerView {
  return {
    voterId: name,
    name,
    hasVoted: vote !== null,
    vote,
    isAdmin: false,
    isViewer: false,
    online: true,
  };
}

// `expected` is the export as it was before the link, followed by one blank line and the link.
const fixtures: { label: string; players: PlayerView[]; deckId: string; story: string; expected: string }[] = [
  {
    label: "story, fibonacci, no consensus",
    players: [player("a", "3"), player("b", "5"), player("c", "5")],
    deckId: "fibonacci",
    story: "Login page",
    expected:
      "## Login page\n\n| Voter | Vote |\n|---|---|\n| a | 3 |\n| b | 5 |\n| c | 5 |\n\n" +
      "**Moyenne** : 4.3 · **Médiane** : 5 · **Suggestion** : 5\n\n" +
      LINK,
  },
  {
    label: "no story, fibonacci, consensus",
    players: [player("a", "5"), player("b", "5"), player("c", "5")],
    deckId: "fibonacci",
    story: "",
    expected:
      "| Voter | Vote |\n|---|---|\n| a | 5 |\n| b | 5 |\n| c | 5 |\n\n" +
      "**Moyenne** : 5 · **Médiane** : 5 · **Suggestion** : 5\n**Consensus sur** 5.\n\n" +
      LINK,
  },
  {
    label: "story, tshirt, no consensus",
    players: [player("a", "M"), player("b", "L")],
    deckId: "tshirt",
    story: "Refonte",
    expected: "## Refonte\n\n| Voter | Vote |\n|---|---|\n| a | M |\n| b | L |\n\n" + LINK,
  },
  {
    label: "no story, tshirt, consensus",
    players: [player("a", "M"), player("b", "M")],
    deckId: "tshirt",
    story: "",
    expected: "| Voter | Vote |\n|---|---|\n| a | M |\n| b | M |\n\n**Consensus sur** M.\n\n" + LINK,
  },
  {
    label: "escaped names, player without vote",
    players: [player("a|b", "3"), player("c", null), player("x\ny", "8")],
    deckId: "fibonacci",
    story: "",
    expected:
      "| Voter | Vote |\n|---|---|\n| a\\|b | 3 |\n| x y | 8 |\n\n" +
      "**Moyenne** : 5.5 · **Médiane** : 5.5 · **Suggestion** : 5\n\n" +
      LINK,
  },
];

describe("buildMarkdown", () => {
  it("keeps the previous export, then one blank line, then the pokrr.app link", () => {
    const mismatches = fixtures
      .map((f) => ({
        label: f.label,
        actual: buildMarkdown(f.players, computeStats(f.players, f.deckId), f.story, fr),
        expected: f.expected,
      }))
      .filter((m) => m.actual !== m.expected);
    expect(mismatches).toEqual([]);
  });
});
