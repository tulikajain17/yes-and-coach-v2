'use client';

import { ScanProgress as ScanProgressType } from '@/types/subscription';
import { Loader2, Mail, Search, Brain, CheckCircle, AlertCircle } from 'lucide-react';

interface ScanProgressProps {
  progress: ScanProgressType;
}

export function ScanProgress({ progress }: ScanProgressProps) {
  const getStatusIcon = () => {
    switch (progress.status) {
      case 'searching':
        return <Search className="w-6 h-6 text-blue-600 animate-pulse" />;
      case 'fetching':
        return <Mail className="w-6 h-6 text-blue-600 animate-pulse" />;
      case 'parsing':
        return <Brain className="w-6 h-6 text-purple-600 animate-pulse" />;
      case 'complete':
        return <CheckCircle className="w-6 h-6 text-green-600" />;
      case 'error':
        return <AlertCircle className="w-6 h-6 text-red-600" />;
      default:
        return <Loader2 className="w-6 h-6 text-gray-400 animate-spin" />;
    }
  };

  const progressPercentage =
    progress.totalEmails > 0
      ? Math.round((progress.processedEmails / progress.totalEmails) * 100)
      : 0;

  return (
    <div className="bg-white rounded-xl shadow-lg p-8 max-w-md mx-auto">
      <div className="flex flex-col items-center text-center">
        <div className="mb-4">{getStatusIcon()}</div>

        <h2 className="text-xl font-semibold text-gray-900 mb-2">
          {progress.status === 'complete'
            ? 'Scan Complete!'
            : progress.status === 'error'
            ? 'Scan Failed'
            : 'Scanning Your Inbox'}
        </h2>

        <p className="text-gray-600 mb-6">{progress.currentStep}</p>

        {progress.status !== 'idle' && progress.status !== 'error' && (
          <>
            <div className="w-full bg-gray-200 rounded-full h-3 mb-4">
              <div
                className={`h-3 rounded-full transition-all duration-300 ${
                  progress.status === 'complete' ? 'bg-green-500' : 'bg-blue-600'
                }`}
                style={{ width: `${progressPercentage}%` }}
              />
            </div>

            <div className="flex justify-between w-full text-sm text-gray-600">
              <span>
                {progress.processedEmails} / {progress.totalEmails} emails
              </span>
              <span className="font-medium text-green-600">
                {progress.foundSubscriptions} subscriptions found
              </span>
            </div>
          </>
        )}

        {progress.error && (
          <div className="mt-4 p-4 bg-red-50 rounded-lg text-red-700 text-sm">
            {progress.error}
          </div>
        )}
      </div>
    </div>
  );
}
