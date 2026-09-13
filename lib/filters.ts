/**
 * Maps the 10 UX filter labels to the real DB event categories
 * (see EVENT_CATEGORIES in lib/types.ts + seeded data). Pure additive mapping —
 * unknown categories fall through to exact match so admin-created categories
 * keep working.
 */
export const FILTER_TO_CATEGORIES: Record<string, string[]> = {
  All: [],
  Workshops: ["Technical Workshops"],
  Hackathons: ["Hackathons"],
  Coding: ["Coding & Problem Solving"],
  AI: ["AI & Developer Tools"],
  "Tech Talks": ["Tech Talks", "Senior-Junior Tech Talks"],
  Career: ["Career & Placement", "LinkedIn & GitHub"],
  Gaming: ["Gaming & E-Sports"],
  "IQ / Logic": ["IQ / Logical Thinking"],
  "Social Impact": ["Social Impact", "Community Events"],
};

export function categoriesForFilter(filter: string): string[] {
  if (!filter || filter === "All") return [];
  if (FILTER_TO_CATEGORIES[filter]) return FILTER_TO_CATEGORIES[filter];
  return [filter];
}

export function matchesFilter(category: string, filter: string): boolean {
  const cats = categoriesForFilter(filter);
  if (cats.length === 0) return true;
  const c = (category || "").toLowerCase();
  return cats.some((k) => k.toLowerCase() === c);
}
