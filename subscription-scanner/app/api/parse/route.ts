import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { parseSubscriptionEmail } from '@/lib/claude';
import { EmailMessage, Subscription, ParsedSubscription } from '@/types/subscription';

function generateId(): string {
  return Math.random().toString(36).substring(2, 15);
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.accessToken) {
      return NextResponse.json(
        { error: 'Not authenticated' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { emails } = body as { emails: EmailMessage[] };

    if (!emails || !Array.isArray(emails)) {
      return NextResponse.json(
        { error: 'Invalid request: emails array required' },
        { status: 400 }
      );
    }

    // Parse emails in batches
    const subscriptionMap = new Map<string, {
      parsed: ParsedSubscription;
      emails: EmailMessage[];
      lastDate: Date;
    }>();

    for (const email of emails) {
      try {
        const parsed = await parseSubscriptionEmail(email);

        if (parsed && parsed.confidence >= 30) {
          const key = normalizeServiceKey(parsed.serviceName, parsed.senderDomain);

          if (subscriptionMap.has(key)) {
            // Update existing subscription
            const existing = subscriptionMap.get(key)!;
            existing.emails.push(email);

            // Update with newer data if available
            const emailDate = new Date(email.date);
            if (emailDate > existing.lastDate) {
              existing.lastDate = emailDate;
              if (parsed.cost !== null) {
                existing.parsed.cost = parsed.cost;
              }
              if (parsed.renewalDate) {
                existing.parsed.renewalDate = parsed.renewalDate;
              }
            }

            // Use higher confidence
            if (parsed.confidence > existing.parsed.confidence) {
              existing.parsed.confidence = parsed.confidence;
            }
          } else {
            // Add new subscription
            subscriptionMap.set(key, {
              parsed,
              emails: [email],
              lastDate: new Date(email.date),
            });
          }
        }
      } catch (error) {
        console.error('Error parsing email:', error);
        // Continue with other emails
      }
    }

    // Convert to subscription array
    const subscriptions: Subscription[] = Array.from(subscriptionMap.values()).map(
      ({ parsed, emails, lastDate }) => ({
        id: generateId(),
        serviceName: parsed.serviceName,
        cost: parsed.cost || 0,
        currency: parsed.currency,
        frequency: parsed.frequency,
        renewalDate: parsed.renewalDate,
        senderDomain: parsed.senderDomain,
        category: parsed.category,
        lastEmailDate: lastDate.toISOString(),
        emailCount: emails.length,
        confidence: parsed.confidence,
        status: parsed.confidence >= 70 ? 'active' : 'needs_review',
      })
    );

    // Sort by cost (highest first)
    subscriptions.sort((a, b) => {
      const costA = normalizeMonthly(a.cost, a.frequency);
      const costB = normalizeMonthly(b.cost, b.frequency);
      return costB - costA;
    });

    return NextResponse.json({
      subscriptions,
      totalParsed: emails.length,
      subscriptionsFound: subscriptions.length,
    });
  } catch (error) {
    console.error('Parse error:', error);

    return NextResponse.json(
      { error: 'Failed to parse emails' },
      { status: 500 }
    );
  }
}

function normalizeServiceKey(serviceName: string, domain: string): string {
  // Create a normalized key for deduplication
  const normalizedName = serviceName
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
    .substring(0, 20);

  const normalizedDomain = domain
    .toLowerCase()
    .replace(/^(mail\.|email\.|noreply\.)/g, '')
    .split('.')[0];

  return `${normalizedName}-${normalizedDomain}`;
}

function normalizeMonthly(cost: number, frequency: string): number {
  switch (frequency) {
    case 'annual':
      return cost / 12;
    case 'weekly':
      return cost * 4.33;
    default:
      return cost;
  }
}
