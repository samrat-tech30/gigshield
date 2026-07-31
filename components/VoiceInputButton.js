"use client";

import { Mic } from "lucide-react";
import { useState } from "react";

export default function VoiceInputButton({ onTranscript, label = "Speak" }) {
  const [listening, setListening] = useState(false);

  function startListening() {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert("Voice input works best in Chrome with the Web Speech API enabled.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "en-IN";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.onstart = () => setListening(true);
    recognition.onend = () => setListening(false);
    recognition.onerror = () => setListening(false);
    recognition.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript;
      if (transcript) onTranscript(transcript);
    };
    recognition.start();
  }

  return (
    <button className="secondary-button" type="button" onClick={startListening}>
      <Mic size={16} />
      {listening ? "Listening..." : label}
    </button>
  );
}
