'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect, useState, useCallback } from 'react';
import { Subscription, ScanProgress, SubscriptionCategory, EmailMessage } from '@/types/subscription';
import { ScanProgress as ScanProgressComponent } from '@/components/ScanProgress';
import { StatsSummary } from '@/components/StatsSummary';
import { CategoryGroup } from '@/components/CategoryGroup';
import { RefreshCw, Download, Filter, SortDesc } from 'lucide-react';

type SortOption = 'cost' | 'date' | 'name';
type FilterOption = 'all' | 'active' | 'review';

export default function Dashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [progress, setProgress] = useState<ScanProgress>({
    status: 'idle',
    totalEmails: 0,
    processedEmails: 0,
    foundSubscriptions: 0,
    currentStep: 'Ready to scan',
  });
  const [sortBy, setSortBy] = useState<SortOption>('cost');
  const [filterBy, setFilterBy] = useState<FilterOption>('all');
  const [hasScanned, setHasScanned] = useState(false);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/');
    }
  }, [status, router]);

  const startScan = useCallback(async () => {
    if (!session?.accessToken) return;

    setProgress({
      status: 'searching',
      totalEmails: 0,
      processedEmails: 0,
      foundSubscriptions: 0,
      currentStep: 'Searching for subscription emails...',
    });

    try {
      // Step 1: Scan Gmail for emails
      const scanResponse = await fetch('/api/scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ maxEmails: 200 }),
      });

      if (!scanResponse.ok) {
        const error = await scanResponse.json();
        throw new Error(error.error || 'Failed to scan emails');
      }

      const scanData = await scanResponse.json();
      const emails: EmailMessage[] = scanData.emails;

      if (emails.length === 0) {
        setProgress({
          status: 'complete',
          totalEmails: 0,
          processedEmails: 0,
          foundSubscriptions: 0,
          currentStep: 'No subscription emails found',
        });
        setHasScanned(true);
        return;
      }

      setProgress({
        status: 'parsing',
        totalEmails: emails.length,
        processedEmails: 0,
        foundSubscriptions: 0,
        currentStep: `Analyzing ${emails.length} emails with AI...`,
      });

      // Step 2: Parse emails with Claude API
      // Process in batches to show progress
      const batchSize = 20;
      let allSubscriptions: Subscription[] = [];

      for (let i = 0; i < emails.length; i += batchSize) {
        const batch = emails.slice(i, i + batchSize);

        const parseResponse = await fetch('/api/parse', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ emails: batch }),
        });

        if (parseResponse.ok) {
          const parseData = await parseResponse.json();
          allSubscriptions = mergeSubscriptions(allSubscriptions, parseData.subscriptions);
        }

        setProgress((prev) => ({
          ...prev,
          processedEmails: Math.min(i + batchSize, emails.length),
          foundSubscriptions: allSubscriptions.length,
          currentStep: `Analyzing emails... (${Math.min(i + batchSize, emails.length)}/${emails.length})`,
        }));
      }

      setSubscriptions(allSubscriptions);
      setProgress({
        status: 'complete',
        totalEmails: emails.length,
        processedEmails: emails.length,
        foundSubscriptions: allSubscriptions.length,
        currentStep: `Found ${allSubscriptions.length} subscriptions`,
      });
      setHasScanned(true);
    } catch (error) {
      console.error('Scan error:', error);
      setProgress({
        status: 'error',
        totalEmails: 0,
        processedEmails: 0,
        foundSubscriptions: 0,
        currentStep: 'Scan failed',
        error: error instanceof Error ? error.message : 'An error occurred',
      });
    }
  }, [session?.accessToken]);

  // Auto-start scan on first load
  useEffect(() => {
    if (session?.accessToken && !hasScanned && progress.status === 'idle') {
      startScan();
    }
  }, [session?.accessToken, hasScanned, progress.status, startScan]);

  const filteredSubscriptions = subscriptions.filter((sub) => {
    if (filterBy === 'active') return sub.status === 'active';
    if (filterBy === 'review') return sub.status === 'needs_review';
    return true;
  });

  const sortedSubscriptions = [...filteredSubscriptions].sort((a, b) => {
    switch (sortBy) {
      case 'cost':
        return getMonthlyCost(b) - getMonthlyCost(a);
      case 'date':
        return new Date(b.lastEmailDate).getTime() - new Date(a.lastEmailDate).getTime();
      case 'name':
        return a.serviceName.localeCompare(b.serviceName);
      default:
        return 0;
    }
  });

  const groupedByCategory = groupByCategory(sortedSubscriptions);

  const exportData = () => {
    const csv = generateCSV(subscriptions);
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `subscriptions-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (status === 'loading') {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!session) {
    return null;
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Scanning Progress */}
      {progress.status !== 'complete' && progress.status !== 'idle' && (
        <div className="mb-8">
          <ScanProgressComponent progress={progress} />
        </div>
      )}

      {/* Results */}
      {progress.status === 'complete' && subscriptions.length > 0 && (
        <>
          {/* Stats */}
          <StatsSummary subscriptions={subscriptions} />

          {/* Controls */}
          <div className="flex flex-wrap items-center gap-4 mb-6">
            <button
              onClick={startScan}
              className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
              Rescan
            </button>

            <button
              onClick={exportData}
              className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
            >
              <Download className="w-4 h-4" />
              Export CSV
            </button>

            <div className="flex items-center gap-2 ml-auto">
              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4 text-gray-500" />
                <select
                  value={filterBy}
                  onChange={(e) => setFilterBy(e.target.value as FilterOption)}
                  className="px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm"
                >
                  <option value="all">All Subscriptions</option>
                  <option value="active">Active Only</option>
                  <option value="review">Needs Review</option>
                </select>
              </div>

              <div className="flex items-center gap-2">
                <SortDesc className="w-4 h-4 text-gray-500" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  className="px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm"
                >
                  <option value="cost">Sort by Cost</option>
                  <option value="date">Sort by Date</option>
                  <option value="name">Sort by Name</option>
                </select>
              </div>
            </div>
          </div>

          {/* Subscription List by Category */}
          <div>
            {Object.entries(groupedByCategory).map(([category, subs]) => (
              <CategoryGroup
                key={category}
                category={category as SubscriptionCategory}
                subscriptions={subs}
              />
            ))}
          </div>
        </>
      )}

      {/* No Results */}
      {progress.status === 'complete' && subscriptions.length === 0 && (
        <div className="bg-white rounded-xl shadow-lg p-8 text-center">
          <h2 className="text-xl font-semibold text-gray-900 mb-2">
            No Subscriptions Found
          </h2>
          <p className="text-gray-600 mb-4">
            We couldn&apos;t find any subscription emails in the last 12 months.
            This could mean you don&apos;t have any active subscriptions, or the
            emails are in a different folder.
          </p>
          <button
            onClick={startScan}
            className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            Try Again
          </button>
        </div>
      )}
    </div>
  );
}

function getMonthlyCost(subscription: Subscription): number {
  if (subscription.cost === 0) return 0;

  switch (subscription.frequency) {
    case 'annual':
      return subscription.cost / 12;
    case 'weekly':
      return subscription.cost * 4.33;
    default:
      return subscription.cost;
  }
}

function groupByCategory(
  subscriptions: Subscription[]
): Record<SubscriptionCategory, Subscription[]> {
  const groups: Record<SubscriptionCategory, Subscription[]> = {
    streaming: [],
    software: [],
    fitness: [],
    news: [],
    gaming: [],
    food: [],
    shopping: [],
    finance: [],
    education: [],
    utilities: [],
    other: [],
  };

  for (const sub of subscriptions) {
    groups[sub.category].push(sub);
  }

  // Remove empty categories
  const result: Record<string, Subscription[]> = {};
  for (const [category, subs] of Object.entries(groups)) {
    if (subs.length > 0) {
      result[category] = subs;
    }
  }

  return result as Record<SubscriptionCategory, Subscription[]>;
}

function mergeSubscriptions(
  existing: Subscription[],
  newSubs: Subscription[]
): Subscription[] {
  const merged = [...existing];

  for (const newSub of newSubs) {
    const existingIndex = merged.findIndex(
      (s) =>
        s.serviceName.toLowerCase() === newSub.serviceName.toLowerCase() ||
        s.senderDomain === newSub.senderDomain
    );

    if (existingIndex >= 0) {
      // Update existing with newer data
      const existing = merged[existingIndex];
      if (new Date(newSub.lastEmailDate) > new Date(existing.lastEmailDate)) {
        merged[existingIndex] = {
          ...existing,
          cost: newSub.cost || existing.cost,
          renewalDate: newSub.renewalDate || existing.renewalDate,
          lastEmailDate: newSub.lastEmailDate,
          emailCount: existing.emailCount + newSub.emailCount,
        };
      } else {
        merged[existingIndex].emailCount += newSub.emailCount;
      }
    } else {
      merged.push(newSub);
    }
  }

  return merged;
}

function generateCSV(subscriptions: Subscription[]): string {
  const headers = [
    'Service Name',
    'Monthly Cost',
    'Currency',
    'Frequency',
    'Category',
    'Renewal Date',
    'Last Email',
    'Status',
  ];

  const rows = subscriptions.map((sub) => [
    sub.serviceName,
    getMonthlyCost(sub).toFixed(2),
    sub.currency,
    sub.frequency,
    sub.category,
    sub.renewalDate || 'N/A',
    sub.lastEmailDate.split('T')[0],
    sub.status,
  ]);

  const csvContent = [
    headers.join(','),
    ...rows.map((row) => row.map((cell) => `"${cell}"`).join(',')),
  ].join('\n');

  return csvContent;
}
