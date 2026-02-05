export interface Subscription {
  id: string;
  serviceName: string;
  cost: number;
  currency: string;
  frequency: 'monthly' | 'annual' | 'weekly' | 'one-time' | 'unknown';
  renewalDate: string | null;
  senderDomain: string;
  category: SubscriptionCategory;
  lastEmailDate: string;
  emailCount: number;
  confidence: number;
  status: 'active' | 'needs_review' | 'cancelled';
}

export type SubscriptionCategory =
  | 'streaming'
  | 'software'
  | 'fitness'
  | 'news'
  | 'gaming'
  | 'food'
  | 'shopping'
  | 'finance'
  | 'education'
  | 'utilities'
  | 'other';

export interface EmailMessage {
  id: string;
  threadId: string;
  subject: string;
  from: string;
  date: string;
  snippet: string;
  body?: string;
}

export interface ScanProgress {
  status: 'idle' | 'searching' | 'fetching' | 'parsing' | 'complete' | 'error';
  totalEmails: number;
  processedEmails: number;
  foundSubscriptions: number;
  currentStep: string;
  error?: string;
}

export interface ParsedSubscription {
  serviceName: string;
  cost: number | null;
  currency: string;
  frequency: 'monthly' | 'annual' | 'weekly' | 'one-time' | 'unknown';
  renewalDate: string | null;
  senderDomain: string;
  category: SubscriptionCategory;
  confidence: number;
}

export interface DashboardStats {
  totalMonthly: number;
  totalAnnual: number;
  subscriptionCount: number;
  categoryCounts: Record<SubscriptionCategory, number>;
}
