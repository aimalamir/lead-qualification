"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";

import {
  apiFetch,
  clearEmployeeToken,
  getEmployeeToken,
  updateLeadStatus,
  type PipelineStatus,
} from "@/lib/api";
import styles from "../../dashboard.module.css";

type ChatItem = {
  id: string;
  role: "user" | "assistant";
  content: string;
};

type LeadSummary = {
  id: string;
  company_name: string | null;
  website: string | null;
  industry: string | null;
  company_size: string | null;
  primary_service: string | null;
  marketing_challenge: string | null;
  first_name: string | null;
  last_name: string | null;
  work_email: string | null;
  budget: string | null;
  pipeline_status: PipelineStatus;
  created_at: string;
};

type Qualification = {
  seo_maturity: string;
  content_maturity: string;
  authority_level: string;
  entity_clarity: string;
  ai_readiness: string;
  marketing_budget: string;
  content_frequency: string;
  lead_sources: string;
};

type Score = {
  authority_score: number;
  content_score: number;
  visibility_score: number;
  readiness_score: number;
  total_score: number;
  status: string;
};

type Report = {
  summary: string;
  pain_points: string[];
  opportunities: string[];
  recommendations: string[];
};

type LeadDetailPayload = {
  lead: LeadSummary;
  conversation: ChatItem[];
  qualification: Qualification | null;
  score: Score | null;
  report: Report | null;
  recommended_services: string[];
};

const PIPELINE_STAGES: PipelineStatus[] = ["NEW", "CONTACTED", "QUALIFIED", "CONVERTED", "LOST"];

export default function LeadDetailPage() {
  const params = useParams<{ leadId: string }>();
  const leadId = params.leadId;
  const router = useRouter();
  const [data, setData] = useState<LeadDetailPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [stage, setStage] = useState<PipelineStatus>("NEW");
  const [savingStage, setSavingStage] = useState(false);

  useEffect(() => {
    const load = async () => {
      if (!leadId) return;
      try {
        if (!getEmployeeToken()) {
          router.replace("/dashboard/login");
          return;
        }
        const payload = await apiFetch<LeadDetailPayload>(`/dashboard/leads/${leadId}`);
        setData(payload);
        setStage(payload.lead.pipeline_status);
      } catch (err) {
        if (err instanceof Error && err.message === "UNAUTHORIZED") {
          clearEmployeeToken();
          router.replace("/dashboard/login");
          return;
        }
        setError("Unable to load lead details.");
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, [leadId, router]);

  const saveStage = async (nextStage: PipelineStatus) => {
    if (!leadId) return;
    setSavingStage(true);
    setError("");
    try {
      await updateLeadStatus(leadId, nextStage);
      setStage(nextStage);
    } catch {
      setError("Could not update pipeline stage.");
    } finally {
      setSavingStage(false);
    }
  };

  const score = data?.score;
  const radarData = score
    ? [
        { metric: "Authority", value: score.authority_score },
        { metric: "Content", value: score.content_score },
        { metric: "Visibility", value: score.visibility_score },
        { metric: "Readiness", value: score.readiness_score },
      ]
    : [];

  const contactName = data
    ? [data.lead.first_name, data.lead.last_name].filter(Boolean).join(" ").trim()
    : "";

  return (
    <>
      <button type="button" className={styles.backLink} onClick={() => router.push("/dashboard/leads")}>
        ← Back to leads
      </button>

      {loading ? <p className={styles.notice}>Loading lead details…</p> : null}
      {error ? <p className={styles.errorNotice}>{error}</p> : null}

      {data ? (
        <>
          <div className={styles.detailTop}>
            <div>
              <p className={styles.eyebrow}>Lead detail</p>
              <h1 className={styles.heading}>{data.lead.company_name || contactName || "Unnamed lead"}</h1>
              <p className={styles.subheading}>
                {[data.lead.website, data.lead.industry, data.lead.budget].filter(Boolean).join(" · ") || "—"}
              </p>
            </div>
            <div className={styles.stageControls}>
              <select
                className={styles.select}
                value={stage}
                disabled={savingStage}
                onChange={(event) => void saveStage(event.target.value as PipelineStatus)}
              >
                {PIPELINE_STAGES.map((option) => (
                  <option key={option} value={option}>
                    {option.charAt(0) + option.slice(1).toLowerCase()}
                  </option>
                ))}
              </select>
              {stage !== "CONVERTED" ? (
                <button
                  type="button"
                  className={styles.primaryButton}
                  disabled={savingStage}
                  onClick={() => void saveStage("CONVERTED")}
                >
                  Mark as Client
                </button>
              ) : (
                <span className={`${styles.badge} ${styles.statushot}`} style={{ background: "#e4f5ef", color: "#0f7a5a" }}>
                  Converted Client
                </span>
              )}
            </div>
          </div>

          <section className={styles.statsGrid} style={{ marginTop: "1.2rem" }}>
            <article className={styles.statCard}>
              <p className={styles.statLabel}>Total GEO Score</p>
              <p className={`${styles.statValue} ${styles.statAccent}`}>{score?.total_score ?? "—"}</p>
              <p className={styles.statHint}>{score?.status ?? "Pending"}</p>
            </article>
            <article className={styles.statCard}>
              <p className={styles.statLabel}>Contact</p>
              <p className={styles.statValue} style={{ fontSize: "1.1rem" }}>{contactName || "—"}</p>
              <p className={styles.statHint}>{data.lead.work_email || "No email captured"}</p>
            </article>
            <article className={styles.statCard}>
              <p className={styles.statLabel}>Budget</p>
              <p className={styles.statValue} style={{ fontSize: "1.1rem" }}>{data.lead.budget || "—"}</p>
              <p className={styles.statHint}>Industry: {data.lead.industry || "—"}</p>
            </article>
          </section>

          <section className={styles.detailGrid}>
            <article className={styles.card}>
              <h2 className={styles.cardTitle}>Score breakdown</h2>
              <div className={styles.chartBody}>
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart data={radarData} outerRadius="75%">
                    <PolarGrid />
                    <PolarAngleAxis dataKey="metric" tick={{ fontSize: 12 }} />
                    <PolarRadiusAxis domain={[0, 25]} tick={{ fontSize: 10 }} />
                    <Radar dataKey="value" stroke="#1a3cff" fill="#1a3cff" fillOpacity={0.35} />
                    <Tooltip />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </article>

            <article className={styles.card}>
              <h2 className={styles.cardTitle}>Qualification</h2>
              <div className={styles.kvList}>
                <div className={styles.kvRow}>
                  <span>SEO maturity</span>
                  <span>{data.qualification?.seo_maturity ?? "—"}</span>
                </div>
                <div className={styles.kvRow}>
                  <span>Content maturity</span>
                  <span>{data.qualification?.content_maturity ?? "—"}</span>
                </div>
                <div className={styles.kvRow}>
                  <span>Authority</span>
                  <span>{data.qualification?.authority_level ?? "—"}</span>
                </div>
                <div className={styles.kvRow}>
                  <span>Entity clarity</span>
                  <span>{data.qualification?.entity_clarity ?? "—"}</span>
                </div>
                <div className={styles.kvRow}>
                  <span>AI readiness</span>
                  <span>{data.qualification?.ai_readiness ?? "—"}</span>
                </div>
                <div className={styles.kvRow}>
                  <span>Lead sources</span>
                  <span>{data.qualification?.lead_sources ?? "—"}</span>
                </div>
              </div>
            </article>

            <article className={styles.card}>
              <h2 className={styles.cardTitle}>Recommended services</h2>
              <div className={styles.serviceList}>
                {data.recommended_services.map((service) => (
                  <span key={service} className={styles.serviceTag}>
                    {service}
                  </span>
                ))}
              </div>
            </article>

            <article className={styles.card}>
              <h2 className={styles.cardTitle}>AI visibility report</h2>
              <p style={{ color: "var(--ink-mid)" }}>{data.report?.summary || "Report pending."}</p>
              {data.report?.recommendations?.length ? (
                <>
                  <h3 className={styles.cardTitle} style={{ fontSize: "0.9rem", marginTop: "0.9rem" }}>
                    Recommendations
                  </h3>
                  <ul className={styles.bullets}>
                    {data.report.recommendations.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </>
              ) : null}
            </article>

            <article className={`${styles.card} ${styles.cardFull}`}>
              <h2 className={styles.cardTitle}>Discovery conversation</h2>
              {data.conversation.map((message) => (
                <div
                  key={message.id}
                  className={`${styles.convoMsg} ${message.role === "assistant" ? styles.convoAi : styles.convoUser}`}
                >
                  <span className={styles.convoRole}>{message.role === "assistant" ? "AI Strategist" : "Lead"}</span>
                  {message.content}
                </div>
              ))}
            </article>
          </section>
        </>
      ) : null}
    </>
  );
}
