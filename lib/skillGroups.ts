/** Display order for skill categories (matches resume structure). */
export const SKILL_CATEGORY_ORDER = [
  "Programming & Frameworks",
  "Backend & System Design",
  "Cloud, DevOps & AI",
  "Databases",
  "Tools & Practices",
] as const;

export const SKILL_CATEGORY_META: Record<string, { icon: string; color: string }> = {
  "Programming & Frameworks": { icon: "⌨", color: "#4a8fd4" },
  "Backend & System Design": { icon: "⚡", color: "#22d3ee" },
  "Cloud, DevOps & AI": { icon: "☁", color: "#9b7ed4" },
  Databases: { icon: "◫", color: "#4ab892" },
  "Tools & Practices": { icon: "◈", color: "#d4a84a" },
};

export function getSkillCategoryMeta(category: string) {
  return SKILL_CATEGORY_META[category] ?? { icon: "◆", color: "#8ba4c4" };
}

export function orderedSkillGroups(skills: Record<string, string[]>): [string, string[]][] {
  const seen = new Set<string>();
  const out: [string, string[]][] = [];

  for (const key of SKILL_CATEGORY_ORDER) {
    const items = skills[key];
    if (items?.length) {
      seen.add(key);
      out.push([key, items]);
    }
  }

  for (const [key, items] of Object.entries(skills)) {
    if (seen.has(key) || !items.length) continue;
    out.push([key, items]);
  }

  return out;
}