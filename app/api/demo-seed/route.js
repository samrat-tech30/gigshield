import { NextResponse } from "next/server";
import { checkFairness } from "../../../lib/fairnessModel";
import { createSupabaseServerClient, getCurrentUser } from "../../../lib/supabaseServer";

const demoJobs = [
  { platform: "delivery", app_name: "Swiggy", distance_km: 3.0, duration_min: 18, fare: 45, days_ago: 6, time: "13:00" },
  { platform: "ride", app_name: "Uber", distance_km: 8.0, duration_min: 28, fare: 120, days_ago: 6, time: "22:30", area_tag: "MG Road" },
  { platform: "delivery", app_name: "Zomato", distance_km: 5.5, duration_min: 28, fare: 70, days_ago: 6, time: "19:00" },
  { platform: "delivery", app_name: "Swiggy", distance_km: 2.0, duration_min: 15, fare: 20, days_ago: 5, time: "21:00" },
  { platform: "ride", app_name: "Ola", distance_km: 5.0, duration_min: 20, fare: 130, days_ago: 5, time: "10:00" },
  { platform: "delivery", app_name: "Zomato", distance_km: 4.0, duration_min: 22, fare: 55, days_ago: 5, time: "14:00" },
  { platform: "delivery", app_name: "Swiggy", distance_km: 3.0, duration_min: 18, fare: 45, days_ago: 4, time: "09:00" },
  { platform: "delivery", app_name: "Swiggy", distance_km: 2.5, duration_min: 16, fare: 38, days_ago: 4, time: "09:25" },
  { platform: "delivery", app_name: "Zomato", distance_km: 4.0, duration_min: 22, fare: 52, days_ago: 4, time: "09:50" },
  { platform: "delivery", app_name: "Swiggy", distance_km: 3.0, duration_min: 18, fare: 44, days_ago: 4, time: "10:15" },
  { platform: "delivery", app_name: "Zomato", distance_km: 2.0, duration_min: 15, fare: 33, days_ago: 4, time: "10:40" },
  { platform: "ride", app_name: "Uber", distance_km: 10.0, duration_min: 35, fare: 150, days_ago: 4, time: "20:00" },
  { platform: "ride", app_name: "Ola", distance_km: 6.5, duration_min: 24, fare: 160, days_ago: 4, time: "21:00" },
  { platform: "delivery", app_name: "Swiggy", distance_km: 6.0, duration_min: 30, fare: 60, days_ago: 3, time: "12:00" },
  { platform: "ride", app_name: "Uber", distance_km: 12.0, duration_min: 42, fare: 290, days_ago: 3, time: "17:00" },
  { platform: "delivery", app_name: "Zomato", distance_km: 3.0, duration_min: 18, fare: 45, days_ago: 2, time: "13:30" },
  { platform: "ride", app_name: "Ola", distance_km: 8.0, duration_min: 28, fare: 195, days_ago: 2, time: "09:00" },
  { platform: "delivery", app_name: "Swiggy", distance_km: 5.5, duration_min: 28, fare: 45, days_ago: 1, time: "23:00", area_tag: "outskirts" },
];

function demoJobTime(daysAgo, time) {
  const [hours, minutes] = time.split(":").map(Number);
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  date.setHours(hours, minutes, 0, 0);
  return date.toISOString();
}

async function getAuthorizedSupabase(request) {
  const supabase = createSupabaseServerClient(request);
  const { user, error } = await getCurrentUser(supabase, request);

  if (error) {
    return { supabase: null, user: null, response: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };
  }

  return { supabase, user, response: null };
}

export async function POST(request) {
  try {
    const { supabase, user, response } = await getAuthorizedSupabase(request);

    if (response) return response;

    const rows = demoJobs.map((job) => {
      const fairness = checkFairness({
        platform: job.platform,
        distance_km: job.distance_km,
        duration_min: job.duration_min,
        actual_fare: job.fare,
      });

      return {
        user_id: user.id,
        platform: job.platform,
        app_name: job.app_name,
        fare: job.fare,
        distance_km: job.distance_km,
        duration_min: job.duration_min,
        job_time: demoJobTime(job.days_ago, job.time),
        area_tag: job.area_tag || null,
        predicted_fair_fare: fairness.predicted_fair_fare,
        is_underpaid: fairness.is_underpaid,
        safety_score: null,
        safety_reasoning: null,
        complaint_draft: null,
      };
    });

    const { data, error } = await supabase
      .from("jobs")
      .insert(rows)
      .select("*")
      .order("job_time", { ascending: false });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ inserted_count: data?.length || 0, jobs: data || [] }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(request) {
  try {
    const body = await request.json().catch(() => ({}));
    const note = String(body.note || "").toLowerCase();

    if (!note.includes("demo reset")) {
      return NextResponse.json(
        { error: "Include a note containing 'demo reset' to confirm deletion." },
        { status: 400 }
      );
    }

    const { supabase, user, response } = await getAuthorizedSupabase(request);

    if (response) return response;

    const { error } = await supabase.from("jobs").delete().eq("user_id", user.id);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ deleted: true });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
