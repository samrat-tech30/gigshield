"use client";

import { TrendingUp } from "lucide-react";
import { useState } from "react";
import { apiFetch } from "../lib/apiClient";
import { computeDashboardStats } from "../lib/clientStats";

export default function SavingsProjection({ profile, jobs, onOpenSettings }) {
  const [projection, setProjection] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);
  const stats = computeDashboardStats(jobs);

  async function runProjection() {
    if (!profile?.savings_goal || !profile?.goal_deadline) {
      setStatus("Add a savings goal and deadline in settings first.");
      return;
    }

    setLoading(true);
    setStatus("Projecting savings pace...");
    try {
      const payload = await apiFetch("/api/savings-projection", {
        method: "POST",
        body: JSON.stringify({
          preferred_language: profile?.preferred_language,
          savings_goal: profile.savings_goal,
          goal_deadline: profile.goal_deadline,
          weekly_earnings_so_far: stats.total_earnings,
        }),
      });
      setProjection(payload.projection);
      setStatus("");
    } catch (error) {
      setStatus(error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="panel">
      <div className="actions" style={{ justifyContent: "space-between" }}>
        <h3>Savings Coach</h3>
        <TrendingUp color="#15803d" size={20} />
      </div>
      {!profile?.savings_goal ? (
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
      ) : (
        <button className="secondary-button" type="button" onClick={runProjection} disabled={loading}>
          {loading ? <span className="spinner" /> : null}
          {loading ? "Asking AI coach..." : "Ask AI coach"}
        </button>
      )}
      {status ? <p className="muted">{status}</p> : null}
      {projection ? <p>{projection}</p> : null}
    </div>
  );
}
