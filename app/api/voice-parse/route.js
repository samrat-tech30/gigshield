import { NextResponse } from "next/server";
import { callOpenAI } from "../../../lib/openai";
import { extractJsonObject, withPreferredLanguage } from "../../../lib/prompts";

export async function POST(request) {
  try {
    const { transcript, preferred_language } = await request.json();

    if (!transcript) {
      return NextResponse.json({ error: "Missing transcript" }, { status: 400 });
    }

    const system = withPreferredLanguage(
      "Extract job details from speech-to-text. Respond only with JSON in this shape: {\"platform\":\"delivery|ride|other|null\",\"distance_km\":number|null,\"duration_min\":number|null,\"fare\":number|null}. Do not include markdown or explanation.",
      preferred_language
    );
    const text = await callOpenAI({
      system,
      maxTokens: 120,
      message: String(transcript),
    });
    const parsed = extractJsonObject(text);

    return NextResponse.json({
      platform: parsed.platform || null,
      distance_km: parsed.distance_km === null ? null : Number(parsed.distance_km),
      duration_min: parsed.duration_min === null ? null : Number(parsed.duration_min),
      fare: parsed.fare === null ? null : Number(parsed.fare),
    });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
