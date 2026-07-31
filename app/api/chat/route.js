import { NextResponse } from "next/server";
import { callOpenAI } from "../../../lib/openai";
import { withPreferredLanguage } from "../../../lib/prompts";

export async function POST(request) {
  try {
    const { message, jobContext, preferred_language } = await request.json();

    if (!message) {
      return NextResponse.json({ error: "Missing message" }, { status: 400 });
    }

    const system = withPreferredLanguage(
      "You are GigShield, a plain-language rights advisor for Indian gig workers. Give practical, cautious guidance grounded only in the provided job context. Do not claim to be a lawyer, do not invent laws, and suggest contacting official support or a qualified advisor for serious disputes.",
      preferred_language
    );
    const reply = await callOpenAI({
      system,
      maxTokens: 300,
      message: JSON.stringify({ message, jobContext: jobContext || null }),
    });

    return NextResponse.json({ reply });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
