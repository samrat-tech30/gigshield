"use client";

import { MapPin, Siren } from "lucide-react";
import { useState } from "react";
import { apiFetch } from "../lib/apiClient";

export default function UnsafeButton({ profile, latestJob }) {
  const [message, setMessage] = useState("");
  const phone = profile?.trusted_contact_phone || "";

  function fallbackMessage(position) {
    if (!position) {
      return `I feel unsafe right now${latestJob ? ` during a ${latestJob.platform} job` : ""}. Please call or check on me.`;
    }

    const { latitude, longitude } = position.coords;
    return `I feel unsafe right now. I am near ${latitude.toFixed(5)}, ${longitude.toFixed(5)}${
      latestJob ? ` during a ${latestJob.platform} job near ${latestJob.area_tag || "my current area"}` : ""
    }. Please check on me.`;
  }

  function triggerUnsafe() {
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        try {
          const payload = await apiFetch("/api/unsafe-alert", {
            method: "POST",
            body: JSON.stringify({
              latitude,
              longitude,
              latestJob,
              trusted_contact_name: profile?.trusted_contact_name,
              preferred_language: profile?.preferred_language,
            }),
          });
          setMessage(payload.message);
        } catch {
          setMessage(fallbackMessage(position));
        }
      },
      () => {
        setMessage(fallbackMessage(null));
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  }

  return (
    <div className="panel">
      <div className="actions" style={{ justifyContent: "space-between" }}>
        <h3>I Feel Unsafe</h3>
        <Siren color="#b42318" size={20} />
      </div>
      <p>Drafts a location-sharing alert for your trusted contact.</p>
      <button className="danger-button" type="button" onClick={triggerUnsafe}>
        <MapPin size={16} />
        Prepare alert
      </button>
      {message ? (
        <>
          <textarea readOnly value={message} />
          <div className="actions">
            <button className="secondary-button" type="button" onClick={() => navigator.clipboard.writeText(message)}>
              Copy message
            </button>
            {phone ? (
              <a className="secondary-button" href={`sms:${phone}?body=${encodeURIComponent(message)}`}>
                Open SMS
              </a>
            ) : null}
          </div>
        </>
      ) : null}
    </div>
  );
}
