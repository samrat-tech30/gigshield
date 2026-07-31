"use client";

export function computeDashboardStats(jobs) {
  const rows = Array.isArray(jobs) ? jobs : [];
  const total = rows.reduce((sum, job) => sum + Number(job.fare || 0), 0);
  const minutes = rows.reduce((sum, job) => sum + Number(job.duration_min || 0), 0);
  const flagged = rows.filter((job) => job.is_underpaid);
  const byPlatform = rows.reduce((acc, job) => {
    const key = job.app_name || job.platform || "other";
    acc[key] = (acc[key] || 0) + Number(job.fare || 0);
    return acc;
  }, {});

  return {
    total_earnings: Math.round(total * 100) / 100,
    job_count: rows.length,
    flagged_count: flagged.length,
    total_hours: Math.round((minutes / 60) * 100) / 100,
    by_platform: byPlatform,
  };
}
