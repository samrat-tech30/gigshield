"use client";

import { AlertTriangle, FileText, ShieldAlert } from "lucide-react";

export default function JobList({ jobs, onDraftComplaint, onSafetyScore }) {
  if (!jobs.length) {
    return <div className="empty">No jobs yet. Log one manually, with voice, or from a screenshot.</div>;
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
              {job.is_underpaid ? "Possible underpayment" : "Looks fair"}
            </span>
          </div>
          <div className="actions">
            <span className="badge">Model fair fare: ₹{job.predicted_fair_fare || "-"}</span>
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
              <button className="secondary-button" type="button" onClick={() => onDraftComplaint(job)}>
                <FileText size={16} />
                Draft complaint
              </button>
            ) : null}
            <button className="secondary-button" type="button" onClick={() => onSafetyScore(job)}>
              <AlertTriangle size={16} />
              Safety score
            </button>
          </div>
        </article>
      ))}
    </div>
  );
}
