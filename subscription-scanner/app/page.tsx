'use client';

import { useSession, signIn } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import {
  Mail,
  Shield,
  Lock,
  Eye,
  Zap,
  CheckCircle,
  ArrowRight,
  Wallet,
} from 'lucide-react';

export default function Home() {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (session) {
      router.push('/dashboard');
    }
  }, [session, router]);

  const handleConnect = () => {
    signIn('google', { callbackUrl: '/dashboard' });
  };

  if (status === 'loading') {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-12">
      {/* Hero Section */}
      <div className="text-center mb-16">
        <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-700 px-4 py-2 rounded-full text-sm font-medium mb-6">
          <Zap className="w-4 h-4" />
          Powered by AI
        </div>

        <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
          Find Hidden Subscriptions
        </h1>

        <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
          Scan your Gmail, find forgotten subscriptions, save money. Our AI
          analyzes your inbox to discover recurring charges you might have
          forgotten about.
        </p>

        <button
          onClick={handleConnect}
          className="inline-flex items-center gap-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold px-8 py-4 rounded-xl text-lg transition-colors shadow-lg hover:shadow-xl"
        >
          <Mail className="w-6 h-6" />
          Connect Gmail
          <ArrowRight className="w-5 h-5" />
        </button>

        <p className="mt-4 text-sm text-gray-500">
          Read-only access. We never store your emails.
        </p>
      </div>

      {/* Trust Indicators */}
      <div className="grid md:grid-cols-3 gap-6 mb-16">
        <TrustCard
          icon={<Shield className="w-6 h-6 text-green-600" />}
          title="Read-Only Access"
          description="We only request permission to read emails. We can't send, delete, or modify anything."
        />
        <TrustCard
          icon={<Lock className="w-6 h-6 text-green-600" />}
          title="Encrypted & Secure"
          description="All connections are encrypted. Your data is processed securely and never shared."
        />
        <TrustCard
          icon={<Eye className="w-6 h-6 text-green-600" />}
          title="No Email Storage"
          description="Emails are analyzed in real-time and never stored on our servers."
        />
      </div>

      {/* How It Works */}
      <div className="bg-white rounded-2xl shadow-lg p-8 md:p-12 mb-16">
        <h2 className="text-2xl font-bold text-gray-900 text-center mb-8">
          How It Works
        </h2>

        <div className="grid md:grid-cols-3 gap-8">
          <Step
            number={1}
            title="Connect Gmail"
            description="Securely connect your Gmail account with read-only OAuth access."
          />
          <Step
            number={2}
            title="AI Scans Inbox"
            description="Our AI analyzes the last 12 months of emails for subscription patterns."
          />
          <Step
            number={3}
            title="See Your Subscriptions"
            description="Get a clear list of all your subscriptions with costs and renewal dates."
          />
        </div>
      </div>

      {/* What We Find */}
      <div className="mb-16">
        <h2 className="text-2xl font-bold text-gray-900 text-center mb-8">
          What We Find
        </h2>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            'Netflix',
            'Spotify',
            'Adobe',
            'Microsoft 365',
            'Gym Memberships',
            'News Sites',
            'Cloud Storage',
            'And more...',
          ].map((item) => (
            <div
              key={item}
              className="flex items-center gap-2 bg-white p-4 rounded-lg border border-gray-200"
            >
              <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
              <span className="text-gray-700">{item}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Stats Preview */}
      <div className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-2xl shadow-lg p-8 md:p-12 text-white text-center">
        <Wallet className="w-12 h-12 mx-auto mb-4 opacity-80" />
        <h2 className="text-2xl font-bold mb-4">
          The average person has $200+ in forgotten subscriptions
        </h2>
        <p className="text-blue-100 mb-6 max-w-xl mx-auto">
          Free trials that converted, services you stopped using, duplicate
          subscriptions – they all add up. Let us help you find them.
        </p>
        <button
          onClick={handleConnect}
          className="inline-flex items-center gap-2 bg-white text-blue-600 font-semibold px-6 py-3 rounded-lg hover:bg-blue-50 transition-colors"
        >
          <Mail className="w-5 h-5" />
          Start Scanning
        </button>
      </div>
    </div>
  );
}

function TrustCard({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
      <div className="flex items-center gap-3 mb-3">
        {icon}
        <h3 className="font-semibold text-gray-900">{title}</h3>
      </div>
      <p className="text-gray-600 text-sm">{description}</p>
    </div>
  );
}

function Step({
  number,
  title,
  description,
}: {
  number: number;
  title: string;
  description: string;
}) {
  return (
    <div className="text-center">
      <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-xl font-bold mx-auto mb-4">
        {number}
      </div>
      <h3 className="font-semibold text-gray-900 mb-2">{title}</h3>
      <p className="text-gray-600 text-sm">{description}</p>
    </div>
  );
}
