import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB } from "@/server/db/connect";
import { AdminUser } from "@/server/db/models";
import { createSessionToken, setSessionCookie } from "@/server/auth/session";
import { ROLE_PERMISSIONS } from "@/server/auth/permissions";
import { loginSchema } from "@/server/validation/schemas";
import { checkRateLimit, getClientIp } from "@/server/security/rateLimit";
import { logActivity } from "@/server/services/audit";

export async function POST(req: Request) {
  const ip = getClientIp(req);
  const rl = checkRateLimit(`login:${ip}`, 10, 60_000 * 5);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many login attempts. Please wait a few minutes." },
      { status: 429 }
    );
  }

  try {
    const body = await req.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid credentials" },
        { status: 400 }
      );
    }

    await connectDB();
    const email = parsed.data.email.toLowerCase().trim();
    const user = await AdminUser.findOne({ email });

    if (!user || !user.isActive) {
      await logActivity({
        userEmail: email,
        action: "LOGIN_FAILED",
        module: "auth",
        details: "Unknown or inactive account",
        ipAddress: ip,
        category: "auth",
      });
      return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
    }

    const match = await bcrypt.compare(parsed.data.password, user.passwordHash);
    if (!match) {
      await logActivity({
        userEmail: email,
        action: "LOGIN_FAILED",
        module: "auth",
        details: "Incorrect password",
        ipAddress: ip,
        category: "auth",
      });
      return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
    }

    user.lastLoginAt = new Date();
    await user.save();

    const role = user.role as keyof typeof ROLE_PERMISSIONS;
    const permissions = Array.from(
      new Set([...(ROLE_PERMISSIONS[role] || []), ...(user.customPermissions || [])])
    );

    const token = await createSessionToken({
      userId: String(user._id),
      email: user.email,
      name: user.name,
      role,
      permissions,
    });
    await setSessionCookie(token);

    await logActivity({
      userEmail: user.email,
      action: "LOGIN_SUCCESS",
      module: "auth",
      targetId: String(user._id),
      ipAddress: ip,
      category: "auth",
    });

    return NextResponse.json({
      user: {
        id: String(user._id),
        name: user.name,
        email: user.email,
        role: user.role,
        permissions,
      },
    });
  } catch (err) {
    console.error("Login error:", err);
    return NextResponse.json(
      { error: "Unable to sign in. Verify database configuration." },
      { status: 500 }
    );
  }
}
