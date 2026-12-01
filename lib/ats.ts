/** ATS-relevant terms — matched in visible copy only, styled subtly */
export const ATS_KEYWORDS = [
  "Software Developer",
  "Software Engineer",
  "Backend Engineering",
  "System Design",
  "Team Leadership",
  "Incident Management",
  "Production Support",
  "Engineering Manager",
  "Backend Developer",
  "Warehouse Management System",
  "Warehouse Management",
  "Release Management",
  "Next.js",
  "Node.js",
  "Agile/Scrum",
  "DevOps",
  "API Integration",
  "Incident Management",
  "Requirement analysis",
  "REST APIs",
  "API development",
  "Scalable architecture",
  "Database optimization",
  "Python/Flask",
  "React/Python",
  "PostgreSQL",
  "Microsoft Azure",
  "AWS (EC2, S3)",
  "CI/CD",
  "Harness IDP",
  "Harness",
  "Kubernetes",
  "Docker",
  "Python",
  "Flask",
  "Django",
  "React",
  "JavaScript",
  "TypeScript",
  "SQL",
  "MySQL",
  "MongoDB",
  "AWS",
  "Azure",
  "Agile",
  "Scrum",
  "AI agents",
  "AI Agents",
  "WMS",
  "RFQ",
] as const;

const ESCAPED = [...ATS_KEYWORDS]
  .sort((a, b) => b.length - a.length)
  .map((term) => term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));

const ATS_REGEX = new RegExp(`\\b(?:${ESCAPED.join("|")})\\b`, "gi");

export function isAtsKeyword(term: string): boolean {
  const lower = term.toLowerCase();
  return ATS_KEYWORDS.some((k) => k.toLowerCase() === lower);
}

export function segmentAtsText(text: string): { text: string; highlight: boolean }[] {
  if (!text) return [];
  const parts: { text: string; highlight: boolean }[] = [];
  let lastIndex = 0;
  const re = new RegExp(ATS_REGEX.source, "gi");
  let match: RegExpExecArray | null;

  while ((match = re.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push({ text: text.slice(lastIndex, match.index), highlight: false });
    }
    parts.push({ text: match[0], highlight: true });
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < text.length) {
    parts.push({ text: text.slice(lastIndex), highlight: false });
  }

  return parts.length ? parts : [{ text, highlight: false }];
}