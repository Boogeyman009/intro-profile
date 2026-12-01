import { getProfile } from "@/lib/profile";

export default async function ProfileJsonLd() {
  const profile = await getProfile();
  const skillList = Object.values(profile.skills).flat();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.name,
    jobTitle: profile.title,
    email: profile.email,
    telephone: profile.phone,
    address: profile.location,
    url: "https://myresume.tudlabs.com",
    sameAs: [profile.linkedin].filter(Boolean),
    description: profile.summary,
    knowsAbout: Array.from(new Set([...(profile.keywords ?? []), ...skillList])),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}