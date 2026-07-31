"use client";

import { AlertTriangle, Clock, IndianRupee, ListChecks } from "lucide-react";
import { computeDashboardStats } from "../lib/clientStats";

export default function Dashboard({ jobs, profile, weeklyInsight, onGenerateInsight }) {
  const stats = computeDashboardStats(jobs);
  const maxPlatform = Math.max(1, ...Object.values(stats.by_platform));
  const savingsGoal = Number(profile?.savings_goal || 0);
  const progress = savingsGoal ? Math.min(100, Math.round((stats.total_earnings / savingsGoal) * 100)) : 0;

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
            <div className="empty">Log jobs from multiple apps to compare all earnings together.</div>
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
            <div className="empty">Add a savings goal in settings to unlock progress tracking.</div>
          )}
        </div>
      </div>

      <div className="panel">
        <div className="actions" style={{ justifyContent: "space-between" }}>
          <div>
            <h3>AI Weekly Insight</h3>
            <p>Grounded in earnings, flagged jobs, night risk, and hours.</p>
          </div>
          <button className="secondary-button" type="button" onClick={() => onGenerateInsight(stats)}>
            <Clock size={16} />
            Generate
          </button>
        </div>
        {weeklyInsight ? <p>{weeklyInsight}</p> : <div className="empty">Generate a short weekly summary for the demo.</div>}
      </div>

      {stats.flagged_count > 0 ? (
        <div className="panel">
          <span className="badge danger">
            <AlertTriangle size={14} />
            {stats.flagged_count} job{stats.flagged_count > 1 ? "s" : ""} may be underpaid
          </span>
        </div>
      ) : null}
    </div>
  );
}
