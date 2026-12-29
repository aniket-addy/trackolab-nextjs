import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB } from "@/server/db/connect";
import { AdminUser } from "@/server/db/models";
import { requireAuth } from "@/server/auth/permissions";
import { logActivity } from "@/server/services/audit";

export async function GET() {
  const auth = await requireAuth("users:read");
  if (auth.error) return auth.error;

  try {
    await connectDB();
    const items = await AdminUser.find({})
      .select("-passwordHash -passwordResetToken -passwordResetExpires")
      .sort({ createdAt: -1 })
      .lean();
    return NextResponse.json({ items });
  } catch {
    return NextResponse.json({ error: "Failed to load users" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const auth = await requireAuth("users:write");
  if (auth.error) return auth.error;

  try {
    const body = await req.json();
    const { name, email, password, role } = body;
    if (!name || !email || !password || String(password).length < 8) {
      return NextResponse.json(
        { error: "Name, email, and password (min 8 chars) are required" },
        { status: 400 }
      );
    }

    await connectDB();
    const passwordHash = await bcrypt.hash(String(password), 12);
    const created = await AdminUser.create({
      name: String(name).trim(),
      email: String(email).toLowerCase().trim(),
      passwordHash,
      role: role || "editor",
      isActive: true,
    });

    await logActivity({
      session: auth.session,
      action: "CREATE_USER",
      module: "users",
      targetId: String(created._id),
      details: `${created.email} (${created.role})`,
      category: "auth",
    });

    return NextResponse.json(
      {
        item: {
          _id: created._id,
          name: created.name,
          email: created.email,
          role: created.role,
          isActive: created.isActive,
        },
      },
      { status: 201 }
    );
  } catch (err: any) {
    if (err?.code === 11000) {
      return NextResponse.json({ error: "Email already exists" }, { status: 409 });
    }
    return NextResponse.json({ error: err?.message || "Failed to create user" }, { status: 400 });
  }
}
