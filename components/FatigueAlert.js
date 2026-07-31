"use client";

import { Activity } from "lucide-react";
import { useState } from "react";
import { apiFetch } from "../lib/apiClient";

export default function FatigueAlert({ preferredLanguage }) {
  const [result, setResult] = useState(null);
  const [status, setStatus] = useState("");

  async function checkFatigue() {
    setStatus("Checking today's shift pattern...");
    try {
      const payload = await apiFetch("/api/fatigue-check", {
        method: "POST",
        body: JSON.stringify({ preferred_language: preferredLanguage }),
      });
      setResult(payload);
      setStatus("");
    } catch (error) {
      setStatus(error.message);
    }
  }

  return (
    <div className="panel">
      <div className="actions" style={{ justifyContent: "space-between" }}>
        <h3>Fatigue Check</h3>
        <Activity color="#b45309" size={20} />
      </div>
      <p>Checks total hours today and short gaps between jobs before asking AI to phrase a check-in.</p>
      <button className="secondary-button" type="button" onClick={checkFatigue}>
        Run check
      </button>
      {status ? <p className="muted">{status}</p> : null}
      {result ? (
        <div className="empty">
          {result.is_fatigued ? result.message : "No fatigue risk pattern found today."}
          {result.pattern ? (
            <div className="muted">
              {result.pattern.total_hours} hours · {result.pattern.short_gap_count} short gaps
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
