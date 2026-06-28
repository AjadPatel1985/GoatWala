import api from "@/api/axios";
import { ENDPOINTS } from "@/constants/api";

export type NotificationAudience = "all_users" | "selected_users" | "subscribers";

export interface SendNotificationEmailPayload {
  audience: NotificationAudience;
  userIds?: string[];
  subject: string;
  message: string;
}

export interface SendNotificationEmailResult {
  audience: NotificationAudience;
  attempted: number;
  sent: number;
  failedCount: number;
  failed: { email: string; error: string }[];
  skippedInactive?: number;
}

export async function sendNotificationEmail(
  payload: SendNotificationEmailPayload,
): Promise<SendNotificationEmailResult> {
  const res = await api.post(ENDPOINTS.notifications.sendEmail, {
    audience: payload.audience,
    ...(payload.audience === "selected_users" && payload.userIds?.length
      ? { userIds: payload.userIds }
      : {}),
    subject: payload.subject,
    message: payload.message,
  });
  const body = res.data as { data?: SendNotificationEmailResult };
  const data = body.data;
  if (!data || typeof data.sent !== "number") {
    throw new Error("Invalid response from server.");
  }
  return data;
}
