import type { Dict } from "./types";

export const en: Dict = {
  tagline: "Free online planning poker, no sign-up. Estimate sprint stories with your team, no ads.",
  trustLine: "No signup · No personal data stored · GDPR-friendly",
  createRoom: "Create a room",
  or: "or",
  joinRoomLabel: "Join a room",
  joinRoomPlaceholder: "Room code",
  joinRoomSubmit: "Join",
  pageFooter: "No personal data stored server-side. A room is deleted a few minutes after the last participant leaves.",

  howToTitle: "How to run a planning poker session online",
  featuresTitle: "Why pokrr?",
  faqTitle: "Frequently asked questions",

  howToSteps: [
    {
      title: "Create a room",
      desc: 'Click "Create a room". A unique code is generated instantly.',
    },
    {
      title: "Share the code",
      desc: "Send the code or QR link to your team. Everyone joins without an account.",
    },
    {
      title: "Vote on each story",
      desc: "Each person picks a card in secret. No votes are visible until reveal.",
    },
    {
      title: "Reveal simultaneously",
      desc: "The admin reveals all cards at once. The median and distribution are shown.",
    },
  ],

  features: [
    {
      title: "Simultaneous reveal",
      desc: "All cards flip at the same time: anchoring bias is eliminated.",
    },
    {
      title: "No account needed",
      desc: "No sign-up, no email. Create a room and start your sprint in 10 seconds.",
    },
    {
      title: "6 voting scales",
      desc: "Fibonacci, Fibonacci + ½, modified Fibonacci, T-Shirt sizing, powers of 2 and hours.",
    },
    {
      title: "Built-in timer",
      desc: "Start a per-story timer to keep sessions on track.",
    },
    {
      title: "Multi-admin",
      desc: "Multiple admins per room, one-click admin transfer.",
    },
    {
      title: "Privacy-first",
      desc: "No personal data stored server-side. A room is deleted a few minutes after the last participant leaves.",
    },
  ],

  faq: [
    {
      q: "What is planning poker?",
      a: "Planning poker is an agile estimation technique used by Scrum teams. Each member simultaneously votes on the complexity of a user story using cards (often the Fibonacci sequence). Simultaneous voting prevents anchoring bias.",
    },
    {
      q: "Is pokrr really free?",
      a: "Yes: no ads, no subscription, no credit card. Forever.",
    },
    {
      q: "Do I need to create an account?",
      a: "No. No sign-up, no email. Create a room in one click and share the code.",
    },
    {
      q: "How many participants can join?",
      a: "No hard limit. pokrr is designed for typical Scrum teams of 3 to 15 people.",
    },
    {
      q: "What voting scales are available?",
      a: "Fibonacci (1, 2, 3, 5, 8, 13, 21…), Fibonacci + ½ (0, ½, 1, 2, 3, 5, 8, 13, 21…), modified Fibonacci (0, ½, 1, 2, 3, 5, 8, 13, 20, 40, 100), T-Shirt (XS, S, M, L, XL, XXL), powers of 2 (1, 2, 4, 8, 16…) and hours (1h to 24h).",
    },
    {
      q: "Is my data stored?",
      a: "No. No personal data is stored server-side. A room is deleted a few minutes after the last participant leaves. pokrr is GDPR-compliant.",
    },
  ],

  roomSrTitlePrefix: "Planning poker — Room",
  copyRoomCode: "Copy room code",
  roomLabel: "Room",
  connecting: "Connecting…",
  voted: "voted",
  resultsLabel: "Results:",
  adminOffline:
    "No admin online. The role will automatically transfer to the earliest voter after 1 min.",
  joinVote: "Join the vote",
  goSpectator: "Switch to spectator",
  share: "Share",
  shortcutsLabel: "Keyboard shortcuts",
  kicked: "You were removed from this room.",
  sessionExpiredTitle: "Session expired",
  sessionExpiredBody:
    "No activity in this room for 2 hours, so it was closed and its content cleared. You can reopen it, empty, with the same link.",
  sessionExpiredCta: "Reopen the room",

  revealNow: "Reveal now",
  resetConfirmHint: "Press R again to reset",
  revoteStory: "Re-vote this story",
  nextStoryPlaceholder: "Next story (title)…",
  nextStorySubmit: "Next story",
  autoReveal: "Auto-reveal",
  deckLabel: "Deck",
  timerLabel: "Timer",
  stop: "Stop",

  joinModalAriaLabel: "Choose a username",
  joinModalRoomPrefix: "Room",
  joinModalTitle: "Your username",
  joinModalSubtitle: "Shown to other voters. No other information is required.",
  pseudoSrLabel: "Username",
  pseudoPlaceholder: "E.g. John",
  voter: "Voter",
  observer: "Observer",
  enterRoom: "Enter the room",

  shareTitle: "Share room",
  shareAriaLabel: "Share the room",
  close: "Close",
  roomCodeLabel: "Room code",
  linkCopied: "Link copied",
  copyLink: "Copy link",

  storyPlaceholder: "Story title…",
  save: "Save",
  cancel: "Cancel",
  noStory: "No story defined",
  editStory: "Edit",
  setStory: "Set",

  noVotes: "No votes recorded.",
  statMean: "Mean",
  statMedian: "Median",
  statSuggestion: "Suggestion",
  nonNumericDeck: "Non-numeric deck → distribution only.",
  copiedMd: "Copied",
  copyMd: "Copy MD",
  consensusPrefix: "Consensus: everyone voted",
  distribution: "Distribution",
  voteSingular: "vote",
  votePlural: "votes",
  spreadWarning: "gap to discuss",
  mdVoterCol: "Voter",
  mdVoteCol: "Vote",
  mdMean: "Mean",
  mdMedian: "Median",
  mdSuggestion: "Suggestion",
  mdConsensusPrefix: "Consensus on",

  noPlayers: "Nobody in the room yet.",
  youLabel: "(you)",
  adminBadge: "admin",
  viewerBadge: "viewer",
  editNameAriaLabel: "Edit your username",
  revokeAdminTitle: "Remove admin",
  revokeAdminConfirm: "Remove admin rights from {{name}}?",
  promoteAdminTitle: "Promote to admin",
  kickTitle: "Kick",
  kickConfirm: "Remove {{name}} from the room?",
  kickConfirmAction: "Confirm kicking {{name}}",
  promoteConfirmAction: "Confirm promoting {{name}}",
  revokeConfirmAction: "Confirm removing admin from {{name}}",
  reactionsToggle: "Reactions",
  reactionThrow: "Throw {{item}} at {{name}}",
  reactionBarLabel: "Emoji to throw",
  reactionBarHint: "Pick an emoji, then a card to throw it.",
  reactionItemPlane: "a paper plane",
  reactionItemBall: "a paper ball",
  reactionAnnounce: "{{from}} sent {{item}} to {{to}}",
  reactionAnnounceToYou: "{{from}} sent you {{item}}",
  statusOnline: "online",
  statusOffline: "offline",

  cardsLocked: "Cards locked",
  chooseCard: "Choose a card",
  clearCard: "Clear",

  helpDialogAriaLabel: "Keyboard shortcuts help",
  helpDialogTitle: "Keyboard shortcuts",
  helpCloseAriaLabel: "Close help",
  helpSectionVoting: "Vote (deck {{label}})",
  helpSectionAdmin: "Admin",
  helpClickOnly: "Cards {{cards}}: click only.",
  helpDisabled: "Disabled when a text field is focused.",
  helpReveal: "Reveal (voting phase)",
  helpRevote: "Re-vote this story (revealed phase)",
  helpCard: "Card",

  timerExpired: "Time's up",

  themeSystem: "system",
  themeLight: "light",
  themeDark: "dark",

  // Page 404
  notFoundTitle: "Page not found",
  notFoundText: "No page matches this address. The link may be incomplete or out of date.",
  notFoundHome: "Back to home",

  // Section Guides de la home
  guidesTitle: "Guides",
  guidesRemote: "Remote planning poker →",
  guidesScrum: "Scrum planning poker →",
  guidesComplete: "Complete planning poker guide →",
  guidesAll: "All articles →",

  blogSubtitle: "Planning poker guides for agile teams.",
  blogEmpty: "Coming soon.",
  blogBackLink: "All articles",
  blogCta: "Try pokrr with your team: free, no account needed.",
  blogCtaButton: "Create a room →",

  // Changelog
  changelogTitle: "Changelog",
  changelogIntro: "Features added to pokrr since its launch in May 2026, newest first.",
  changelogMetaDescription: "What's new in pokrr, the free planning poker with no sign-up: reactions, decks, timer, multiple admins, English version.",
};
