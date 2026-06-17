"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { clearEmployeeToken, fetchAnalytics, getEmployeeToken, type DashboardAnalytics } from "@/lib/api";
import styles from "./dashboard.module.css";

const ACCENT = "#1a3cff";
const GREEN = "#0f7a5a";
const STATUS_COLORS: Record<string, string> = {
  HOT: "#ab1723",
  WARM: "#c8922a",
  COLD: "#1a3cff",
  PENDING: "#9aa0ad",
};

export default function DashboardOverview() {
  const router = useRouter();
  const [analytics, setAnalytics] = useState<DashboardAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        if (!getEmployeeToken()) {
          router.replace("/dashboard/login");
          return;
        }
        setAnalytics(await fetchAnalytics());
      } catch (err) {
        if (err instanceof Error && err.message === "UNAUTHORIZED") {
          clearEmployeeToken();
          router.replace("/dashboard/login");
          return;
        }
        setError("Unable to load analytics right now.");
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, [router]);

  const stats = analytics
    ? [
        { label: "Total Leads", value: analytics.total_leads },
        { label: "Potential Clients", value: analytics.potential },
        { label: "Converted Clients", value: analytics.converted, accent: true },
        { label: "Average GEO Score", value: analytics.average_score },
        { label: "Conversion Rate", value: `${analytics.conversion_rate}%` },
      ]
    : [];

  return (
    <>
      <div className={styles.pageHead}>
        <div>
          <p className={styles.eyebrow}>GeoRank CRM</p>
          <h1 className={styles.heading}>Overview</h1>
          <p className={styles.subheading}>
            Pipeline health, lead quality, and conversion analytics across all inbound GEO audits.
          </p>
        </div>
      </div>

      {loading ? <p className={styles.notice}>Loading analytics…</p> : null}
      {error ? <p className={styles.errorNotice}>{error}</p> : null}

      {analytics ? (
        <>
          <section className={styles.statsGrid}>
            {stats.map((item) => (
              <article key={item.label} className={styles.statCard}>
                <p className={styles.statLabel}>{item.label}</p>
                <p className={`${styles.statValue} ${item.accent ? styles.statAccent : ""}`}>{item.value}</p>
              </article>
            ))}
          </section>

          <section className={styles.chartsGrid}>
            <article className={`${styles.chartCard} ${styles.chartCardFull}`}>
              <h2 className={styles.chartTitle}>Leads over time</h2>
              <div className={styles.chartBody}>
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={analytics.leads_over_time} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                    <defs>
                      <linearGradient id="leadsFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={ACCENT} stopOpacity={0.35} />
                        <stop offset="100%" stopColor={ACCENT} stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="convFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={GREEN} stopOpacity={0.35} />
                        <stop offset="100%" stopColor={GREEN} stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="date" tick={{ fontSize: 11 }} stroke="#9aa0ad" />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11 }} stroke="#9aa0ad" />
                    <Tooltip />
                    <Legend />
                    <Area
                      type="monotone"
                      dataKey="leads"
                      name="New leads"
                      stroke={ACCENT}
                      fill="url(#leadsFill)"
                      strokeWidth={2}
                    />
                    <Area
                      type="monotone"
                      dataKey="converted"
                      name="Converted"
                      stroke={GREEN}
                      fill="url(#convFill)"
                      strokeWidth={2}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </article>

            <article className={styles.chartCard}>
              <h2 className={styles.chartTitle}>Lead type breakdown</h2>
              <div className={styles.chartBody}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={analytics.status_breakdown}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={55}
                      outerRadius={90}
                      paddingAngle={2}
                    >
                      {analytics.status_breakdown.map((entry) => (
                        <Cell key={entry.name} fill={STATUS_COLORS[entry.name] ?? ACCENT} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </article>

            <article className={styles.chartCard}>
              <h2 className={styles.chartTitle}>Pipeline stages</h2>
              <div className={styles.chartBody}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analytics.pipeline_breakdown} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                    <XAxis dataKey="name" tick={{ fontSize: 10 }} stroke="#9aa0ad" />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11 }} stroke="#9aa0ad" />
                    <Tooltip cursor={{ fill: "rgba(26,60,255,0.06)" }} />
                    <Bar dataKey="value" name="Leads" fill={ACCENT} radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </article>

            <article className={`${styles.chartCard} ${styles.chartCardFull}`}>
              <h2 className={styles.chartTitle}>GEO score distribution</h2>
              <div className={styles.chartBody}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analytics.score_distribution} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} stroke="#9aa0ad" />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11 }} stroke="#9aa0ad" />
                    <Tooltip cursor={{ fill: "rgba(26,60,255,0.06)" }} />
                    <Bar dataKey="value" name="Leads" fill={GREEN} radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </article>
          </section>
        </>
      ) : null}
    </>
  );
}
