export type NotificationType = 'ticket' | 'order' | 'event' | 'system' | 'sales';

export interface AppNotification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: NotificationType;
  read: boolean;
  link?: string;
  createdAt: string;
}
