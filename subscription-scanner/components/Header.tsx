'use client';

import { useSession, signOut } from 'next-auth/react';
import { LogOut, Shield, Wallet } from 'lucide-react';
import Link from 'next/link';

export function Header() {
  const { data: session } = useSession();

  return (
    <header className="bg-white border-b border-gray-200">
      <div className="max-w-6xl mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="bg-blue-600 p-2 rounded-lg">
              <Wallet className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-xl text-gray-900">SubScanner</span>
          </Link>

          <div className="flex items-center gap-4">
            <Link
              href="/privacy"
              className="flex items-center gap-1 text-sm text-gray-600 hover:text-gray-900"
            >
              <Shield className="w-4 h-4" />
              Privacy
            </Link>

            {session && (
              <div className="flex items-center gap-3">
                <div className="text-sm text-gray-600">
                  {session.user?.email}
                </div>
                <button
                  onClick={() => signOut({ callbackUrl: '/' })}
                  className="flex items-center gap-1 text-sm text-gray-600 hover:text-red-600 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  Disconnect
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
