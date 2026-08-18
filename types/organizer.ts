export interface OrganizerProfile {
  userId: string;
  organizationName: string;
  contactEmail: string;
  contactPhone: string;
  city: string;
  bio: string;
  logoUrl?: string;
  coverUrl?: string;
  website?: string;
  socialLinks?: {
    instagram?: string;
    facebook?: string;
    twitter?: string;
    linkedin?: string;
  };
  verified: boolean;
  totalEventsHosted?: number;
  totalTicketsSold?: number;
  totalRevenue?: number;
  createdAt: string;
  updatedAt?: string;
}
