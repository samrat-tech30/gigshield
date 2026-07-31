"use client";

import { PlusCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { apiFetch } from "../lib/apiClient";
import VoiceInputButton from "./VoiceInputButton";

const emptyJob = {
  platform: "delivery",
  app_name: "",
  fare: "",
  distance_km: "",
  duration_min: "",
  area_tag: "",
};

export default function JobForm({ initialJob, preferredLanguage, onCreated, onStatus }) {
  const [job, setJob] = useState({ ...emptyJob, ...(initialJob || {}) });
  const [saving, setSaving] = useState(false);
  const [parsingVoice, setParsingVoice] = useState(false);

  useEffect(() => {
    if (initialJob) {
      setJob((current) => ({ ...current, ...initialJob }));
    }
  }, [initialJob]);

  function update(field, value) {
    setJob((current) => ({ ...current, [field]: value }));
  }

  async function parseVoice(transcript) {
    setParsingVoice(true);
    onStatus(`Heard: "${transcript}"`);
    try {
      const parsed = await apiFetch("/api/voice-parse", {
        method: "POST",
        body: JSON.stringify({ transcript, preferred_language: preferredLanguage }),
      });
      setJob((current) => ({ ...current, ...parsed }));
      onStatus("Voice details added. Review before saving.");
    } catch (error) {
      onStatus(error.message);
    } finally {
      setParsingVoice(false);
    }
  }

  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    onStatus("Saving job and checking fairness...");
    try {
      const payload = await apiFetch("/api/jobs", {
        method: "POST",
        body: JSON.stringify(job),
      });
      onCreated(payload.job, payload.fairness);
      setJob(emptyJob);
      onStatus("Job saved.");
    } catch (error) {
      onStatus(error.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="panel" onSubmit={submit}>
      <div className="actions" style={{ justifyContent: "space-between" }}>
        <h3>Log Job</h3>
        <VoiceInputButton label={parsingVoice ? "Parsing..." : "Voice log"} onTranscript={parseVoice} />
      </div>
      <div className="form-grid">
        <div className="field">
          <label>Platform</label>
          <select value={job.platform} onChange={(e) => update("platform", e.target.value)}>
            <option value="delivery">Delivery</option>
            <option value="ride">Ride</option>
            <option value="other">Other</option>
          </select>
        </div>
        <div className="field">
          <label>App name</label>
          <input value={job.app_name} onChange={(e) => update("app_name", e.target.value)} />
        </div>
        <div className="field">
          <label>Fare received (INR)</label>
          <input
            min="0"
            step="0.01"
            type="number"
            value={job.fare}
            onChange={(e) => update("fare", e.target.value)}
            required
          />
        </div>
        <div className="field">
          <label>Distance (km)</label>
          <input
            min="0"
            step="0.1"
            type="number"
            value={job.distance_km}
            onChange={(e) => update("distance_km", e.target.value)}
            required
          />
        </div>
        <div className="field">
          <label>Duration (minutes)</label>
          <input
            min="1"
            step="1"
            type="number"
            value={job.duration_min}
            onChange={(e) => update("duration_min", e.target.value)}
            required
          />
        </div>
        <div className="field">
          <label>Area tag</label>
          <input value={job.area_tag} onChange={(e) => update("area_tag", e.target.value)} />
        </div>
      </div>
      <div className="actions" style={{ marginTop: 14 }}>
        <button className="primary-button" type="submit" disabled={saving}>
          {saving ? <span className="spinner" /> : <PlusCircle size={16} />}
          {saving ? "Saving..." : "Save and check"}
        </button>
      </div>
    </form>
  );
}
