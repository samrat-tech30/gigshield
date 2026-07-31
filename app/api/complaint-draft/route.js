import { NextResponse } from "next/server";
import { callOpenAI } from "../../../lib/openai";
import { withPreferredLanguage } from "../../../lib/prompts";

export async function POST(request) {
  try {
    const { preferred_language, ...job } = await request.json();
    const required = ["fare", "distance_km", "duration_min", "predicted_fair_fare", "platform"];
    const missing = required.filter((field) => job[field] === undefined || job[field] === null);

    if (missing.length > 0) {
      return NextResponse.json({ error: `Missing fields: ${missing.join(", ")}` }, { status: 400 });
    }

    const system = withPreferredLanguage(
      "Draft a polite, factual complaint message that an Indian gig worker can send to platform support. Keep it concise, non-threatening, and focused on the underpayment facts provided.",
      preferred_language
    );
    const draft = await callOpenAI({
      system,
      maxTokens: 300,
      message: JSON.stringify({ job }),
    });

    return NextResponse.json({ complaint_draft: draft });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
