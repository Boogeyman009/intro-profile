import DynamicProfilePage from "@/components/DynamicProfilePage";
import ProfileJsonLd from "@/components/ProfileJsonLd";
import { getProfile } from "@/lib/profile";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const profile = await getProfile();

  return (
    <>
      <ProfileJsonLd />
      <DynamicProfilePage initialProfile={profile} />
    </>
  );
}
