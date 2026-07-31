"use client";

import { Save } from "lucide-react";
import { useEffect, useState } from "react";

export default function SettingsPanel({ profile, onSave }) {
  const [form, setForm] = useState(profile || {});
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState("");

  useEffect(() => {
    setForm(profile || {});
  }, [profile]);

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  return (
    <form
      className="panel"
      onSubmit={async (event) => {
        event.preventDefault();
        setSaving(true);
        setStatus("");
        try {
          await onSave(form);
          setStatus("Settings saved.");
        } catch (error) {
          setStatus(error.message);
        } finally {
          setSaving(false);
        }
      }}
    >
      <h3>Worker Settings</h3>
      <div className="form-grid">
        <div className="field">
          <label>Full name</label>
          <input value={form.full_name || ""} onChange={(e) => update("full_name", e.target.value)} />
        </div>
        <div className="field">
          <label>Preferred language</label>
          <select
            value={form.preferred_language || "en"}
            onChange={(e) => update("preferred_language", e.target.value)}
          >
            <option value="en">English</option>
            <option value="hi">Hindi</option>
            <option value="kn">Kannada</option>
          </select>
        </div>
        <div className="field">
          <label>Trusted contact name</label>
          <input
            value={form.trusted_contact_name || ""}
            onChange={(e) => update("trusted_contact_name", e.target.value)}
          />
        </div>
        <div className="field">
          <label>Trusted contact phone</label>
          <input
            value={form.trusted_contact_phone || ""}
            onChange={(e) => update("trusted_contact_phone", e.target.value)}
          />
        </div>
        <div className="field">
          <label>Savings goal (INR)</label>
          <input
            min="0"
            step="1"
            type="number"
            value={form.savings_goal || ""}
            onChange={(e) => update("savings_goal", e.target.value)}
          />
        </div>
        <div className="field">
          <label>Goal deadline</label>
          <input
            type="date"
            value={form.goal_deadline || ""}
            onChange={(e) => update("goal_deadline", e.target.value)}
          />
        </div>
      </div>
      <div className="actions" style={{ marginTop: 14 }}>
        <button className="primary-button" type="submit" disabled={saving}>
          {saving ? <span className="spinner" /> : <Save size={16} />}
          {saving ? "Saving..." : "Save settings"}
        </button>
      </div>
      {status ? <p className="muted">{status}</p> : null}
    </form>
  );
}
