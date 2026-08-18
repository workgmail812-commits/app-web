export type UserRole = 'attendee' | 'organizer' | 'admin';

export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  phone?: string;
  city?: string;
  bio?: string;
  avatarUrl?: string;
  createdAt: string;
  updatedAt?: string;
  savedEvents?: Record<string, boolean>;
  notificationPreferences?: {
    emailUpdates: boolean;
    smsAlerts: boolean;
    eventReminders: boolean;
    promotionalOffers: boolean;
  };
}
