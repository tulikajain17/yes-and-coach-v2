import Anthropic from '@anthropic-ai/sdk';
import { EmailMessage, ParsedSubscription, SubscriptionCategory } from '@/types/subscription';

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

const SYSTEM_PROMPT = `You are an expert at analyzing emails to identify subscription services and extract billing information.

Your task is to analyze email content and determine if it's related to a subscription service, and if so, extract the relevant details.

Categories to classify subscriptions:
- streaming: Video/music streaming (Netflix, Spotify, Disney+, etc.)
- software: Software/SaaS tools (Adobe, Microsoft, GitHub, etc.)
- fitness: Gym/fitness apps (Peloton, Planet Fitness, etc.)
- news: News/media subscriptions (NYTimes, WSJ, Substack, etc.)
- gaming: Gaming services (Xbox Game Pass, PlayStation Plus, etc.)
- food: Food delivery subscriptions (DoorDash DashPass, etc.)
- shopping: Shopping memberships (Amazon Prime, Costco, etc.)
- finance: Financial services (credit monitoring, budgeting apps)
- education: Learning platforms (Coursera, Udemy, etc.)
- utilities: Utility/phone services
- other: Anything else

Always respond with valid JSON only, no additional text.`;

const EXTRACTION_PROMPT = `Analyze this email and extract subscription information if present.

Email Subject: {subject}
From: {from}
Date: {date}

Email Content:
{body}

If this email is about a subscription/recurring payment, extract:
1. serviceName: The name of the service (e.g., "Netflix", "Spotify Premium")
2. cost: The numeric cost (just the number, e.g., 15.99). Set to null if not found.
3. currency: The currency code (USD, EUR, GBP, etc.). Default to "USD" if unclear.
4. frequency: One of "monthly", "annual", "weekly", "one-time", or "unknown"
5. renewalDate: The next renewal/charge date in ISO format (YYYY-MM-DD). Set to null if not found.
6. senderDomain: The domain of the sender's email
7. category: One of the categories listed above
8. confidence: A score from 0-100 indicating how confident you are this is a subscription email

If this is NOT a subscription-related email (e.g., marketing, one-time purchase, shipping notification), return:
{
  "isSubscription": false
}

If it IS a subscription email, return:
{
  "isSubscription": true,
  "serviceName": "...",
  "cost": ...,
  "currency": "...",
  "frequency": "...",
  "renewalDate": "..." or null,
  "senderDomain": "...",
  "category": "...",
  "confidence": ...
}

Respond with valid JSON only.`;

export async function parseSubscriptionEmail(
  email: EmailMessage
): Promise<ParsedSubscription | null> {
  try {
    const prompt = EXTRACTION_PROMPT
      .replace('{subject}', email.subject)
      .replace('{from}', email.from)
      .replace('{date}', email.date)
      .replace('{body}', email.body || email.snippet);

    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1024,
      system: SYSTEM_PROMPT,
      messages: [
        {
          role: 'user',
          content: prompt,
        },
      ],
    });

    const content = response.content[0];
    if (content.type !== 'text') {
      return null;
    }

    // Parse the JSON response
    const jsonMatch = content.text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      console.error('No JSON found in response:', content.text);
      return null;
    }

    const parsed = JSON.parse(jsonMatch[0]);

    if (!parsed.isSubscription) {
      return null;
    }

    // Extract sender domain from email address
    const senderDomain = extractDomain(email.from) || parsed.senderDomain || 'unknown';

    return {
      serviceName: parsed.serviceName || 'Unknown Service',
      cost: parsed.cost,
      currency: parsed.currency || 'USD',
      frequency: parsed.frequency || 'unknown',
      renewalDate: parsed.renewalDate,
      senderDomain,
      category: validateCategory(parsed.category),
      confidence: parsed.confidence || 50,
    };
  } catch (error) {
    console.error('Error parsing email with Claude:', error);
    return null;
  }
}

export async function batchParseEmails(
  emails: EmailMessage[],
  onProgress?: (processed: number, found: number) => void
): Promise<ParsedSubscription[]> {
  const subscriptions: ParsedSubscription[] = [];
  let processed = 0;

  // Process in batches to avoid overwhelming the API
  const batchSize = 5;

  for (let i = 0; i < emails.length; i += batchSize) {
    const batch = emails.slice(i, i + batchSize);

    const results = await Promise.all(
      batch.map((email) => parseSubscriptionEmail(email))
    );

    for (const result of results) {
      if (result) {
        subscriptions.push(result);
      }
    }

    processed += batch.length;

    if (onProgress) {
      onProgress(processed, subscriptions.length);
    }

    // Rate limiting delay
    if (i + batchSize < emails.length) {
      await new Promise((resolve) => setTimeout(resolve, 200));
    }
  }

  return subscriptions;
}

function extractDomain(email: string): string | null {
  // Extract domain from "Name <email@domain.com>" or "email@domain.com"
  const match = email.match(/@([a-zA-Z0-9.-]+)/);
  return match ? match[1] : null;
}

function validateCategory(category: string): SubscriptionCategory {
  const validCategories: SubscriptionCategory[] = [
    'streaming', 'software', 'fitness', 'news', 'gaming',
    'food', 'shopping', 'finance', 'education', 'utilities', 'other'
  ];

  if (validCategories.includes(category as SubscriptionCategory)) {
    return category as SubscriptionCategory;
  }

  return 'other';
}
