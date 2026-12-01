"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useProfile } from "@/hooks/useProfile";
import type { Profile } from "@/lib/profile";
import { useTheme } from "./ThemeProvider";
import ExportPdfButton from "./ExportPdfButton";
import ProfileView from "./ProfileView";

export default function DynamicProfilePage({
  initialProfile,
}: {
  initialProfile?: Profile;
}) {
  const { profile, loading, refresh } = useProfile(initialProfile);
  const { setTheme } = useTheme();

  useEffect(() => {
    setTheme("dark");
  }, [setTheme]);

  if (loading && !profile) {
    return (
      <div className="loading-screen bento-loading">
        <div className="loading-spinner" />
        <p>Loading profile...</p>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="loading-screen bento-loading">
        <p>Could not load profile.</p>
        <button className="btn btn-primary" onClick={refresh}>
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="bento-page">
      <nav className="bento-nav">
        <Link href="/#home" className="bento-brand">
          {profile.name}
        </Link>
        <div className="bento-nav-links">
          <a href="#home">Home</a>
          <a href="#experience">Experience</a>
          <a href="#work">Work</a>
          <a href="#skills">Skills</a>
          <a href="#strengths">Strengths</a>
          <a href="#education">Education</a>
        </div>
        <div className="bento-nav-end">
          <a href="#contact" className="bento-nav-contact">
            Contact
          </a>
          <ExportPdfButton profile={profile} className="bento-btn bento-nav-cv" label="Download CV" />
          <Link href="/admin" className="bento-nav-edit">
            Edit
          </Link>
        </div>
      </nav>

      <main>
        <ProfileView profile={profile} />
      </main>
    </div>
  );
}
