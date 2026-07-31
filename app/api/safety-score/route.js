import { NextResponse } from "next/server";
import { callOpenAI } from "../../../lib/openai";
import { extractJsonObject, withPreferredLanguage } from "../../../lib/prompts";

export async function POST(request) {
  try {
    const { time_of_day, area_tag, platform, preferred_language } = await request.json();

    if (!time_of_day || !platform) {
      return NextResponse.json({ error: "Missing time_of_day or platform" }, { status: 400 });
    }

    const system = withPreferredLanguage(
      "Return only JSON in this shape: {\"score\": 1-10, \"reasoning\": \"one sentence\"}. Reason about relative safety based only on time_of_day, area_tag, and platform. Do not include extra keys or markdown.",
      preferred_language
    );
    const text = await callOpenAI({
      system,
      maxTokens: 120,
      message: JSON.stringify({ time_of_day, area_tag: area_tag || null, platform }),
    });
    const result = extractJsonObject(text);

    if (!Number.isFinite(Number(result.score)) || !result.reasoning) {
      return NextResponse.json({ error: "Invalid LLM JSON response" }, { status: 502 });
    }

    return NextResponse.json({
      score: Math.max(1, Math.min(10, Number(result.score))),
      reasoning: String(result.reasoning),
    });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
