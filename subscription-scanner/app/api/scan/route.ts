import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { searchSubscriptionEmails, batchGetEmailDetails } from '@/lib/gmail';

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
    const { maxEmails = 200 } = body;

    // Step 1: Search for subscription emails
    const messageIds = await searchSubscriptionEmails(
      session.accessToken,
      maxEmails
    );

    if (messageIds.length === 0) {
      return NextResponse.json({
        emails: [],
        totalFound: 0,
        message: 'No subscription-related emails found',
      });
    }

    // Step 2: Fetch email details
    // Limit to prevent timeout
    const limitedIds = messageIds.slice(0, Math.min(maxEmails, 200));
    const emails = await batchGetEmailDetails(session.accessToken, limitedIds);

    return NextResponse.json({
      emails,
      totalFound: messageIds.length,
      processed: emails.length,
    });
  } catch (error) {
    console.error('Scan error:', error);

    // Check for specific error types
    if (error instanceof Error) {
      if (error.message.includes('invalid_grant')) {
        return NextResponse.json(
          { error: 'Gmail access expired. Please reconnect your account.' },
          { status: 401 }
        );
      }
      if (error.message.includes('quota')) {
        return NextResponse.json(
          { error: 'Gmail API rate limit reached. Please try again later.' },
          { status: 429 }
        );
      }
    }

    return NextResponse.json(
      { error: 'Failed to scan emails' },
      { status: 500 }
    );
  }
}
