"use client";

import { ShieldCheck } from "lucide-react";
import { useState } from "react";

export default function AuthPanel({ supabase, onAuthed }) {
  const [mode, setMode] = useState("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState("");

  async function submit(event) {
    event.preventDefault();
    setStatus("");

    const action =
      mode === "signup"
        ? supabase.auth.signUp({ email, password })
        : supabase.auth.signInWithPassword({ email, password });
    const { data, error } = await action;

    if (error) {
      setStatus(error.message);
      return;
    }

    setStatus(mode === "signup" ? "Account created. Check email if confirmations are enabled." : "");
    onAuthed(data.session || null);
  }

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">GS</div>
          <div>
            <h1>GigShield</h1>
            <p>Fair wages, safer shifts, clearer choices.</p>
          </div>
        </div>
        <p className="sidebar-note">
          Sign in to save jobs, see weekly patterns, compare community fares, and use AI help during
          a live demo.
        </p>
      </aside>
      <section className="main">
        <div className="topbar">
          <div>
            <h2>Worker Login</h2>
            <p>Use Supabase Email/Password auth for the prototype.</p>
          </div>
          <ShieldCheck color="#15803d" />
        </div>
        <form className="panel" onSubmit={submit}>
          <div className="actions">
            <button
              className={mode === "signin" ? "primary-button" : "secondary-button"}
              type="button"
              onClick={() => setMode("signin")}
            >
              Sign In
            </button>
            <button
              className={mode === "signup" ? "primary-button" : "secondary-button"}
              type="button"
              onClick={() => setMode("signup")}
            >
              Create Account
            </button>
          </div>
          <div className="form-grid" style={{ marginTop: 16 }}>
            <div className="field">
              <label>Email</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>
            <div className="field">
              <label>Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={6}
                required
              />
            </div>
          </div>
          <div className="actions" style={{ marginTop: 14 }}>
            <button className="primary-button" type="submit">
              {mode === "signup" ? "Create account" : "Sign in"}
            </button>
            {status ? <span className="muted">{status}</span> : null}
          </div>
        </form>
      </section>
    </main>
  );
}
