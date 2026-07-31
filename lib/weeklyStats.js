function isNightJob(job) {
  const hour = new Date(job.job_time || job.created_at || Date.now()).getHours();
  return hour >= 20 || hour < 6;
}

export function computeWeeklyStats(jobs) {
  const rows = Array.isArray(jobs) ? jobs : [];
  const flaggedJobs = rows.filter((job) => Boolean(job.is_underpaid));
  const nightFlagged = flaggedJobs.filter(isNightJob);
  const totalMinutes = rows.reduce((sum, job) => sum + Number(job.duration_min || 0), 0);

  return {
    total_earnings: Math.round(
      rows.reduce((sum, job) => sum + Number(job.fare || 0), 0) * 100
    ) / 100,
    job_count: rows.length,
    flagged_count: flaggedJobs.length,
    night_flagged_pct:
      flaggedJobs.length === 0 ? 0 : Math.round((nightFlagged.length / flaggedJobs.length) * 100),
    total_hours: Math.round((totalMinutes / 60) * 100) / 100,
  };
}
