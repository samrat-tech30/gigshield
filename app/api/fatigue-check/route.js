import { NextResponse } from "next/server";
import { callOpenAI } from "../../../lib/openai";
import { withPreferredLanguage } from "../../../lib/prompts";
import { createSupabaseServerClient, getCurrentUser } from "../../../lib/supabaseServer";

function startOfTodayIso() {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  return start.toISOString();
}

function startOfWeekIso() {
  return new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
}

function localDateKey(value) {
  const date = new Date(value);
  return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
}

function endTime(job) {
  return new Date(new Date(job.job_time).getTime() + Number(job.duration_min || 0) * 60 * 1000);
}

function computeFatiguePattern(jobs) {
  const sorted = [...jobs].sort((a, b) => new Date(a.job_time) - new Date(b.job_time));
  const totalMinutes = sorted.reduce((sum, job) => sum + Number(job.duration_min || 0), 0);
  let shortGapCount = 0;

  for (let index = 1; index < sorted.length; index += 1) {
    const previousEnd = endTime(sorted[index - 1]);
    const nextStart = new Date(sorted[index].job_time);
    const gapMinutes = (nextStart - previousEnd) / (60 * 1000);

    if (gapMinutes < 15) {
      shortGapCount += 1;
    }
  }

  return {
    total_hours: Math.round((totalMinutes / 60) * 100) / 100,
    short_gap_count: shortGapCount,
    job_count: sorted.length,
    is_fatigued: totalMinutes / 60 > 10 || shortGapCount >= 4,
  };
}

async function getTodaysJobs(request) {
  const supabase = createSupabaseServerClient(request);
  const { user, error: userError } = await getCurrentUser(supabase, request);

  if (userError) {
    return { jobs: null, error: "Unauthorized", status: 401 };
  }

  const { data: todaysJobs, error: todayError } = await supabase
    .from("jobs")
    .select("*")
    .eq("user_id", user.id)
    .gte("job_time", startOfTodayIso())
    .order("job_time", { ascending: true });

  if (todayError) {
    return { jobs: null, error: todayError.message, status: 500 };
  }

  if (todaysJobs?.length) {
    return { jobs: todaysJobs, error: null, status: 200 };
  }

  const { data: recentJobs, error: recentError } = await supabase
    .from("jobs")
    .select("*")
    .eq("user_id", user.id)
    .gte("job_time", startOfWeekIso())
    .order("job_time", { ascending: false });

  if (recentError) {
    return { jobs: null, error: recentError.message, status: 500 };
  }

  if (!recentJobs?.length) {
    return { jobs: [], error: null, status: 200 };
  }

  const jobsByDay = recentJobs.reduce((acc, job) => {
    const key = localDateKey(job.job_time);
    acc[key] = acc[key] || [];
    acc[key].push(job);
    return acc;
  }, {});
  const dayGroups = Object.values(jobsByDay).map((dayJobs) =>
    dayJobs.sort((a, b) => new Date(a.job_time) - new Date(b.job_time))
  );
  const fatiguedDay = dayGroups.find((dayJobs) => computeFatiguePattern(dayJobs).is_fatigued);

  return { jobs: fatiguedDay || dayGroups[0] || [], error: null, status: 200 };
}

async function handleFatigueCheck(request) {
  const body = await request.json().catch(() => ({}));
  const preferredLanguage = body.preferred_language;
  let jobs = Array.isArray(body.jobs) ? body.jobs : null;

  if (!jobs) {
    const result = await getTodaysJobs(request);
    if (result.error) {
      return NextResponse.json({ error: result.error }, { status: result.status });
    }
    jobs = result.jobs;
  }

  const pattern = computeFatiguePattern(jobs);

  if (!pattern.is_fatigued) {
    return NextResponse.json({ is_fatigued: false, message: null, pattern });
  }

  const system = withPreferredLanguage(
    "You write gentle, specific fatigue check-ins for Indian gig workers. Mention the pattern provided, avoid judgment, and suggest a practical rest or safety step in one short message.",
    preferredLanguage
  );
  const message = await callOpenAI({
    system,
    maxTokens: 160,
    message: JSON.stringify({ pattern }),
  });

  return NextResponse.json({ is_fatigued: true, message, pattern });
}

export async function POST(request) {
  try {
    return await handleFatigueCheck(request);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
