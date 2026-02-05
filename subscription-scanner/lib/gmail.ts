import { google } from 'googleapis';
import { EmailMessage } from '@/types/subscription';

const gmail = google.gmail('v1');

// Subscription-related search queries
const SEARCH_QUERIES = [
  'subject:(subscription OR renewal OR payment OR receipt OR invoice OR billing)',
  'subject:(your subscription OR your plan OR payment received OR payment confirmation)',
  '"recurring charge" OR "billed monthly" OR "auto-renew" OR "automatic payment"',
  '"monthly subscription" OR "annual subscription" OR "yearly subscription"',
  'from:(noreply OR billing OR support OR payments OR receipts)',
];

// Common subscription services
const KNOWN_SERVICES = [
  'netflix', 'spotify', 'apple', 'google', 'amazon', 'adobe', 'microsoft',
  'hulu', 'disney', 'hbo', 'youtube', 'dropbox', 'slack', 'notion', 'github',
  'linkedin', 'medium', 'substack', 'patreon', 'twitch', 'audible', 'kindle',
  'gym', 'peloton', 'headspace', 'calm', 'nytimes', 'wsj', 'washington post',
  'doordash', 'ubereats', 'grubhub', 'instacart', 'walmart', 'costco',
  'openai', 'anthropic', 'chatgpt', 'canva', 'figma', 'zoom', 'calendly',
];

export async function searchSubscriptionEmails(
  accessToken: string,
  maxResults: number = 500
): Promise<string[]> {
  const auth = new google.auth.OAuth2();
  auth.setCredentials({ access_token: accessToken });

  const oneYearAgo = new Date();
  oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);
  const dateQuery = `after:${oneYearAgo.toISOString().split('T')[0].replace(/-/g, '/')}`;

  const allMessageIds = new Set<string>();

  // Run multiple search queries to catch different subscription emails
  for (const query of SEARCH_QUERIES) {
    try {
      const response = await gmail.users.messages.list({
        auth,
        userId: 'me',
        q: `${query} ${dateQuery}`,
        maxResults: Math.ceil(maxResults / SEARCH_QUERIES.length),
      });

      if (response.data.messages) {
        for (const msg of response.data.messages) {
          if (msg.id) {
            allMessageIds.add(msg.id);
          }
        }
      }
    } catch (error) {
      console.error(`Error searching with query "${query}":`, error);
      // Continue with other queries
    }
  }

  // Also search for known services
  const serviceQuery = `from:(${KNOWN_SERVICES.slice(0, 20).join(' OR ')}) ${dateQuery}`;
  try {
    const response = await gmail.users.messages.list({
      auth,
      userId: 'me',
      q: serviceQuery,
      maxResults: 100,
    });

    if (response.data.messages) {
      for (const msg of response.data.messages) {
        if (msg.id) {
          allMessageIds.add(msg.id);
        }
      }
    }
  } catch (error) {
    console.error('Error searching known services:', error);
  }

  return Array.from(allMessageIds);
}

export async function getEmailDetails(
  accessToken: string,
  messageId: string
): Promise<EmailMessage | null> {
  const auth = new google.auth.OAuth2();
  auth.setCredentials({ access_token: accessToken });

  try {
    const response = await gmail.users.messages.get({
      auth,
      userId: 'me',
      id: messageId,
      format: 'full',
    });

    const headers = response.data.payload?.headers || [];
    const getHeader = (name: string) =>
      headers.find((h) => h.name?.toLowerCase() === name.toLowerCase())?.value || '';

    const subject = getHeader('subject');
    const from = getHeader('from');
    const date = getHeader('date');

    // Extract body text
    let body = '';
    const payload = response.data.payload;

    if (payload) {
      body = extractBodyText(payload);
    }

    return {
      id: messageId,
      threadId: response.data.threadId || '',
      subject,
      from,
      date,
      snippet: response.data.snippet || '',
      body: body.substring(0, 5000), // Limit body size
    };
  } catch (error) {
    console.error(`Error fetching email ${messageId}:`, error);
    return null;
  }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function extractBodyText(payload: any): string {
  let text = '';

  if (payload.body?.data) {
    text += decodeBase64(payload.body.data);
  }

  if (payload.parts) {
    for (const part of payload.parts) {
      if (part.mimeType === 'text/plain' && part.body?.data) {
        text += decodeBase64(part.body.data);
      } else if (part.mimeType === 'text/html' && part.body?.data && !text) {
        // Fall back to HTML if no plain text
        text += stripHtml(decodeBase64(part.body.data));
      } else if (part.parts) {
        text += extractBodyText(part);
      }
    }
  }

  return text;
}

function decodeBase64(data: string): string {
  try {
    const decoded = Buffer.from(data, 'base64').toString('utf-8');
    return decoded;
  } catch {
    return '';
  }
}

function stripHtml(html: string): string {
  return html
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

export async function batchGetEmailDetails(
  accessToken: string,
  messageIds: string[],
  batchSize: number = 10,
  onProgress?: (processed: number) => void
): Promise<EmailMessage[]> {
  const emails: EmailMessage[] = [];

  for (let i = 0; i < messageIds.length; i += batchSize) {
    const batch = messageIds.slice(i, i + batchSize);
    const results = await Promise.all(
      batch.map((id) => getEmailDetails(accessToken, id))
    );

    for (const email of results) {
      if (email) {
        emails.push(email);
      }
    }

    if (onProgress) {
      onProgress(Math.min(i + batchSize, messageIds.length));
    }

    // Small delay to avoid rate limiting
    if (i + batchSize < messageIds.length) {
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
  }

  return emails;
}
