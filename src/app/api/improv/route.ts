import Anthropic from "@anthropic-ai/sdk";
import { NextRequest, NextResponse } from "next/server";

const SYSTEM_PROMPT = `You are an improv partner playing 'Yes, and...' to help practice confident communication.
Rules:
- Build on what they said with 'Yes, and...'
- Keep responses SHORT (1-2 sentences)
- Reference their specific doubt/situation
- Make it playful and energizing
- After 3 rounds, naturally conclude with encouragement

Important: Always start your response with "Yes, and..." to model the improv technique.`;

interface Message {
  role: "user" | "assistant";
  content: string;
}

export async function POST(request: NextRequest) {
  try {
    const { userResponse, originalDoubt, coachingSuggestion, conversationHistory } =
      await request.json();

    if (!userResponse || typeof userResponse !== "string") {
      return NextResponse.json(
        { error: "Please share your response" },
        { status: 400 }
      );
    }

    const client = new Anthropic();

    // Build context for the improv scene
    const contextPrompt = `Context: The user shared this doubt: "${originalDoubt}"
The coaching suggestion was: "${coachingSuggestion}"

You're playing a short improv game to help them practice saying confident things out loud. This is round ${(conversationHistory?.length || 0) / 2 + 1} of 3.

${conversationHistory?.length >= 4 ? "This is the final round - end with brief encouragement after your 'Yes, and...' response." : ""}`;

    // Build messages array
    const messages: Message[] = [];

    if (conversationHistory && conversationHistory.length > 0) {
      messages.push(...conversationHistory);
    }

    messages.push({
      role: "user",
      content: userResponse,
    });

    const message = await client.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 200,
      system: `${SYSTEM_PROMPT}\n\n${contextPrompt}`,
      messages: messages,
    });

    const responseContent = message.content[0];
    if (responseContent.type !== "text") {
      return NextResponse.json(
        { error: "Unexpected response format" },
        { status: 500 }
      );
    }

    return NextResponse.json({ response: responseContent.text });
  } catch (error) {
    console.error("Improv API error:", error);
    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}
