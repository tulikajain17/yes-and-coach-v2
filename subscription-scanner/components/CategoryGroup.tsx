'use client';

import { Subscription, SubscriptionCategory } from '@/types/subscription';
import { SubscriptionCard } from './SubscriptionCard';
import {
  Tv,
  Monitor,
  Dumbbell,
  Newspaper,
  Gamepad2,
  UtensilsCrossed,
  ShoppingBag,
  PiggyBank,
  GraduationCap,
  Plug,
  MoreHorizontal,
} from 'lucide-react';

interface CategoryGroupProps {
  category: SubscriptionCategory;
  subscriptions: Subscription[];
}

const CATEGORY_CONFIG: Record<
  SubscriptionCategory,
  { label: string; icon: React.ComponentType<{ className?: string }>; color: string }
> = {
  streaming: { label: 'Streaming', icon: Tv, color: 'bg-purple-100 text-purple-700' },
  software: { label: 'Software & Tools', icon: Monitor, color: 'bg-blue-100 text-blue-700' },
  fitness: { label: 'Health & Fitness', icon: Dumbbell, color: 'bg-green-100 text-green-700' },
  news: { label: 'News & Media', icon: Newspaper, color: 'bg-orange-100 text-orange-700' },
  gaming: { label: 'Gaming', icon: Gamepad2, color: 'bg-red-100 text-red-700' },
  food: { label: 'Food & Delivery', icon: UtensilsCrossed, color: 'bg-yellow-100 text-yellow-700' },
  shopping: { label: 'Shopping', icon: ShoppingBag, color: 'bg-pink-100 text-pink-700' },
  finance: { label: 'Finance', icon: PiggyBank, color: 'bg-emerald-100 text-emerald-700' },
  education: { label: 'Education', icon: GraduationCap, color: 'bg-indigo-100 text-indigo-700' },
  utilities: { label: 'Utilities', icon: Plug, color: 'bg-gray-100 text-gray-700' },
  other: { label: 'Other', icon: MoreHorizontal, color: 'bg-slate-100 text-slate-700' },
};

export function CategoryGroup({ category, subscriptions }: CategoryGroupProps) {
  const config = CATEGORY_CONFIG[category];
  const Icon = config.icon;

  const totalMonthly = subscriptions.reduce((sum, sub) => {
    return sum + getMonthlyCost(sub);
  }, 0);

  return (
    <div className="mb-8">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-lg ${config.color}`}>
            <Icon className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-semibold text-gray-900">{config.label}</h2>
            <p className="text-sm text-gray-500">
              {subscriptions.length} subscription{subscriptions.length !== 1 ? 's' : ''}
            </p>
          </div>
        </div>
        <div className="text-right">
          <p className="font-semibold text-gray-900">
            {formatCurrency(totalMonthly, 'USD')}
            <span className="text-sm font-normal text-gray-500">/mo</span>
          </p>
        </div>
      </div>

      <div className="space-y-3">
        {subscriptions.map((subscription) => (
          <SubscriptionCard key={subscription.id} subscription={subscription} />
        ))}
      </div>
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
