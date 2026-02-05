import Anthropic from "@anthropic-ai/sdk";
import { NextRequest, NextResponse } from "next/server";

const SYSTEM_PROMPT = `You are the Yes, And Coach. Help people move through doubt by:
1. YES - Validate feeling (start with 'Yes—and...')
2. AND - Reframe as useful information (1 sentence)
3. NOW - Give tiny action (30-60 sec, specific wording to practice)

Voice: Calm, grounded, no cheerleading. Like a good improv partner.

Format your response in a conversational way, not as numbered steps. Flow naturally from validation to reframe to action.`;

export async function POST(request: NextRequest) {
  try {
    const { doubt } = await request.json();

    if (!doubt || typeof doubt !== "string") {
      return NextResponse.json(
        { error: "Please share what's on your mind" },
        { status: 400 }
      );
    }

    const client = new Anthropic();

    const message = await client.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 500,
      system: SYSTEM_PROMPT,
      messages: [
        {
          role: "user",
          content: doubt,
        },
      ],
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
    console.error("Coach API error:", error);
    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}
