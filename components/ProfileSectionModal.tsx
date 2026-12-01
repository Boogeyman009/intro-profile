"use client";

import { useEffect, type CSSProperties } from "react";
import { Profile } from "@/lib/profile";
import { isAtsKeyword } from "@/lib/ats";
import { getSkillCategoryMeta, orderedSkillGroups } from "@/lib/skillGroups";
import { getStrengthGroupMeta, orderedStrengthGroups } from "@/lib/strengthGroups";
import AtsText from "./AtsText";

export const SECTION_FEATURED = [
  {
    id: "wms",
    title: "Warehouse Management System",
    label: "Operations",
    meta: "Waaree Autonova · Current",
    points: [
      "Material tracking and shop-floor scanning for WMS workflows",
      "Warehouse visibility and RM outward workflows",
      "QR-based digitization for raw and finished goods",
    ],
  },
  {
    id: "inventory",
    title: "Live Inventory & Analysis Portal",
    label: "Analytics",
    meta: "200+ users · Organization-wide",
    points: [
      "Full traceability of raw material and finished goods",
      "Real-time reports replacing multi-hour manual work",
      "Delivered with AI agents in a short cycle",
    ],
  },
  {
    id: "supplier",
    title: "Supplier Front",
    label: "Sourcing",
    meta: "Offshore + domestic suppliers",
    points: [
      "Supplier bidding for reverse auctions (RA)",
      "RFQ workflows on a shared portal",
      "Client-facing sourcing and procurement support",
    ],
  },
  {
    id: "cicd",
    title: "Release Management & CI/CD",
    label: "Platform",
    meta: "Genpact · Harness IDP",
    points: [
      "React/Python release-management portal",
      "Automated deployments with Harness CI/CD",
      "Release cycle −25%, deployment time −40%",
    ],
  },
];

export const SECTION_LABS = [
  {
    id: "myphone",
    title: "MyPhone",
    url: "https://myphone.tudlabs.com",
    label: "Product · Fun",
    summary:
      "A virtual phone in the browser with classic childhood games — Snake, car race, tanks, bike race, spaceship, and more.",
    points: [
      "PIN unlock and home-screen app launcher",
      "Built-in classic games and playable mini-apps",
      "Live at myphone.tudlabs.com",
    ],
  },
  {
    id: "howru",
    title: "HowRU",
    url: "https://howru.tudlabs.com",
    label: "Ops · Monitoring",
    summary:
      "Website health monitor with Cloudflare traffic and threat signals — spot issues and push fixes faster.",
    points: [
      "Cloudflare traffic and threat visibility",
      "Domain and website health monitoring",
      "Live at howru.tudlabs.com",
    ],
  },
];

export type SectionId = "experience" | "websites" | "skills" | "strengths" | "education" | "contact";

function linkedinLabel(url: string) {
  return url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "") || "LinkedIn";
}

export function ProfileSectionModal({
  profile,
  section,
  title,
  onClose,
}: {
  profile: Profile;
  section: SectionId;
  title: string;
  onClose: () => void;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  return (
    <div className="card-deck-modal card-deck-modal--page" role="dialog" aria-modal="true" aria-labelledby="card-deck-modal-title">
      <div className="card-deck-modal__panel">
        <header className="card-deck-modal__head">
          <h2 id="card-deck-modal-title">{title}</h2>
          <button type="button" className="card-deck-modal__close" onClick={onClose}>
            ← Back
          </button>
        </header>
        <div className="card-deck-modal__body">
          {section === "experience" && (
            <div className="bento-exp-list">
              {profile.experience.map((job) => (
                <div key={job.id} className="bento-exp-item">
                  <h3>
                    <AtsText text={job.role} />
                  </h3>
                  <p className="bento-exp-meta">
                    {job.company} <span>· {job.period}</span>
                  </p>
                  {job.highlights?.length > 0 && (
                    <ul className="bento-exp-highlights">
                      {job.highlights.map((item, i) => (
                        <li key={i}>
                          <AtsText text={item} />
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          )}

          {section === "websites" && (
            <div className="card-deck-modal__split">
              <div className="card-deck-modal__sub">
                <h3 className="bento-section-label">Selected work</h3>
                {SECTION_FEATURED.map((item) => (
                  <article key={item.id} className="card-deck-modal__block">
                    <div className="bento-work-meta">
                      <span>{item.label}</span>
                      <span>{item.meta}</span>
                    </div>
                    <h4>
                      <AtsText text={item.title} />
                    </h4>
                    <ul className="bento-work-points">
                      {item.points.map((point) => (
                        <li key={point}>
                          <AtsText text={point} />
                        </li>
                      ))}
                    </ul>
                  </article>
                ))}
              </div>
              <div className="card-deck-modal__sub" id="labs">
                <h3 className="bento-section-label">Live labs (tudlabs.com)</h3>
                {SECTION_LABS.map((lab) => (
                  <a
                    key={lab.id}
                    href={lab.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="card-deck-modal__lab"
                  >
                    <span className="bento-work-meta">
                      <span>{lab.label}</span>
                      <span>{lab.url.replace(/^https?:\/\//, "")} ↗</span>
                    </span>
                    <h4>{lab.title}</h4>
                    <p className="bento-lab-summary">{lab.summary}</p>
                    <ul className="bento-work-points">
                      {lab.points.map((point) => (
                        <li key={point}>{point}</li>
                      ))}
                    </ul>
                  </a>
                ))}
              </div>
            </div>
          )}

          {section === "skills" && (
            <div className="bento-skills-layout">
              {profile.keywords && profile.keywords.length > 0 && (
                <section className="bento-skill-keywords" aria-labelledby="bento-skill-keywords-title">
                  <h3 id="bento-skill-keywords-title" className="bento-section-label">
                    Core competencies
                  </h3>
                  <div className="bento-skill-wrap">
                    {profile.keywords.map((term) => (
                      <span key={term} className={`bento-skill ${isAtsKeyword(term) ? "bento-skill--key" : ""}`}>
                        {term}
                      </span>
                    ))}
                  </div>
                </section>
              )}
              <section className="bento-skill-catalog" aria-labelledby="bento-skill-catalog-title">
                <h3 id="bento-skill-catalog-title" className="bento-section-label">
                  By domain
                </h3>
                <div className="bento-skill-groups">
                  {orderedSkillGroups(profile.skills).map(([group, items]) => {
                    const meta = getSkillCategoryMeta(group);
                    return (
                      <article
                        key={group}
                        className="bento-skill-group"
                        style={{ "--skill-accent": meta.color } as CSSProperties}
                      >
                        <header className="bento-skill-group__head">
                          <span className="bento-skill-group__icon" aria-hidden>
                            {meta.icon}
                          </span>
                          <h4 className="bento-skill-group__title">{group}</h4>
                          <span className="bento-skill-group__count">{items.length}</span>
                        </header>
                        <div className="bento-skill-wrap">
                          {items.map((skill) => (
                            <span key={skill} className={`bento-skill ${isAtsKeyword(skill) ? "bento-skill--key" : ""}`}>
                              {skill}
                            </span>
                          ))}
                        </div>
                      </article>
                    );
                  })}
                </div>
              </section>
            </div>
          )}

          {section === "strengths" && (
            <section className="bento-strength-catalog" aria-labelledby="bento-strength-catalog-title">
              {profile.summary && (
                <p className="bento-section-intro">
                  <AtsText text={profile.summary} />
                </p>
              )}
              <h3 id="bento-strength-catalog-title" className="bento-section-label">
                By focus area
              </h3>
              <div className="bento-skill-groups bento-strength-groups">
                {orderedStrengthGroups(profile.strengths).map((group) => {
                  const meta = getStrengthGroupMeta(group.title);
                  return (
                    <article
                      key={group.title}
                      className="bento-skill-group bento-strength-group"
                      style={{ "--skill-accent": meta.color } as CSSProperties}
                    >
                      <header className="bento-skill-group__head">
                        <span className="bento-skill-group__icon" aria-hidden>
                          {group.icon}
                        </span>
                        <h4 className="bento-skill-group__title">{group.title}</h4>
                        <span className="bento-skill-group__count">{group.items.length}</span>
                      </header>
                      <p className="bento-skill-group__desc">{group.description}</p>
                      <div className="bento-skill-wrap">
                        {group.items.map((item) => (
                          <span
                            key={item}
                            className={`bento-skill ${isAtsKeyword(item) ? "bento-skill--key" : ""}`}
                          >
                            <AtsText text={item} />
                          </span>
                        ))}
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          )}

          {section === "education" && (
            <div className="bento-edu-list">
              {profile.education.map((edu) => (
                <div key={edu.id} className="bento-edu-item">
                  <div className="bento-edu-top">
                    <div>
                      <h3>{edu.degree}</h3>
                      <p className="bento-exp-meta">{edu.institution}</p>
                      {edu.details && <p className="bento-edu-details">{edu.details}</p>}
                    </div>
                    <span className="bento-edu-year">{edu.year}</span>
                  </div>
                  {edu.highlights && edu.highlights.length > 0 && (
                    <ul className="bento-exp-highlights">
                      {edu.highlights.map((item, i) => (
                        <li key={i}>
                          <AtsText text={item} />
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          )}

          {section === "contact" && (
            <div className="card-deck-modal__contact">
              <p className="bento-cta-kicker">
                Open to backend engineering, system design, CI/CD, and engineering leadership roles.
              </p>
              <div className="bento-cta-details card-deck-modal__contact-links">
                <a href={`mailto:${profile.email}`}>{profile.email}</a>
                <a href={`tel:${profile.phone.replace(/\s/g, "")}`}>{profile.phone}</a>
                <span>{profile.location}</span>
                {profile.linkedin && (
                  <a href={profile.linkedin} target="_blank" rel="noopener noreferrer">
                    {linkedinLabel(profile.linkedin)}
                  </a>
                )}
              </div>
              <a href={`mailto:${profile.email}`} className="bento-btn">
                Email me
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}