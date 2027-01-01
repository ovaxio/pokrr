import { describe, expect, it } from "vitest";
import { registry } from "@/content/blog/registry";
import { splitTitle } from "@/lib/splitTitle";

describe("splitTitle", () => {
  it("garde l'ordre des mots quand un mot court suit la coupure", () => {
    expect(splitTitle("Pourquoi le planning poker utilise la suite de Fibonacci ?")).toEqual([
      "Pourquoi le planning poker utilise la",
      "suite de Fibonacci ?",
    ]);
  });

  it("laisse un titre court sur une ligne", () => {
    expect(splitTitle("Guide complet")).toEqual(["Guide complet", ""]);
  });

  it("restitue chaque titre du blog, tronqué au plus en fin de seconde ligne", () => {
    const titles = [...registry.fr, ...registry.en].map((p) => p.title);
    const altered = titles.filter((t) => {
      const shown = splitTitle(t).join(" ").trim();
      return shown.endsWith("…") ? !t.startsWith(shown.slice(0, -1)) : shown !== t;
    });
    expect(altered).toEqual([]);
  });
});
