"use client";

import { getSkillCategoryMeta, orderedSkillGroups } from "@/lib/skillGroups";

export default function SkillExplorer({ skills }: { skills: Record<string, string[]> }) {
  const groups = orderedSkillGroups(skills);

  return (
    <div className="skills-bento">
      {groups.map(([category, items], catIndex) => {
        const { icon, color } = getSkillCategoryMeta(category);

        return (
          <div
            key={category}
            className="skill-card"
            style={
              {
                "--skill-accent": color,
                animationDelay: `${catIndex * 80}ms`,
              } as React.CSSProperties
            }
          >
            <div className="skill-card-header">
              <span className="skill-card-icon">{icon}</span>
              <h4 className="skill-card-title">{category}</h4>
              <span className="skill-card-count">{items.length}</span>
            </div>

            <div className="skill-card-body">
              {items.map((skill, i) => (
                <span
                  key={skill}
                  className="skill-chip"
                  style={{ animationDelay: `${catIndex * 80 + i * 40}ms` }}
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
