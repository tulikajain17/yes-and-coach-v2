# SubScanner - Find Hidden Subscriptions

A web application that scans your Gmail inbox to find forgotten subscriptions and help you save money.

## Features

- **Gmail Integration**: Securely connect your Gmail account with read-only OAuth access
- **AI-Powered Analysis**: Uses Claude AI to intelligently parse subscription emails
- **Comprehensive Scanning**: Searches last 12 months of emails for subscription patterns
- **Smart Categorization**: Groups subscriptions by category (Streaming, Software, Fitness, etc.)
- **Cost Tracking**: Shows monthly and annual spending totals
- **Activity Indicators**: Identifies potentially forgotten subscriptions based on email activity
- **Export**: Download your subscription list as CSV
- **Privacy-Focused**: No email content is stored, read-only access only

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Authentication**: NextAuth.js with Google OAuth
- **AI**: Anthropic Claude API
- **Email**: Gmail API (googleapis)
- **Styling**: Tailwind CSS
- **Icons**: Lucide React

## Getting Started

### Prerequisites

- Node.js 18+
- Google Cloud Console account
- Anthropic API key

### Setup

1. **Clone the repository**
   ```bash
   cd subscription-scanner
   npm install
   ```

2. **Set up Google OAuth credentials**

   - Go to [Google Cloud Console](https://console.cloud.google.com/)
   - Create a new project or select an existing one
   - Enable the Gmail API
   - Create OAuth 2.0 credentials (Web application)
   - Add authorized redirect URIs:
     - `http://localhost:3000/api/auth/callback/google` (development)
     - `https://yourdomain.com/api/auth/callback/google` (production)
   - Copy the Client ID and Client Secret

3. **Get Anthropic API key**

   - Go to [Anthropic Console](https://console.anthropic.com/)
   - Create an API key

4. **Configure environment variables**

   ```bash
   cp .env.example .env.local
   ```

   Edit `.env.local` with your credentials:
   ```
   GOOGLE_CLIENT_ID=your_client_id
   GOOGLE_CLIENT_SECRET=your_client_secret
   ANTHROPIC_API_KEY=your_anthropic_key
   NEXTAUTH_SECRET=generate_with_openssl_rand_base64_32
   NEXTAUTH_URL=http://localhost:3000
   ```

5. **Run the development server**
   ```bash
   npm run dev
   ```

6. **Open the app**

   Visit [http://localhost:3000](http://localhost:3000)

## Project Structure

```
subscription-scanner/
├── app/
│   ├── api/
│   │   ├── auth/[...nextauth]/
│   │   │   └── route.ts          # NextAuth handler
│   │   ├── parse/
│   │   │   └── route.ts          # Claude AI parsing endpoint
│   │   └── scan/
│   │       └── route.ts          # Gmail scanning endpoint
│   ├── dashboard/
│   │   └── page.tsx              # Results dashboard
│   ├── privacy/
│   │   └── page.tsx              # Privacy policy
│   ├── globals.css               # Global styles
│   ├── layout.tsx                # Root layout
│   └── page.tsx                  # Landing page
├── components/
│   ├── CategoryGroup.tsx         # Category grouping component
│   ├── Footer.tsx                # Footer with trust badges
│   ├── Header.tsx                # Navigation header
│   ├── Providers.tsx             # Session provider wrapper
│   ├── ScanProgress.tsx          # Scanning progress indicator
│   ├── StatsSummary.tsx          # Stats cards
│   └── SubscriptionCard.tsx      # Individual subscription card
├── lib/
│   ├── auth.ts                   # NextAuth configuration
│   ├── claude.ts                 # Claude API helpers
│   └── gmail.ts                  # Gmail API helpers
├── types/
│   └── subscription.ts           # TypeScript types
├── .env.example                  # Environment variables template
├── next.config.js                # Next.js configuration
├── package.json                  # Dependencies
├── tailwind.config.ts            # Tailwind configuration
└── tsconfig.json                 # TypeScript configuration
```

## How It Works

1. **User Authentication**: User clicks "Connect Gmail" and authenticates via Google OAuth
2. **Email Search**: The app searches Gmail for subscription-related emails using multiple queries
3. **AI Parsing**: Each potential subscription email is sent to Claude AI for extraction
4. **Deduplication**: Multiple emails from the same service are merged into a single subscription
5. **Display**: Results are categorized, sorted, and displayed with spending totals

## API Routes

### POST /api/scan
Searches Gmail for subscription emails.

**Request Body:**
```json
{
  "maxEmails": 200
}
```

**Response:**
```json
{
  "emails": [...],
  "totalFound": 150,
  "processed": 150
}
```

### POST /api/parse
Parses emails using Claude AI to extract subscription data.

**Request Body:**
```json
{
  "emails": [
    {
      "id": "...",
      "subject": "...",
      "from": "...",
      "body": "..."
    }
  ]
}
```

**Response:**
```json
{
  "subscriptions": [...],
  "totalParsed": 50,
  "subscriptionsFound": 12
}
```

## Security & Privacy

- **Read-Only Access**: Only Gmail read permissions are requested
- **No Storage**: Email content is never stored on servers
- **Encrypted**: All connections use HTTPS
- **Session-Based**: Access tokens are cleared when session ends
- **Revocable**: Users can revoke access via Google account settings

## Development

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run linting
npm run lint
```

## License

MIT License - feel free to use this project for personal or commercial purposes.

## Contributing

Contributions are welcome! Please open an issue or submit a pull request.
