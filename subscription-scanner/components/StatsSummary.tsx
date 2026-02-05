'use client';

import { Subscription } from '@/types/subscription';
import { DollarSign, Calendar, CreditCard, TrendingUp } from 'lucide-react';

interface StatsSummaryProps {
  subscriptions: Subscription[];
}

export function StatsSummary({ subscriptions }: StatsSummaryProps) {
  const stats = calculateStats(subscriptions);

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
      <StatCard
        icon={<DollarSign className="w-5 h-5" />}
        label="Monthly Spend"
        value={formatCurrency(stats.totalMonthly)}
        color="blue"
      />
      <StatCard
        icon={<Calendar className="w-5 h-5" />}
        label="Annual Spend"
        value={formatCurrency(stats.totalAnnual)}
        color="green"
      />
      <StatCard
        icon={<CreditCard className="w-5 h-5" />}
        label="Active Subscriptions"
        value={stats.activeCount.toString()}
        color="purple"
      />
      <StatCard
        icon={<TrendingUp className="w-5 h-5" />}
        label="Needs Review"
        value={stats.reviewCount.toString()}
        color="orange"
      />
    </div>
  );
}

interface StatCardProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  color: 'blue' | 'green' | 'purple' | 'orange';
}

function StatCard({ icon, label, value, color }: StatCardProps) {
  const colorClasses = {
    blue: 'bg-blue-50 text-blue-600 border-blue-200',
    green: 'bg-green-50 text-green-600 border-green-200',
    purple: 'bg-purple-50 text-purple-600 border-purple-200',
    orange: 'bg-orange-50 text-orange-600 border-orange-200',
  };

  const iconColorClasses = {
    blue: 'bg-blue-100 text-blue-600',
    green: 'bg-green-100 text-green-600',
    purple: 'bg-purple-100 text-purple-600',
    orange: 'bg-orange-100 text-orange-600',
  };

  return (
    <div className={`p-4 rounded-xl border ${colorClasses[color]}`}>
      <div className="flex items-center gap-3">
        <div className={`p-2 rounded-lg ${iconColorClasses[color]}`}>
          {icon}
        </div>
        <div>
          <p className="text-sm text-gray-600">{label}</p>
          <p className="text-xl font-bold">{value}</p>
        </div>
      </div>
    </div>
  );
}

function calculateStats(subscriptions: Subscription[]) {
  let totalMonthly = 0;

  for (const sub of subscriptions) {
    const monthly = getMonthlyCost(sub);
    totalMonthly += monthly;
  }

  const activeCount = subscriptions.filter((s) => s.status === 'active').length;
  const reviewCount = subscriptions.filter((s) => s.status === 'needs_review').length;

  return {
    totalMonthly,
    totalAnnual: totalMonthly * 12,
    activeCount,
    reviewCount,
  };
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

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}
