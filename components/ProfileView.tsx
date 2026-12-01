"use client";

import { useEffect, useState } from "react";
import { Profile } from "@/lib/profile";
import AtsText from "./AtsText";
import PhotoUpload from "./PhotoUpload";
import ProfileCardDeck from "./ProfileCardDeck";

function linkedinLabel(url: string) {
  return url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "") || "LinkedIn";
}

function getInitials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export default function ProfileView({
  profile,
  layout = "default",
  editablePhoto = false,
  onPhotoChange,
}: {
  profile: Profile;
  layout?: "default" | "ad";
  editablePhoto?: boolean;
  onPhotoChange?: (photo: string) => void;
}) {
  const [photoError, setPhotoError] = useState(false);
  const showPhoto = profile.photo && !photoError;

  useEffect(() => {
    setPhotoError(false);
  }, [profile.photo]);

  return (
    <>
      <div className="bento-photo-corner">
        {editablePhoto && onPhotoChange ? (
          <PhotoUpload
            photo={profile.photo}
            name={profile.name}
            onPhotoChange={(photo) => {
              setPhotoError(false);
              onPhotoChange(photo);
            }}
            variant="compact"
            fill
          />
        ) : showPhoto ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={profile.photo}
            alt={profile.name}
            className="bento-photo-corner__img"
            onError={() => setPhotoError(true)}
          />
        ) : (
          <div className="bento-photo-corner__fallback">{getInitials(profile.name)}</div>
        )}
      </div>

      <div className={`bento bento--centered ${layout === "ad" ? "bento--ad" : ""}`}>
        <header className="bento-hero" id="home">
          <h1 className="bento-name bento-hero__name">{profile.name}</h1>
          <p className="bento-title bento-hero__title">
            <AtsText text={profile.title} />
          </p>
          <div className="bento-hero__meta">
            <span className="bento-pill bento-pill--muted">{profile.location}</span>
          </div>
        </header>

        <ProfileCardDeck profile={profile} />

        {profile.stats && profile.stats.length > 0 && (
          <div className="bento-stats bento-stats--center bento-stats--home">
            {profile.stats.map((stat) => (
              <div key={stat.id} className="bento-stat">
                <strong>
                  {stat.prefix}
                  {stat.value}
                  {stat.suffix}
                </strong>
                <span>{stat.label}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      <footer className="bento-contact-footer" id="contact">
        <div className="bento-contact-footer__inner">
          <h2 className="bento-section-label">Contact</h2>
          <div className="bento-contact-footer__links">
            <a href={`mailto:${profile.email}`}>{profile.email}</a>
            <a href={`tel:${profile.phone.replace(/\s/g, "")}`}>{profile.phone}</a>
            <span>{profile.location}</span>
            {profile.linkedin && (
              <a href={profile.linkedin} target="_blank" rel="noopener noreferrer">
                {linkedinLabel(profile.linkedin)}
              </a>
            )}
          </div>
          <a href={`mailto:${profile.email}`} className="bento-btn bento-contact-footer__cta">
            Email me
          </a>
        </div>
      </footer>
    </>
  );
}