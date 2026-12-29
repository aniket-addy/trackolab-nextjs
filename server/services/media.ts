import { v2 as cloudinary } from "cloudinary";
import fs from "fs/promises";
import path from "path";
import crypto from "crypto";

const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/svg+xml",
  "video/mp4",
  "video/webm",
  "application/pdf",
]);

const MAX_FILE_SIZE_BYTES = 15 * 1024 * 1024; // 15 MB

export function isCloudinaryConfigured(): boolean {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
  );
}

export interface UploadResult {
  url: string;
  publicId: string;
  provider: "cloudinary" | "local";
  width: number;
  height: number;
  sizeBytes: number;
  mimeType: string;
}

export async function uploadMediaBuffer(
  buffer: Buffer,
  filename: string,
  mimeType: string,
  folder = "trackolab"
): Promise<UploadResult> {
  if (!ALLOWED_MIME_TYPES.has(mimeType)) {
    throw new Error(`File type '${mimeType}' is not allowed.`);
  }
  if (buffer.length > MAX_FILE_SIZE_BYTES) {
    throw new Error("File size exceeds the 15 MB limit.");
  }

  if (isCloudinaryConfigured()) {
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
      secure: true,
    });

    const resourceType = mimeType.startsWith("video/")
      ? "video"
      : mimeType === "application/pdf"
      ? "raw"
      : "image";

    const result = await new Promise<any>((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder,
          resource_type: resourceType,
          use_filename: true,
          unique_filename: true,
        },
        (error, res) => {
          if (error || !res) reject(error || new Error("Cloudinary upload failed"));
          else resolve(res);
        }
      );
      stream.end(buffer);
    });

    return {
      url: result.secure_url,
      publicId: result.public_id,
      provider: "cloudinary",
      width: result.width || 0,
      height: result.height || 0,
      sizeBytes: result.bytes || buffer.length,
      mimeType,
    };
  }

  // Local fallback for development (public/uploads)
  const ext = path.extname(filename).replace(/[^a-zA-Z0-9.]/g, "") || ".bin";
  const safeName = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}${ext}`;
  const uploadsDir = path.join(process.cwd(), "public", "uploads");
  await fs.mkdir(uploadsDir, { recursive: true });
  await fs.writeFile(path.join(uploadsDir, safeName), buffer);

  return {
    url: `/uploads/${safeName}`,
    publicId: safeName,
    provider: "local",
    width: 0,
    height: 0,
    sizeBytes: buffer.length,
    mimeType,
  };
}
