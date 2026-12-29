import { NextResponse } from "next/server";
import { connectDB } from "@/server/db/connect";
import { Media } from "@/server/db/models";
import { requireAuth } from "@/server/auth/permissions";
import { uploadMediaBuffer } from "@/server/services/media";
import { logActivity } from "@/server/services/audit";

export async function POST(req: Request) {
  const auth = await requireAuth("media:write");
  if (auth.error) return auth.error;

  try {
    const formData = await req.formData();
    const file = formData.get("file");
    const folder = String(formData.get("folder") || "general");
    const altText = String(formData.get("altText") || "");

    if (!file || !(file instanceof File)) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const uploaded = await uploadMediaBuffer(buffer, file.name, file.type, `trackolab/${folder}`);

    await connectDB();
    const record = await Media.create({
      name: file.name,
      url: uploaded.url,
      publicId: uploaded.publicId,
      provider: uploaded.provider,
      mimeType: uploaded.mimeType,
      sizeBytes: uploaded.sizeBytes,
      width: uploaded.width,
      height: uploaded.height,
      folder,
      altText,
      uploadedBy: auth.session.userId,
    });

    await logActivity({
      session: auth.session,
      action: "UPLOAD_MEDIA",
      module: "media",
      targetId: String(record._id),
      details: file.name,
    });

    return NextResponse.json({ item: record }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || "Upload failed" }, { status: 400 });
  }
}
