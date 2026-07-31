"use client";

import {
  BarChart3,
  Bot,
  ClipboardList,
  LogOut,
  Settings,
  ShieldCheck,
  Siren,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import AuthPanel from "../components/AuthPanel";
import ChatAdvisor from "../components/ChatAdvisor";
import CommunityBenchmark from "../components/CommunityBenchmark";
import ComplaintDraftModal from "../components/ComplaintDraftModal";
import Dashboard from "../components/Dashboard";
import FatigueAlert from "../components/FatigueAlert";
import JobForm from "../components/JobForm";
import JobList from "../components/JobList";
import OCRUpload from "../components/OCRUpload";
import SavingsProjection from "../components/SavingsProjection";
import SettingsPanel from "../components/SettingsPanel";
import UnsafeButton from "../components/UnsafeButton";
import { apiFetch } from "../lib/apiClient";
import { getSupabaseBrowserClient, hasSupabaseBrowserEnv } from "../lib/supabaseClient";

const navItems = [
  { id: "dashboard", label: "Dashboard", icon: BarChart3 },
  { id: "log", label: "Log Job", icon: ClipboardList },
  { id: "advisor", label: "AI Advisor", icon: Bot },
  { id: "safety", label: "Safety", icon: Siren },
  { id: "settings", label: "Settings", icon: Settings },
];

export default function HomePage() {
  const supabase = useMemo(() => getSupabaseBrowserClient(), []);
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState("dashboard");
  const [jobs, setJobs] = useState([]);
  const [profile, setProfile] = useState({ preferred_language: "en" });
  const [status, setStatus] = useState("");
  const [ocrJob, setOcrJob] = useState(null);
  const [weeklyInsight, setWeeklyInsight] = useState("");
  const [draft, setDraft] = useState("");
  const [insightLoading, setInsightLoading] = useState(false);
  const [demoSeedLoading, setDemoSeedLoading] = useState(false);

  const preferredLanguage = profile?.preferred_language || "en";

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session || null);
      setLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
    });

    return () => listener.subscription.unsubscribe();
  }, [supabase]);

  useEffect(() => {
    if (!session) return;
    refreshData();
  }, [session]);

  async function refreshData() {
    setStatus("Loading workspace...");
    try {
      const [jobsPayload, profilePayload] = await Promise.all([
        apiFetch("/api/jobs"),
        apiFetch("/api/profile"),
      ]);
      setJobs(jobsPayload.jobs || []);
      setProfile(profilePayload.profile || { preferred_language: "en" });
      setStatus("");
    } catch (error) {
      setStatus(error.message);
    }
  }

  async function saveProfile(nextProfile) {
    setStatus("Saving profile...");
    try {
      const payload = await apiFetch("/api/profile", {
        method: "POST",
        body: JSON.stringify(nextProfile),
      });
      setProfile(payload.profile);
      setStatus("Profile saved.");
      return payload.profile;
    } catch (error) {
      setStatus(error.message);
      throw error;
    }
  }

  async function generateInsight(stats) {
    if (!stats?.job_count) {
      setWeeklyInsight("");
      setStatus("Log a few jobs first, then GigShield can summarize your week.");
      return;
    }

    setInsightLoading(true);
    setStatus("Generating weekly insight...");
    try {
      const payload = await apiFetch("/api/insight", {
        method: "POST",
        body: JSON.stringify({ stats, preferred_language: preferredLanguage }),
      });
      setWeeklyInsight(payload.insight);
      setStatus("");
    } catch (error) {
      setStatus(error.message);
    } finally {
      setInsightLoading(false);
    }
  }

  async function seedDemoData() {
    setDemoSeedLoading(true);
    setStatus("Adding demo jobs...");
    try {
      const payload = await apiFetch("/api/demo-seed", {
        method: "POST",
        body: JSON.stringify({}),
      });
      await refreshData();
      setWeeklyInsight("");
      setStatus(`${payload.inserted_count || 18} demo jobs added.`);
    } catch (error) {
      setStatus(error.message);
    } finally {
      setDemoSeedLoading(false);
    }
  }

  async function draftComplaint(job) {
    setStatus("Drafting complaint...");
    try {
      const payload = await apiFetch("/api/complaint-draft", {
        method: "POST",
        body: JSON.stringify({ ...job, preferred_language: preferredLanguage }),
      });
      setDraft(payload.complaint_draft);
      await apiFetch("/api/jobs", {
        method: "PATCH",
        body: JSON.stringify({ id: job.id, complaint_draft: payload.complaint_draft }),
      });
      setStatus("");
    } catch (error) {
      setStatus(error.message);
    }
  }

  async function scoreSafety(job) {
    setStatus("Estimating route safety...");
    try {
      const hour = new Date(job.job_time).getHours();
      const timeOfDay = hour >= 20 || hour < 6 ? "night" : "day";
      const payload = await apiFetch("/api/safety-score", {
        method: "POST",
        body: JSON.stringify({
          time_of_day: timeOfDay,
          area_tag: job.area_tag,
          platform: job.platform,
          preferred_language: preferredLanguage,
        }),
      });
      const updated = await apiFetch("/api/jobs", {
        method: "PATCH",
        body: JSON.stringify({
          id: job.id,
          safety_score: payload.score,
          safety_reasoning: payload.reasoning,
        }),
      });
      setJobs((current) => current.map((item) => (item.id === job.id ? updated.job : item)));
      setStatus("");
    } catch (error) {
      setStatus(error.message);
    }
  }

  async function signOut() {
    await supabase.auth.signOut();
    setSession(null);
    setJobs([]);
    setProfile({ preferred_language: "en" });
  }

  if (loading) {
    return <div className="main">Loading GigShield...</div>;
  }

  if (!hasSupabaseBrowserEnv()) {
    return (
      <main className="main">
        <div className="topbar">
          <div>
            <h2>GigShield Setup Needed</h2>
            <p>Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` to `.env.local`.</p>
          </div>
        </div>
      </main>
    );
  }

  if (!session) {
    return <AuthPanel supabase={supabase} onAuthed={setSession} />;
  }

  const latestJob = jobs[0] || null;

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">GS</div>
          <div>
            <h1>GigShield</h1>
            <p>AI companion for fair wages and worker safety.</p>
          </div>
        </div>
        <nav className="nav-list">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                className={`nav-button ${view === item.id ? "active" : ""}`}
                key={item.id}
                type="button"
                onClick={() => setView(item.id)}
              >
                <Icon size={18} />
                {item.label}
              </button>
            );
          })}
        </nav>
        <p className="sidebar-note">
          Demo path: scan or voice-log a job, show fairness flag, ask the advisor, then open the
          dashboard insight.
        </p>
        <button className="nav-button" type="button" onClick={signOut}>
          <LogOut size={18} />
          Sign out
        </button>
      </aside>

      <section className="main">
        <div className="topbar">
          <div>
            <h2>{navItems.find((item) => item.id === view)?.label}</h2>
            <p>Prototype covering all 14 GigShield hackathon features.</p>
          </div>
          <span className="badge good">
            <ShieldCheck size={14} />
            RLS protected
          </span>
        </div>

        {status ? <div className="panel muted">{status}</div> : null}

        {view === "dashboard" ? (
          <>
            <Dashboard
              jobs={jobs}
              profile={profile}
              weeklyInsight={weeklyInsight}
              onGenerateInsight={generateInsight}
              onLogFirstJob={() => setView("log")}
              onSeedDemo={seedDemoData}
              onOpenSettings={() => setView("settings")}
              insightLoading={insightLoading}
              demoSeedLoading={demoSeedLoading}
            />
            {jobs.length > 0 ? (
              <>
                <div className="grid two">
                  <CommunityBenchmark />
                  <SavingsProjection profile={profile} jobs={jobs} onOpenSettings={() => setView("settings")} />
                </div>
                <div className="panel">
                  <h3>Recent Jobs</h3>
                  <JobList jobs={jobs} onDraftComplaint={draftComplaint} onSafetyScore={scoreSafety} />
                </div>
              </>
            ) : null}
          </>
        ) : null}

        {view === "log" ? (
          <div className="grid two">
            <div className="grid">
              <OCRUpload
                onExtract={(fields) => {
                  setOcrJob(fields);
                  setStatus("OCR values filled into the job form. Confirm before saving.");
                }}
              />
              <JobForm
                initialJob={ocrJob}
                preferredLanguage={preferredLanguage}
                onStatus={setStatus}
                onCreated={(job) => {
                  setJobs((current) => [job, ...current]);
                  setOcrJob(null);
                  setView("dashboard");
                }}
              />
            </div>
            <div className="panel">
              <h3>Fairness Model</h3>
              <p>
                Every saved job is compared against a small OLS regression benchmark trained
                separately for delivery and ride work.
              </p>
              <p>
                If actual fare is below 85% of predicted fair fare, GigShield flags possible
                underpayment.
              </p>
            </div>
          </div>
        ) : null}

        {view === "advisor" ? (
          <ChatAdvisor jobs={jobs} preferredLanguage={preferredLanguage} />
        ) : null}

        {view === "safety" ? (
          <div className="grid two">
            <UnsafeButton profile={profile} latestJob={latestJob} />
            <FatigueAlert preferredLanguage={preferredLanguage} />
          </div>
        ) : null}

        {view === "settings" ? <SettingsPanel profile={profile} onSave={saveProfile} /> : null}
      </section>

      <ComplaintDraftModal draft={draft} onClose={() => setDraft("")} />
    </main>
  );
}
