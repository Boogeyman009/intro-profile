import fs from "fs/promises";
import path from "path";
import { NextRequest, NextResponse } from "next/server";
import { getProfile, saveProfile } from "@/lib/profile";

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const MAX_SIZE = 5 * 1024 * 1024;

const EXT_BY_TYPE: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};

async function writeProfilePhoto(bytes: ArrayBuffer, mime: string): Promise<string> {
  const ext = EXT_BY_TYPE[mime] ?? "jpg";
  const filename = `profile-photo.${ext}`;
  const publicDir = path.join(process.cwd(), "public");
  await fs.mkdir(publicDir, { recursive: true });
  await fs.writeFile(path.join(publicDir, filename), Buffer.from(bytes));
  return `/${filename}`;
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("photo") as File | null;

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    if (!ALLOWED_TYPES.includes(file.type)) {
      return NextResponse.json({ error: "Only JPEG, PNG, WebP, and GIF allowed" }, { status: 400 });
    }

    if (file.size > MAX_SIZE) {
      return NextResponse.json({ error: "File must be under 5MB" }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const photo = await writeProfilePhoto(bytes, file.type);

    const profile = await getProfile();
    const photoUrl = "/api/photo";
    profile.photo = photoUrl;
    await saveProfile(profile);

    return NextResponse.json({ success: true, photo: photoUrl });
  } catch {
    return NextResponse.json({ error: "Upload failed" }, { status: 500 });
  }
}

export async function DELETE() {
  try {
    const profile = await getProfile();
    profile.photo = "";
    await saveProfile(profile);

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Failed to remove photo" }, { status: 500 });
  }
}
