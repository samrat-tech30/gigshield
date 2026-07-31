"use client";

import { FileScan } from "lucide-react";
import { useState } from "react";
import { createWorker } from "tesseract.js";

function extractJobFields(text) {
  const lower = text.toLowerCase();
  const fareMatch = text.match(/(?:₹|rs\.?|inr)?\s*(\d+(?:\.\d{1,2})?)\s*(?:₹|rs|rupees)?/i);
  const distanceMatch = lower.match(/(\d+(?:\.\d+)?)\s*(?:km|kilometer|kilometre)/);
  const durationMatch = lower.match(/(\d+(?:\.\d+)?)\s*(?:min|mins|minute|minutes)/);
  const platform = lower.includes("ride") || lower.includes("cab") || lower.includes("uber")
    ? "ride"
    : "delivery";

  return {
    platform,
    fare: fareMatch ? Number(fareMatch[1]) : "",
    distance_km: distanceMatch ? Number(distanceMatch[1]) : "",
    duration_min: durationMatch ? Number(durationMatch[1]) : "",
  };
}

export default function OCRUpload({ onExtract }) {
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleFile(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    setLoading(true);
    setStatus("Reading screenshot...");
    const worker = await createWorker("eng");

    try {
      const result = await worker.recognize(file);
      onExtract(extractJobFields(result.data.text), result.data.text);
      setStatus("Screenshot parsed. Please confirm the values before saving.");
    } catch (error) {
      setStatus(error.message);
    } finally {
      await worker.terminate();
      setLoading(false);
      event.target.value = "";
    }
  }

  return (
    <div className="panel">
      <h3>Screenshot Scan</h3>
      <p>Upload a payout screenshot. OCR extracts likely fare, distance, and duration.</p>
      <label className="secondary-button" style={{ width: "max-content", opacity: loading ? 0.7 : 1 }}>
        {loading ? <span className="spinner" /> : <FileScan size={16} />}
        {loading ? "Reading..." : "Upload screenshot"}
        <input accept="image/*" disabled={loading} hidden type="file" onChange={handleFile} />
      </label>
      {status ? <p className="muted">{status}</p> : null}
    </div>
  );
}
