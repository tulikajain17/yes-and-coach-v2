'use client';

import { Shield, Lock, Eye } from 'lucide-react';
import Link from 'next/link';

export function Footer() {
  return (
    <footer className="bg-gray-50 border-t border-gray-200 py-8 mt-auto">
      <div className="max-w-6xl mx-auto px-4">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-6 text-sm text-gray-600">
            <div className="flex items-center gap-1">
              <Shield className="w-4 h-4 text-green-600" />
              <span>Read-only access</span>
            </div>
            <div className="flex items-center gap-1">
              <Lock className="w-4 h-4 text-green-600" />
              <span>Encrypted connection</span>
            </div>
            <div className="flex items-center gap-1">
              <Eye className="w-4 h-4 text-green-600" />
              <span>Emails never stored</span>
            </div>
          </div>

          <div className="flex items-center gap-4 text-sm text-gray-500">
            <Link href="/privacy" className="hover:text-gray-700">
              Privacy Policy
            </Link>
            <span>&copy; {new Date().getFullYear()} SubScanner</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
