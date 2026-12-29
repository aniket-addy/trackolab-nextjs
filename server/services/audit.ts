import { ActivityLog } from "@/server/db/models";
import { SessionPayload } from "@/server/auth/session";

export interface LogParams {
  session?: SessionPayload | null;
  userEmail?: string;
  action: string;
  module: string;
  targetId?: string;
  details?: string;
  ipAddress?: string;
  category?: "auth" | "content" | "lead" | "payment" | "settings" | "backup" | "system";
}

export async function logActivity(params: LogParams): Promise<void> {
  try {
    await ActivityLog.create({
      userId: params.session?.userId || undefined,
      userEmail: params.session?.email || params.userEmail || "system",
      action: params.action,
      module: params.module,
      targetId: params.targetId || "",
      details: params.details || "",
      ipAddress: params.ipAddress || "",
      category: params.category || "content",
    });
  } catch (err) {
    console.error("Failed to record activity log:", err);
  }
}
