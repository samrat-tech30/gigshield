"use client";

import { Users } from "lucide-react";
import { useState } from "react";
import { apiFetch } from "../lib/apiClient";

export default function CommunityBenchmark() {
  const [platform, setPlatform] = useState("delivery");
  const [distance, setDistance] = useState("5");
  const [benchmark, setBenchmark] = useState(null);
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);

  async function runBenchmark(event) {
    event.preventDefault();
    setLoading(true);
    setStatus("Checking simulated community fares...");
    try {
      const payload = await apiFetch("/api/community-benchmark", {
        method: "POST",
        body: JSON.stringify({ platform, distance_km: distance }),
      });
      setBenchmark(payload);
      setStatus("");
    } catch (error) {
      setStatus(error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="panel" onSubmit={runBenchmark}>
      <div className="actions" style={{ justifyContent: "space-between" }}>
        <h3>Community Benchmark</h3>
        <Users color="#2563eb" size={20} />
      </div>
      <p>Compares against simulated crowdsourced fares within ±1 km.</p>
      <div className="form-grid">
        <div className="field">
          <label>Platform</label>
          <select value={platform} onChange={(e) => setPlatform(e.target.value)}>
            <option value="delivery">Delivery</option>
            <option value="ride">Ride</option>
          </select>
        </div>
        <div className="field">
          <label>Distance</label>
          <input type="number" step="0.1" value={distance} onChange={(e) => setDistance(e.target.value)} />
        </div>
      </div>
      <div className="actions" style={{ marginTop: 12 }}>
        <button className="secondary-button" type="submit" disabled={loading}>
          {loading ? <span className="spinner" /> : null}
          {loading ? "Checking..." : "Check median"}
        </button>
        {status ? <span className="muted">{status}</span> : null}
      </div>
      {benchmark ? (
        <p>
          Median fare ₹{benchmark.median_fare || "not enough data"} from {benchmark.sample_size} similar
          reports.
        </p>
      ) : null}
    </form>
  );
}
