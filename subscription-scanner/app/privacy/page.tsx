import { Shield, Lock, Eye, Server, Trash2, Clock } from 'lucide-react';

export default function PrivacyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Privacy Policy</h1>

      <div className="bg-blue-50 rounded-xl p-6 mb-8">
        <h2 className="text-lg font-semibold text-blue-900 mb-2">
          Our Commitment to Your Privacy
        </h2>
        <p className="text-blue-800">
          We built SubScanner with privacy as a core principle. We only request
          the minimum permissions needed to scan for subscriptions, and we never
          store your email content.
        </p>
      </div>

      <div className="space-y-8">
        <Section
          icon={<Shield className="w-6 h-6 text-green-600" />}
          title="Read-Only Access"
        >
          <p className="text-gray-600 mb-4">
            SubScanner requests read-only access to your Gmail account. This
            means:
          </p>
          <ul className="list-disc list-inside text-gray-600 space-y-2">
            <li>We can only read your emails, not send them</li>
            <li>We cannot delete or modify any emails</li>
            <li>We cannot access your contacts or calendar</li>
            <li>
              You can revoke access at any time through your Google account
              settings
            </li>
          </ul>
        </Section>

        <Section
          icon={<Eye className="w-6 h-6 text-green-600" />}
          title="What We Access"
        >
          <p className="text-gray-600 mb-4">
            We only search for and analyze emails that appear to be related to
            subscriptions:
          </p>
          <ul className="list-disc list-inside text-gray-600 space-y-2">
            <li>
              Emails with subjects containing words like &quot;subscription,&quot;
              &quot;renewal,&quot; &quot;payment,&quot; or &quot;receipt&quot;
            </li>
            <li>
              Emails from known subscription services (Netflix, Spotify, etc.)
            </li>
            <li>Emails mentioning recurring charges or auto-renewal</li>
          </ul>
          <p className="text-gray-600 mt-4">
            We do not access or analyze personal emails, attachments, or any
            content unrelated to subscriptions.
          </p>
        </Section>

        <Section
          icon={<Server className="w-6 h-6 text-green-600" />}
          title="Data Processing"
        >
          <p className="text-gray-600 mb-4">
            When you scan your inbox:
          </p>
          <ul className="list-disc list-inside text-gray-600 space-y-2">
            <li>
              Email content is sent to our AI service (Claude by Anthropic) for
              analysis
            </li>
            <li>
              Only the relevant parts of emails (subject, sender, subscription
              details) are processed
            </li>
            <li>
              The AI extracts subscription information and returns structured
              data
            </li>
            <li>No email content is logged or stored on our servers</li>
          </ul>
        </Section>

        <Section
          icon={<Trash2 className="w-6 h-6 text-green-600" />}
          title="No Data Storage"
        >
          <p className="text-gray-600 mb-4">We do not store:</p>
          <ul className="list-disc list-inside text-gray-600 space-y-2">
            <li>Your email content</li>
            <li>Your Gmail access tokens (beyond your active session)</li>
            <li>Your subscription data (unless you choose to save locally)</li>
            <li>Any personal information beyond what Google shares</li>
          </ul>
          <p className="text-gray-600 mt-4">
            When you disconnect your account or close your browser, all session
            data is cleared.
          </p>
        </Section>

        <Section
          icon={<Lock className="w-6 h-6 text-green-600" />}
          title="Security Measures"
        >
          <ul className="list-disc list-inside text-gray-600 space-y-2">
            <li>All connections use HTTPS encryption</li>
            <li>OAuth 2.0 authentication with Google</li>
            <li>No passwords are ever shared with us</li>
            <li>Access tokens are encrypted during your session</li>
          </ul>
        </Section>

        <Section
          icon={<Clock className="w-6 h-6 text-green-600" />}
          title="Session Duration"
        >
          <p className="text-gray-600">
            Your Gmail access is only active during your scanning session. Once
            you disconnect or close the browser, the connection is terminated.
            You can also revoke access at any time through your Google account
            at{' '}
            <a
              href="https://myaccount.google.com/permissions"
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 hover:underline"
            >
              myaccount.google.com/permissions
            </a>
            .
          </p>
        </Section>
      </div>

      <div className="mt-12 pt-8 border-t border-gray-200">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">
          Questions?
        </h2>
        <p className="text-gray-600">
          If you have any questions about our privacy practices or how we handle
          your data, please contact us at{' '}
          <a
            href="mailto:privacy@subscanner.app"
            className="text-blue-600 hover:underline"
          >
            privacy@subscanner.app
          </a>
          .
        </p>
      </div>

      <div className="mt-8 text-sm text-gray-500">
        Last updated: {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
      </div>
    </div>
  );
}

function Section({
  icon,
  title,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="bg-white rounded-xl p-6 border border-gray-200">
      <div className="flex items-center gap-3 mb-4">
        {icon}
        <h2 className="text-xl font-semibold text-gray-900">{title}</h2>
      </div>
      {children}
    </div>
  );
}
