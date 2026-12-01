type StrengthGroupDef = {
  title: string;
  description: string;
  icon: string;
  color: string;
  items: string[];
};

const STRENGTH_GROUP_DEFS: {
  title: string;
  description: string;
  icon: string;
  color: string;
  keys: string[];
}[] = [
  {
    title: "Operations & supply chain",
    description:
      "Warehouse systems, live inventory, supplier bidding (RA/RFQ), and production support with full material traceability.",
    icon: "◫",
    color: "#4ab892",
    keys: [
      "Full Material Traceability",
      "Live Inventory Analytics",
      "Supplier Sourcing (RA & RFQ)",
      "Production Support",
    ],
  },
  {
    title: "Engineering & platform",
    description:
      "System design, Python/React delivery, APIs, AI agents, and CI/CD automation across cloud and on-prem.",
    icon: "⚡",
    color: "#4a8fd4",
    keys: [
      "System Design",
      "Python / React",
      "API Integration",
      "AI Agents",
      "CI/CD & Release Automation",
      "DevOps",
    ],
  },
  {
    title: "Leadership & delivery",
    description: "Leading engineers, client-facing releases, and steady Agile delivery from plan to production.",
    icon: "◈",
    color: "#9b7ed4",
    keys: ["Team Leadership", "Customer-Facing Delivery", "Agile Delivery"],
  },
];

const MORE_STRENGTHS_DESCRIPTION =
  "Additional themes that show up across roles — from automation to integration work.";

/** Group strengths into cards (unknown items land in a catch-all card). */
export function orderedStrengthGroups(strengths: string[]): StrengthGroupDef[] {
  const pool = new Set(strengths);
  const used = new Set<string>();
  const groups: StrengthGroupDef[] = [];

  for (const def of STRENGTH_GROUP_DEFS) {
    const items = def.keys.filter((k) => pool.has(k));
    items.forEach((k) => used.add(k));
    if (items.length) {
      groups.push({
        title: def.title,
        description: def.description,
        icon: def.icon,
        color: def.color,
        items,
      });
    }
  }

  const rest = strengths.filter((s) => !used.has(s));
  if (rest.length) {
    groups.push({
      title: "More strengths",
      description: MORE_STRENGTHS_DESCRIPTION,
      icon: "◇",
      color: "#d4a84a",
      items: rest,
    });
  }

  return groups;
}

export function getStrengthGroupMeta(title: string) {
  const found = STRENGTH_GROUP_DEFS.find((d) => d.title === title);
  if (found) return { icon: found.icon, color: found.color };
  return { icon: "◇", color: "#d4a84a" };
}