import { getData, setData, updateData } from "@/lib/firebase/database";
import { AppNotification } from "@/types/notification";

export async function createNotification(params: {
  userId: string;
  title: string;
  message: string;
  type: AppNotification['type'];
  link?: string;
}): Promise<AppNotification> {
  const id = `notif_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
  const notification: AppNotification = {
    id,
    userId: params.userId,
    title: params.title,
    message: params.message,
    type: params.type,
    read: false,
    link: params.link,
    createdAt: new Date().toISOString(),
  };

  try {
    await setData(`notifications/${params.userId}/${id}`, notification);
  } catch (error) {
    console.warn("Failed to write notification to database:", error);
  }

  return notification;
}

export async function getUserNotifications(userId: string): Promise<AppNotification[]> {
  try {
    const raw = await getData<Record<string, AppNotification>>(`notifications/${userId}`);
    if (!raw) return [];
    return Object.values(raw).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  } catch (error) {
    console.warn(`Failed to fetch notifications for ${userId}:`, error);
    return [];
  }
}

export async function markNotificationAsRead(userId: string, notificationId: string): Promise<void> {
  try {
    await updateData(`notifications/${userId}/${notificationId}`, { read: true });
  } catch (error) {
    console.warn("Failed to mark notification read:", error);
  }
}

export async function markAllNotificationsAsRead(userId: string): Promise<void> {
  try {
    const raw = await getData<Record<string, AppNotification>>(`notifications/${userId}`);
    if (!raw) return;
    const updates: Record<string, unknown> = {};
    Object.keys(raw).forEach(key => {
      updates[`notifications/${userId}/${key}/read`] = true;
    });
    await updateData('', updates);
  } catch (error) {
    console.warn("Failed to mark all notifications read:", error);
  }
}
