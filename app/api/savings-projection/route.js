import { NextResponse } from "next/server";
import { callOpenAI } from "../../../lib/openai";
import { withPreferredLanguage } from "../../../lib/prompts";

export async function POST(request) {
  try {
    const { savings_goal, goal_deadline, weekly_earnings_so_far, preferred_language } =
      await request.json();

    if (!savings_goal || !goal_deadline || weekly_earnings_so_far === undefined) {
      return NextResponse.json(
        { error: "Missing savings_goal, goal_deadline, or weekly_earnings_so_far" },
        { status: 400 }
      );
    }

    const system = withPreferredLanguage(
      "You help Indian gig workers think about savings goals. Project whether the worker is on pace from the provided numbers and respond with one encouraging, specific sentence.",
      preferred_language
    );
    const projection = await callOpenAI({
      system,
      maxTokens: 120,
      message: JSON.stringify({ savings_goal, goal_deadline, weekly_earnings_so_far }),
    });

    return NextResponse.json({ projection });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
