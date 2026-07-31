"use client";

import { AlertTriangle, Briefcase, Clock, IndianRupee, ListChecks, PlusCircle, Sparkles } from "lucide-react";
import { computeDashboardStats } from "../lib/clientStats";

function UnderpaidSummary({ job }) {
  const predicted = Number(job.predicted_fair_fare || 0);
  const fare = Number(job.fare || 0);

  if (!job.is_underpaid || !predicted) {
    return <span className="badge good">Fair</span>;
  }

  const percentLess = Math.max(0, Math.round(((predicted - fare) / predicted) * 100));
  return <span className="badge danger">Underpaid · paid {percentLess}% less</span>;
}

export default function Dashboard({
  jobs,
  profile,
  weeklyInsight,
  onGenerateInsight,
  onLogFirstJob,
  onSeedDemo,
  onOpenSettings,
  insightLoading = false,
  demoSeedLoading = false,
}) {
  const stats = computeDashboardStats(jobs);
  const isEmpty = stats.job_count === 0;
  const maxPlatform = Math.max(1, ...Object.values(stats.by_platform));
  const savingsGoal = Number(profile?.savings_goal || 0);
  const progress = savingsGoal ? Math.min(100, Math.round((stats.total_earnings / savingsGoal) * 100)) : 0;

  if (isEmpty) {
    return (
      <div className="panel empty-dashboard">
        <div className="empty-icon">
          <Briefcase size={24} />
        </div>
        <div>
          <h3>No jobs logged yet</h3>
          <p>Your dashboard will fill in once you log a trip, or you can load demo jobs for a judging walkthrough.</p>
        </div>
        <div className="actions">
          <button className="primary-button primary-hero-action" type="button" onClick={onLogFirstJob}>
            <PlusCircle size={18} />
            Log your first job
          </button>
          <button
            className="secondary-button"
            type="button"
            onClick={onSeedDemo}
            disabled={demoSeedLoading}
          >
            {demoSeedLoading ? <span className="spinner" /> : <Sparkles size={16} />}
            {demoSeedLoading ? "Adding demo data..." : "Try with demo data"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="grid">
      <div className="grid four grid three">
        <div className="panel metric">
          <span>Weekly earnings</span>
          <strong>₹{stats.total_earnings}</strong>
        </div>
        <div className="panel metric">
          <span>Jobs logged</span>
          <strong>{stats.job_count}</strong>
        </div>
        <div className="panel metric">
          <span>Possible underpayments</span>
          <strong>{stats.flagged_count}</strong>
        </div>
        <div className="panel metric">
          <span>Hours worked</span>
          <strong>{stats.total_hours}</strong>
        </div>
      </div>

      <div className="grid two">
        <div className="panel">
          <div className="actions" style={{ justifyContent: "space-between" }}>
            <h3>Platform Aggregator</h3>
            <ListChecks color="#0f766e" size={20} />
          </div>
          {Object.keys(stats.by_platform).length === 0 ? (
            <div className="empty">Your earnings chart will appear here after your first job.</div>
          ) : (
            Object.entries(stats.by_platform).map(([platform, total]) => (
              <div className="chart-row" key={platform}>
                <span>{platform}</span>
                <div className="bar-track">
                  <div className="bar-fill" style={{ width: `${(total / maxPlatform) * 100}%` }} />
                </div>
                <strong>₹{Math.round(total)}</strong>
              </div>
            ))
          )}
        </div>

        <div className="panel">
          <div className="actions" style={{ justifyContent: "space-between" }}>
            <h3>Savings Goal</h3>
            <IndianRupee color="#15803d" size={20} />
          </div>
          {savingsGoal ? (
            <>
              <p>
                ₹{stats.total_earnings} of ₹{savingsGoal} by {profile?.goal_deadline || "your deadline"}
              </p>
              <div className="progress-track">
                <div className="progress-fill" style={{ width: `${progress}%` }} />
              </div>
            </>
          ) : (
            <div className="empty">
              Set a savings goal in Settings.
              {onOpenSettings ? (
                <div className="actions" style={{ marginTop: 12 }}>
                  <button className="secondary-button" type="button" onClick={onOpenSettings}>
                    Open Settings
                  </button>
                </div>
              ) : null}
            </div>
          )}
        </div>
      </div>

      <div className="panel">
        <div className="actions" style={{ justifyContent: "space-between" }}>
          <div>
            <h3>AI Weekly Insight</h3>
            <p>Grounded in earnings, flagged jobs, night risk, and hours.</p>
          </div>
          <button
            className="secondary-button"
            type="button"
            onClick={() => onGenerateInsight(stats)}
            disabled={insightLoading}
          >
            {insightLoading ? <span className="spinner" /> : <Clock size={16} />}
            {insightLoading ? "Generating..." : "Generate"}
          </button>
        </div>
        {weeklyInsight ? (
          <p>{weeklyInsight}</p>
        ) : (
          <div className="empty">Log a few jobs this week and I will summarize how you are doing.</div>
        )}
      </div>

      {stats.flagged_count > 0 ? (
        <div className="panel">
          <div className="actions" style={{ justifyContent: "space-between" }}>
            <span className="badge danger">
              <AlertTriangle size={14} />
              {stats.flagged_count} underpaid job{stats.flagged_count > 1 ? "s" : ""}
            </span>
          </div>
          <div className="flagged-list">
            {jobs
              .filter((job) => job.is_underpaid)
              .slice(0, 3)
              .map((job) => (
                <div className="flagged-row" key={job.id}>
                  <span>{job.app_name || job.platform} · ₹{job.fare}</span>
                  <UnderpaidSummary job={job} />
                </div>
              ))}
          </div>
        </div>
      ) : (
        <div className="panel empty">No underpaid jobs yet. We will flag anything that looks unfair the moment you log one.</div>
      )}
    </div>
  );
}
