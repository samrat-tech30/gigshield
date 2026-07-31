import { NextResponse } from "next/server";
import { callOpenAI } from "../../../lib/openai";
import { withPreferredLanguage } from "../../../lib/prompts";

export async function POST(request) {
  try {
    const { latitude, longitude, trusted_contact_name, latestJob, preferred_language } =
      await request.json();

    if (latitude === undefined || longitude === undefined) {
      return NextResponse.json({ error: "Missing latitude or longitude" }, { status: 400 });
    }

    const system = withPreferredLanguage(
      "Draft one urgent but calm safety alert text message for an Indian gig worker to send to a trusted contact. Include the coordinates, ask the contact to call or check in, and avoid extra explanation.",
      preferred_language
    );
    const message = await callOpenAI({
      system,
      maxTokens: 140,
      message: JSON.stringify({
        latitude,
        longitude,
        trusted_contact_name: trusted_contact_name || "my trusted contact",
        latestJob: latestJob || null,
      }),
    });

    return NextResponse.json({ message });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
