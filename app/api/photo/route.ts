import fs from "fs/promises";
import path from "path";
import { NextResponse } from "next/server";
import { getProfile } from "@/lib/profile";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const PHOTO_FILES = ["profile-photo.png", "profile-photo.jpg", "profile-photo.webp", "profile-photo.gif"];

const MIME: Record<string, string> = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
};

async function fileFromPublic(): Promise<{ bytes: Buffer; type: string } | null> {
  const publicDir = path.join(process.cwd(), "public");
  for (const name of PHOTO_FILES) {
    const filePath = path.join(publicDir, name);
    try {
      const bytes = await fs.readFile(filePath);
      const ext = path.extname(name).toLowerCase();
      return { bytes: Buffer.from(bytes), type: MIME[ext] ?? "application/octet-stream" };
    } catch {
      continue;
    }
  }
  return null;
}

function fromDataUrl(photo: string): { bytes: Buffer; type: string } | null {
  const match = photo.match(/^data:(image\/[\w+.-]+);base64,([\s\S]+)$/);
  if (!match) return null;
  return { bytes: Buffer.from(match[2], "base64"), type: match[1] };
}

export async function GET() {
  const file = await fileFromPublic();
  if (file) {
    return new NextResponse(new Uint8Array(file.bytes), {
      headers: {
        "Content-Type": file.type,
        "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800",
      },
    });
  }

  try {
    const profile = await getProfile();
    const embedded = profile.photo ? fromDataUrl(profile.photo) : null;
    if (embedded) {
      return new NextResponse(new Uint8Array(embedded.bytes), {
        headers: {
          "Content-Type": embedded.type,
          "Cache-Control": "public, max-age=3600",
        },
      });
    }
  } catch {
    /* ignore */
  }

  return NextResponse.json({ error: "Photo not found" }, { status: 404 });
}