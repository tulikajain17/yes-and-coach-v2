'use client';

import { Subscription } from '@/types/subscription';
import {
  Calendar,
  Mail,
  AlertCircle,
  CheckCircle,
  ExternalLink,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { useState } from 'react';
import { formatDistanceToNow, format } from 'date-fns';

interface SubscriptionCardProps {
  subscription: Subscription;
}

export function SubscriptionCard({ subscription }: SubscriptionCardProps) {
  const [expanded, setExpanded] = useState(false);

  const monthlyCost = getMonthlyCost(subscription);
  const formattedCost = formatCurrency(subscription.cost, subscription.currency);
  const formattedMonthlyCost = formatCurrency(monthlyCost, subscription.currency);

  const lastEmailAgo = formatDistanceToNow(new Date(subscription.lastEmailDate), {
    addSuffix: true,
  });

  const isRecent = Date.now() - new Date(subscription.lastEmailDate).getTime() <
    30 * 24 * 60 * 60 * 1000; // 30 days

  const confidenceLevel = subscription.confidence >= 80
    ? 'high'
    : subscription.confidence >= 50
    ? 'medium'
    : 'low';

  return (
    <div className="bg-white rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
      <div
        className="p-4 cursor-pointer"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <h3 className="font-semibold text-gray-900">
                {subscription.serviceName}
              </h3>
              {subscription.status === 'needs_review' && (
                <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-yellow-100 text-yellow-800">
                  <AlertCircle className="w-3 h-3 mr-1" />
                  Review
                </span>
              )}
            </div>
            <p className="text-sm text-gray-500 mt-1">
              {subscription.senderDomain}
            </p>
          </div>

          <div className="text-right">
            <p className="text-lg font-bold text-gray-900">
              {formattedMonthlyCost}
              <span className="text-sm font-normal text-gray-500">/mo</span>
            </p>
            {subscription.frequency !== 'monthly' && subscription.cost > 0 && (
              <p className="text-xs text-gray-500">
                {formattedCost}/{subscription.frequency === 'annual' ? 'year' : subscription.frequency}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-4 mt-3 text-sm">
          {subscription.renewalDate && (
            <div className="flex items-center gap-1 text-gray-600">
              <Calendar className="w-4 h-4" />
              <span>
                Renews {format(new Date(subscription.renewalDate), 'MMM d, yyyy')}
              </span>
            </div>
          )}

          <div className={`flex items-center gap-1 ${isRecent ? 'text-green-600' : 'text-orange-600'}`}>
            <Mail className="w-4 h-4" />
            <span>
              {lastEmailAgo}
            </span>
          </div>

          <div className="ml-auto">
            {expanded ? (
              <ChevronUp className="w-5 h-5 text-gray-400" />
            ) : (
              <ChevronDown className="w-5 h-5 text-gray-400" />
            )}
          </div>
        </div>
      </div>

      {expanded && (
        <div className="px-4 pb-4 border-t border-gray-100 pt-3">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-gray-500">Billing Frequency</p>
              <p className="font-medium capitalize">{subscription.frequency}</p>
            </div>
            <div>
              <p className="text-gray-500">Emails Found</p>
              <p className="font-medium">{subscription.emailCount} emails</p>
            </div>
            <div>
              <p className="text-gray-500">Category</p>
              <p className="font-medium capitalize">{subscription.category}</p>
            </div>
            <div>
              <p className="text-gray-500">Confidence</p>
              <div className="flex items-center gap-2">
                <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      confidenceLevel === 'high'
                        ? 'bg-green-500'
                        : confidenceLevel === 'medium'
                        ? 'bg-yellow-500'
                        : 'bg-red-500'
                    }`}
                    style={{ width: `${subscription.confidence}%` }}
                  />
                </div>
                <span className="text-xs text-gray-500">
                  {subscription.confidence}%
                </span>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-gray-100">
            <p className="text-sm text-gray-600 mb-2">
              {isRecent ? (
                <span className="flex items-center gap-1 text-green-600">
                  <CheckCircle className="w-4 h-4" />
                  Recently active - email received {lastEmailAgo}
                </span>
              ) : (
                <span className="flex items-center gap-1 text-orange-600">
                  <AlertCircle className="w-4 h-4" />
                  No recent emails - might be forgotten
                </span>
              )}
            </p>

            <a
              href={`https://www.google.com/search?q=cancel+${encodeURIComponent(subscription.serviceName)}+subscription`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-sm text-blue-600 hover:text-blue-800"
            >
              How to cancel
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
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

function formatCurrency(amount: number, currency: string): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency || 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}
