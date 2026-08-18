export type ReportTargetType = 'event' | 'user' | 'organizer' | 'ticket';
export type ReportStatus = 'pending' | 'reviewed' | 'resolved' | 'dismissed';

export interface PlatformReport {
  id: string;
  targetType: ReportTargetType;
  targetId: string;
  targetTitle: string;
  reason: string;
  details: string;
  reporterId: string;
  reporterEmail: string;
  status: ReportStatus;
  adminNotes?: string;
  createdAt: string;
  resolvedAt?: string;
}
