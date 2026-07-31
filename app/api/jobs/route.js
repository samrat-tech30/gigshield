import { NextResponse } from "next/server";
import { checkFairness } from "../../../lib/fairnessModel";
import { createSupabaseServerClient, getCurrentUser } from "../../../lib/supabaseServer";

export async function GET(request) {
  try {
    const supabase = createSupabaseServerClient(request);
    const { user, error: userError } = await getCurrentUser(supabase, request);

    if (userError) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
    const { data, error } = await supabase
      .from("jobs")
      .select("*")
      .eq("user_id", user.id)
      .gte("job_time", since)
      .order("job_time", { ascending: false });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ jobs: data || [] });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const supabase = createSupabaseServerClient(request);
    const { user, error: userError } = await getCurrentUser(supabase, request);

    if (userError) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const required = ["platform", "fare", "distance_km", "duration_min"];
    const missing = required.filter((field) => body[field] === undefined || body[field] === null);

    if (missing.length > 0) {
      return NextResponse.json({ error: `Missing fields: ${missing.join(", ")}` }, { status: 400 });
    }

    const fairness = checkFairness({
      platform: body.platform,
      distance_km: body.distance_km,
      duration_min: body.duration_min,
      actual_fare: body.fare,
    });

    const row = {
      user_id: user.id,
      platform: body.platform,
      app_name: body.app_name || null,
      fare: Number(body.fare),
      distance_km: Number(body.distance_km),
      duration_min: Number(body.duration_min),
      job_time: body.job_time || new Date().toISOString(),
      area_tag: body.area_tag || null,
      predicted_fair_fare: fairness.predicted_fair_fare,
      is_underpaid: fairness.is_underpaid,
      safety_score: body.safety_score || null,
      safety_reasoning: body.safety_reasoning || null,
      complaint_draft: body.complaint_draft || null,
    };

    const { data, error } = await supabase.from("jobs").insert(row).select("*").single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ job: data, fairness }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PATCH(request) {
  try {
    const supabase = createSupabaseServerClient(request);
    const { user, error: userError } = await getCurrentUser(supabase, request);

    if (userError) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();

    if (!body.id) {
      return NextResponse.json({ error: "Missing job id" }, { status: 400 });
    }

    const allowed = [
      "safety_score",
      "safety_reasoning",
      "complaint_draft",
      "area_tag",
      "app_name",
    ];
    const updates = {};

    for (const field of allowed) {
      if (body[field] !== undefined) {
        updates[field] = body[field];
      }
    }

    const { data, error } = await supabase
      .from("jobs")
      .update(updates)
      .eq("id", body.id)
      .eq("user_id", user.id)
      .select("*")
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ job: data });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
