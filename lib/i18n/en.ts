import type { Dict } from "./config";

/**
 * English dictionary — the SOURCE OF TRUTH.
 *
 * Every other locale falls back to these values, so the fastest way to add a
 * language is to copy this file, translate the values, and leave the keys as
 * they are. Placeholders use single braces: `{community}`, `{count}`.
 */
export const en: Dict = {
  /* ── Navigation ─────────────────────────────────────────────── */
  "nav.home": "Home",
  "nav.about": "About",
  "nav.events": "Events",
  "nav.workshops": "Workshops",
  "nav.hackathons": "Hackathons",
  "nav.coding": "Coding",
  "nav.techTalks": "Tech Talks",
  "nav.community": "Community",
  "nav.leaderboard": "Leaderboard",
  "nav.projects": "Projects",
  "nav.resources": "Resources",
  "nav.achievements": "Achievements",
  "nav.translate": "Translate",
  "nav.contact": "Contact",
  "nav.quickHome": "Home",
  "nav.quickEvents": "Events",
  "nav.quickCoding": "Coding",
  "nav.me": "Me",
  "nav.primary": "Primary",
  "nav.quick": "Quick navigation",

  /* ── Brand & actions ────────────────────────────────────────── */
  "brand.tagline": "Student Ecosystem",
  "action.search": "Search…",
  "action.searchCommunity": "Search community",
  "action.searchCommunityLong": "Search community…",
  "action.login": "Login",
  "action.logout": "Logout",
  "action.logOutAria": "Log out",
  "action.join": "Join",
  "action.joinCommunity": "Join Community",
  "action.dashboard": "Dashboard",
  "action.admin": "Admin",
  "action.openMenu": "Open menu",
  "action.closeMenu": "Close menu",
  "action.skipToContent": "Skip to content",
  "action.language": "Language",
  "action.selectLanguage": "Select language",
  "action.changeLanguage": "Change language",
  "action.currentLanguage": "Current language: {language}",

  /* ── Hero ───────────────────────────────────────────────────── */
  "hero.badge": "Student-led · Faculty-guided · {community} Ecosystem",
  "hero.headline1": "LEARN. BUILD. CONNECT.",
  "hero.headline2": "CREATE IMPACT.",
  "hero.description":
    "{description} A serious student technology community — workshops, hackathons, a coding arena, tech talks and mentorship.",
  "hero.line1": "Where students learn.",
  "hero.line2": "Where ideas become projects.",
  "hero.line3": "Where projects create impact.",
  "hero.ctaEvents": "Explore Events",
  "hero.statMembers": "Members",
  "hero.statEvents": "Events",
  "hero.statProjects": "Projects",
  "hero.statHackathons": "Hackathons",

  /* ── Home: philosophy cards ─────────────────────────────────── */
  "home.philosophyChip": "Our Philosophy",
  "home.visionFallback":
    "We improve practical technical skills, connect juniors and seniors, and conduct workshops, hackathons, coding contests and social-impact activities.",
  "home.cardWorkshops": "Monthly Workshops",
  "home.cardWorkshopsDesc": "Hands-on technical labs.",
  "home.cardHackathons": "Hackathons",
  "home.cardHackathonsDesc": "12–24h real-world build sprints.",
  "home.cardSocialImpact": "Social Impact",
  "home.cardSocialImpactDesc": "Tech for community & sustainability.",
  "home.cardCodingArena": "Coding Arena",
  "home.cardCodingArenaDesc": "Bi-weekly sprints + contests.",
  "home.cardTechTalks": "Tech Talks",
  "home.cardTechTalksDesc": "Senior-junior knowledge sharing.",
  "home.cardMentorship": "Mentorship",
  "home.cardMentorshipDesc": "Guided peer learning tracks.",

  /* ── Footer ─────────────────────────────────────────────────── */
  "footer.explore": "Explore",
  "footer.grow": "Grow",
  "footer.community": "Community",
  "footer.codingArena": "Coding Arena",
  "footer.career": "Career & Placement",
  "footer.aiTools": "AI Tool Explorer",
  "footer.aboutWings": "About & Wings",
  "footer.members": "Members",
  "footer.announcements": "Announcements",
  "footer.socialImpact": "Social Impact",
  "footer.impact": "Impact",
  "footer.blurb":
    "A student-led technology ecosystem — workshops, hackathons, coding arena, mentorship, projects & social impact. {department}",
  "footer.rights": "© {year} {community} Student Community. Built for learning & growth.",
  "footer.studentLed": "Student-led · Faculty-guided",
  "footer.certNote": "Certificates are community recognitions unless institution-approved.",

  /* ── LinguaBridge translator ────────────────────────────────── */
  "translate.eyebrow": "LinguaBridge",
  "translate.title": "Translation Bridge",
  "translate.sub":
    "Translate community content across every language TechSprint speaks. The built-in phrasebook works offline; connect a machine-translation provider for unrestricted text.",
  "translate.source": "From",
  "translate.target": "To",
  "translate.swap": "Swap languages",
  "translate.inputLabel": "Text to translate",
  "translate.inputPlaceholder": "Type or paste text, e.g. Explore Events",
  "translate.outputLabel": "Translation",
  "translate.outputPlaceholder": "Your translation appears here…",
  "translate.button": "Translate",
  "translate.translating": "Translating…",
  "translate.copy": "Copy",
  "translate.copied": "Copied",
  "translate.clear": "Clear",
  "translate.sample": "Try an example",
  "translate.engine": "Engine",
  "translate.enginePhrasebook": "Built-in phrasebook (offline)",
  "translate.engineProvider": "Connected provider: {provider}",
  "translate.engineIdle": "Ready",
  "translate.coverage": "Phrasebook coverage",
  "translate.unmatched": "{count} phrase(s) were not in the phrasebook and were left unchanged.",
  "translate.empty": "Enter some text to translate.",
  "translate.sameLanguage": "Pick two different languages.",
  "translate.error": "Translation failed. Please try again.",
  "translate.phrasebook": "Community phrasebook",
  "translate.phrasebookSub":
    "Every translated interface phrase in one place. Search to bridge any two languages instantly.",
  "translate.searchPhrasebook": "Search phrases…",
  "translate.noResults": "No phrases match that search.",
  "translate.entries": "{count} phrases",
  "translate.phraseKey": "Key",
  "translate.switchHint": "Changing the language here also changes the whole website interface.",

  /* ── Common ─────────────────────────────────────────────────── */
  "common.loading": "Loading…",
  "common.languageSet": "Language",
};

export default en;
