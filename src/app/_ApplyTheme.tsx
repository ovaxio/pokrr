"use client";

import { useLayoutEffect } from "react";
import { applyTheme, getStoredTheme, resolveTheme } from "@/lib/theme";

// Quand notFound() est levé pendant le rendu, Next envoie une coquille vide que React remplit côté client :
// le script inline de ThemeScript ne s'exécute pas, le thème serait toujours clair.
export default function ApplyTheme() {
  useLayoutEffect(() => applyTheme(resolveTheme(getStoredTheme())), []);
  return null;
}
