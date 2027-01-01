// Durée de vie d'une salle, indépendante du transport et du stockage.
// La date de dernière action survit à l'éviction du Durable Object : sans elle, un onglet oublié
// qui se reconnecte à une salle évincée passerait pour un nouveau joueur et relancerait 2 h.

// Écriture au plus une fois par minute : après une éviction, la coupure peut tomber 1 min trop tôt.
const MAX_SAVE_INTERVAL_MS = 60 * 1000;

export class RoomLifetime {
  // Vrai après une éviction, jusqu'à la première vraie action : les `join` ne prouvent alors aucune activité.
  private restored = false;
  private savedAt: number | null = null;
  private lastActionAt: number;

  constructor(private readonly idleMs: number, now: number) {
    this.lastActionAt = now;
  }

  restore(savedAt: number): void {
    this.lastActionAt = savedAt;
    this.savedAt = savedAt;
    this.restored = true;
  }

  // Une salle où personne n'a jamais rejoint n'a rien à faire expirer.
  isExpired(now: number): boolean {
    return this.savedAt !== null && now >= this.deadline();
  }

  deadline(): number {
    return this.lastActionAt + this.idleMs;
  }

  // Retourne vrai si l'action repousse la coupure.
  recordAction(now: number, isJoin: boolean): boolean {
    if (isJoin && this.restored) return false;
    this.restored = false;
    this.lastActionAt = now;
    return true;
  }

  // Date à écrire dans le stockage, ou null si la dernière écriture suffit.
  takeUnsaved(): number | null {
    const interval = Math.min(MAX_SAVE_INTERVAL_MS, this.idleMs / 20);
    if (this.savedAt !== null && this.lastActionAt - this.savedAt < interval) return null;
    this.savedAt = this.lastActionAt;
    return this.savedAt;
  }

  reset(now: number): void {
    this.lastActionAt = now;
    this.savedAt = null;
    this.restored = false;
  }

  // Coupure d'une salle où personne n'a rejoint : rien n'est écrit, la salle repart à neuf.
  expire(now: number): void {
    if (this.savedAt === null) this.reset(now);
  }

  // Temps restant avant d'effacer la trace de la salle (0 ou moins : à effacer).
  retentionLeft(now: number, retentionMs: number): number {
    return this.lastActionAt + retentionMs - now;
  }
}
