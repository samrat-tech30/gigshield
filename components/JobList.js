"use client";

import { AlertTriangle, FileText, ShieldAlert } from "lucide-react";
import { useState } from "react";

function paidLessText(job) {
  const predicted = Number(job.predicted_fair_fare || 0);
  const fare = Number(job.fare || 0);

  if (!job.is_underpaid || !predicted) return null;

  const percentLess = Math.max(0, Math.round(((predicted - fare) / predicted) * 100));
  return `You were paid ${percentLess}% less than expected`;
}

export default function JobList({ jobs, onDraftComplaint, onSafetyScore }) {
  const [loadingAction, setLoadingAction] = useState("");

  if (!jobs.length) {
    return <div className="empty">No underpaid jobs yet. We will flag anything that looks unfair the moment you log one.</div>;
  }

  async function runJobAction(actionKey, callback, job) {
    setLoadingAction(`${actionKey}-${job.id}`);
    try {
      await callback(job);
    } finally {
      setLoadingAction("");
    }
  }

  return (
    <div className="job-list">
      {jobs.map((job) => (
        <article className="job-card" key={job.id}>
          <div className="job-head">
            <div>
              <strong>₹{job.fare}</strong>
              <div className="muted">
                {job.app_name || job.platform} · {job.distance_km} km · {job.duration_min} min
              </div>
            </div>
            <span className={`badge ${job.is_underpaid ? "danger" : "good"}`}>
              {job.is_underpaid ? "Underpaid" : "Fair"}
            </span>
          </div>
          <div className="actions">
            <span className="badge">What this trip should have paid: ₹{job.predicted_fair_fare || "-"}</span>
            {paidLessText(job) ? <span className="badge danger">{paidLessText(job)}</span> : null}
            {job.safety_score ? (
              <span className="badge warn">
                <ShieldAlert size={14} />
                Safety {job.safety_score}/10
              </span>
            ) : null}
          </div>
          {job.safety_reasoning ? <p className="muted">{job.safety_reasoning}</p> : null}
          <div className="actions">
            {job.is_underpaid ? (
              <button
                className="secondary-button"
                type="button"
                onClick={() => runJobAction("complaint", onDraftComplaint, job)}
                disabled={loadingAction === `complaint-${job.id}`}
              >
                {loadingAction === `complaint-${job.id}` ? <span className="spinner" /> : <FileText size={16} />}
                {loadingAction === `complaint-${job.id}` ? "Drafting..." : "Draft complaint"}
              </button>
            ) : null}
            <button
              className="secondary-button"
              type="button"
              onClick={() => runJobAction("safety", onSafetyScore, job)}
              disabled={loadingAction === `safety-${job.id}`}
            >
              {loadingAction === `safety-${job.id}` ? <span className="spinner" /> : <AlertTriangle size={16} />}
              {loadingAction === `safety-${job.id}` ? "Checking..." : "Safety score"}
            </button>
          </div>
        </article>
      ))}
    </div>
  );
}
