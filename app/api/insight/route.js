import { NextResponse } from "next/server";
import { callOpenAI } from "../../../lib/openai";
import { withPreferredLanguage } from "../../../lib/prompts";

export async function POST(request) {
  try {
    const { stats, preferred_language } = await request.json();

    if (!stats) {
      return NextResponse.json({ error: "Missing stats" }, { status: 400 });
    }

    const system = withPreferredLanguage(
      "You write concise weekly summaries for Indian gig workers. Use exactly 2 sentences. Be specific, encouraging, and grounded in the provided stats only.",
      preferred_language
    );
    const insight = await callOpenAI({
      system,
      maxTokens: 120,
      message: JSON.stringify({ stats }),
    });

    return NextResponse.json({ insight });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
