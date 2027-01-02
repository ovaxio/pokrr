export type Locale = "fr" | "en";

export type Dict = {
  // Landing hero
  tagline: string;
  trustLine: string;
  createRoom: string;
  or: string;
  joinRoomLabel: string;
  joinRoomPlaceholder: string;
  joinRoomSubmit: string;
  pageFooter: string;

  // Landing sections headings
  howToTitle: string;
  featuresTitle: string;
  faqTitle: string;

  // Landing section content
  howToSteps: ReadonlyArray<{ title: string; desc: string }>;
  features: ReadonlyArray<{ title: string; desc: string }>;
  faq: ReadonlyArray<{ q: string; a: string }>;

  // Room shell
  roomSrTitlePrefix: string;
  copyRoomCode: string;
  roomLabel: string;
  connecting: string;
  voted: string;
  resultsLabel: string;
  adminOffline: string;
  joinVote: string;
  goSpectator: string;
  share: string;
  shortcutsLabel: string;
  kicked: string;
  sessionExpiredTitle: string;
  sessionExpiredBody: string;
  sessionExpiredCta: string;

  // AdminBar
  revealNow: string;
  resetConfirmHint: string;
  revoteStory: string;
  nextStoryPlaceholder: string;
  nextStorySubmit: string;
  autoReveal: string;
  deckLabel: string;
  timerLabel: string;
  stop: string;

  // JoinModal
  joinModalAriaLabel: string;
  joinModalRoomPrefix: string;
  joinModalTitle: string;
  joinModalSubtitle: string;
  pseudoSrLabel: string;
  pseudoPlaceholder: string;
  voter: string;
  observer: string;
  enterRoom: string;

  // ShareDialog
  shareTitle: string;
  shareAriaLabel: string;
  close: string;
  roomCodeLabel: string;
  linkCopied: string;
  copyLink: string;

  // StoryHeader
  storyPlaceholder: string;
  save: string;
  cancel: string;
  noStory: string;
  editStory: string;
  setStory: string;

  // ResultsPanel
  noVotes: string;
  statMean: string;
  statMedian: string;
  statSuggestion: string;
  nonNumericDeck: string;
  copiedMd: string;
  copyMd: string;
  consensusPrefix: string;
  distribution: string;
  voteSingular: string;
  votePlural: string;
  spreadWarning: string;
  mdVoterCol: string;
  mdVoteCol: string;
  mdMean: string;
  mdMedian: string;
  mdSuggestion: string;
  mdConsensusPrefix: string;

  // PlayerList
  noPlayers: string;
  youLabel: string;
  adminBadge: string;
  viewerBadge: string;
  editNameAriaLabel: string;
  revokeAdminTitle: string;
  // "Retirer les droits admin à {{name}} ?"
  revokeAdminConfirm: string;
  promoteAdminTitle: string;
  kickTitle: string;
  // "Retirer {{name}} de la salle ?"
  kickConfirm: string;
  kickConfirmAction: string;
  promoteConfirmAction: string;
  revokeConfirmAction: string;
  reactionsToggle: string;
  // "Lancer {{item}} à {{name}}"
  reactionThrow: string;
  reactionBarLabel: string;
  reactionBarHint: string;
  // Nom accessible d'un objet lançable (bouton de la barre, lancer, annonce)
  reactionItemPlane: string;
  reactionItemBall: string;
  // "{{from}} a envoyé {{item}} à {{to}}"
  reactionAnnounce: string;
  // "{{from}} t'a envoyé {{item}}"
  reactionAnnounceToYou: string;
  statusOnline: string;
  statusOffline: string;

  // CardDeck
  cardsLocked: string;
  chooseCard: string;
  clearCard: string;

  // HelpDialog
  helpDialogAriaLabel: string;
  helpDialogTitle: string;
  helpCloseAriaLabel: string;
  // "Voter (deck {{label}})"
  helpSectionVoting: string;
  helpSectionAdmin: string;
  // "Cartes {{cards}} : clic uniquement."
  helpClickOnly: string;
  helpDisabled: string;
  helpReveal: string;
  helpRevote: string;
  helpCard: string;

  // TimerDisplay
  timerExpired: string;

  // ThemeToggle
  themeSystem: string;
  themeLight: string;
  themeDark: string;

  // Blog
  // Page 404
  notFoundTitle: string;
  notFoundText: string;
  notFoundHome: string;

  // Section Guides de la home
  guidesTitle: string;
  guidesRemote: string;
  guidesScrum: string;
  guidesComplete: string;
  guidesAll: string;

  blogSubtitle: string;
  blogEmpty: string;
  blogBackLink: string;
  blogCta: string;
  blogCtaButton: string;

  // Changelog
  changelogTitle: string;
  changelogIntro: string;
  changelogMetaDescription: string;
};
