"use client";

import { Send } from "lucide-react";
import { useState } from "react";
import { apiFetch } from "../lib/apiClient";
import VoiceInputButton from "./VoiceInputButton";

export default function ChatAdvisor({ jobs, preferredLanguage }) {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      text: "Ask about a fare, complaint, rights question, or safer working pattern.",
    },
  ]);
  const [loading, setLoading] = useState(false);

  async function send(text = message) {
    if (!text.trim()) return;

    const userText = text.trim();
    setMessage("");
    setMessages((current) => [...current, { role: "user", text: userText }]);
    setLoading(true);

    try {
      const payload = await apiFetch("/api/chat", {
        method: "POST",
        body: JSON.stringify({
          message: userText,
          preferred_language: preferredLanguage,
          jobContext: {
            recent_jobs: jobs.slice(0, 5),
          },
        }),
      });
      setMessages((current) => [...current, { role: "assistant", text: payload.reply }]);
    } catch (error) {
      setMessages((current) => [...current, { role: "assistant", text: error.message }]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="panel">
      <h3>Rights Advisor</h3>
      <div className="chat-box">
        {messages.map((item, index) => (
          <div className={`message ${item.role}`} key={`${item.role}-${index}`}>
            {item.text}
          </div>
        ))}
        {loading ? <div className="message assistant">Thinking...</div> : null}
      </div>
      <div className="actions" style={{ marginTop: 12 }}>
        <input
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") send();
          }}
          placeholder="Ask me things like 'what are my rights as a delivery worker?'"
          disabled={loading}
        />
        <button className="icon-button" type="button" onClick={() => send()} title="Send" disabled={loading}>
          {loading ? <span className="spinner" /> : <Send size={18} />}
        </button>
        <VoiceInputButton label="Ask by voice" onTranscript={(text) => send(text)} />
      </div>
    </div>
  );
}
