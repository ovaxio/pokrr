import { ROOM_EXPIRED_CLOSE_CODE } from "../../party/types";

// Politique de reconnexion du client, pure pour rester testable hors navigateur.
// - 4001 (salle expirée) : jamais de reconnexion, l'utilisateur doit cliquer sur « Rouvrir la salle ».
// - Onglet caché : pas de reconnexion automatique. Un onglet oublié ne doit pas garder
//   une salle active sur Cloudflare ; il se reconnecte à son retour au premier plan
//   (visibilitychange) ou reste en l'état jusqu'au clic de réouverture.
export function shouldAutoReconnect(closeCode: number, visibility: DocumentVisibilityState): boolean {
  return closeCode !== ROOM_EXPIRED_CLOSE_CODE && visibility === "visible";
}
