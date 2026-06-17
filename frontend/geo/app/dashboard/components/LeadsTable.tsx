"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import {
  clearEmployeeToken,
  fetchLeads,
  getEmployeeToken,
  updateLeadStatus,
  type DashboardLead,
  type PipelineStatus,
} from "@/lib/api";
import styles from "../dashboard.module.css";

const STATUS_FILTERS = ["ALL", "HOT", "WARM", "COLD", "PENDING"] as const;
type StatusFilter = (typeof STATUS_FILTERS)[number];

const PIPELINE_STAGES: PipelineStatus[] = ["NEW", "CONTACTED", "QUALIFIED", "CONVERTED", "LOST"];

type Scope = "all" | "potential" | "clients";

type Props = {
  scope: Scope;
  eyebrow: string;
  heading: string;
  subheading: string;
};

export default function LeadsTable({ scope, eyebrow, heading, subheading }: Props) {
  const router = useRouter();
  const [leads, setLeads] = useState<DashboardLead[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const [pipelineFilter, setPipelineFilter] = useState<"ALL" | PipelineStatus>("ALL");
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        if (!getEmployeeToken()) {
          router.replace("/dashboard/login");
          return;
        }
        setLeads(await fetchLeads());
      } catch (err) {
        if (err instanceof Error && err.message === "UNAUTHORIZED") {
          clearEmployeeToken();
          router.replace("/dashboard/login");
          return;
        }
        setError("Unable to load leads right now.");
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, [router]);

  const scopedLeads = useMemo(() => {
    if (scope === "potential") return leads.filter((lead) => lead.pipeline_status !== "CONVERTED");
    if (scope === "clients") return leads.filter((lead) => lead.pipeline_status === "CONVERTED");
    return leads;
  }, [leads, scope]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return scopedLeads.filter((lead) => {
      if (statusFilter !== "ALL" && lead.status.toUpperCase() !== statusFilter) return false;
      if (pipelineFilter !== "ALL" && lead.pipeline_status !== pipelineFilter) return false;
      if (term) {
        const haystack = [lead.company, lead.contact_name, lead.work_email, lead.industry, lead.lead_id]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(term)) return false;
      }
      return true;
    });
  }, [scopedLeads, search, statusFilter, pipelineFilter]);

  const onChangeStage = async (leadId: string, stage: PipelineStatus) => {
    setUpdatingId(leadId);
    try {
      const updated = await updateLeadStatus(leadId, stage);
      setLeads((prev) => prev.map((lead) => (lead.lead_id === leadId ? { ...lead, ...updated } : lead)));
    } catch {
      setError("Could not update lead stage.");
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <>
      <div className={styles.pageHead}>
        <div>
          <p className={styles.eyebrow}>{eyebrow}</p>
          <h1 className={styles.heading}>{heading}</h1>
          <p className={styles.subheading}>{subheading}</p>
        </div>
      </div>

      <div className={styles.filterBar}>
        <div className={styles.field}>
          <label className={styles.fieldLabel} htmlFor="lead-search">
            Search
          </label>
          <input
            id="lead-search"
            className={styles.input}
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Company, contact, email, industry…"
          />
        </div>

        <div className={styles.field}>
          <span className={styles.fieldLabel}>Lead type</span>
          <div className={styles.pills}>
            {STATUS_FILTERS.map((status) => (
              <button
                key={status}
                type="button"
                className={`${styles.pill} ${statusFilter === status ? styles.pillActive : ""}`}
                onClick={() => setStatusFilter(status)}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        <div className={styles.field}>
          <label className={styles.fieldLabel} htmlFor="pipeline-filter">
            Pipeline stage
          </label>
          <select
            id="pipeline-filter"
            className={styles.select}
            value={pipelineFilter}
            onChange={(event) => setPipelineFilter(event.target.value as "ALL" | PipelineStatus)}
          >
            <option value="ALL">All stages</option>
            {PIPELINE_STAGES.map((stage) => (
              <option key={stage} value={stage}>
                {stage.charAt(0) + stage.slice(1).toLowerCase()}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading ? <p className={styles.notice}>Loading leads…</p> : null}
      {error ? <p className={styles.errorNotice}>{error}</p> : null}

      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Company</th>
              <th>Industry</th>
              <th>Score</th>
              <th>Lead type</th>
              <th>Pipeline stage</th>
              <th>Created</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((lead) => (
              <tr key={lead.lead_id}>
                <td>
                  <span className={styles.company}>{lead.company}</span>
                  <span className={styles.companySub}>
                    {lead.contact_name || lead.work_email || lead.lead_id.slice(0, 8)}
                  </span>
                </td>
                <td>{lead.industry || "—"}</td>
                <td>{lead.score ?? "—"}</td>
                <td>
                  <span className={`${styles.badge} ${styles[`status${lead.status.toLowerCase()}`] ?? ""}`}>
                    {lead.status}
                  </span>
                </td>
                <td>
                  <select
                    className={styles.select}
                    style={{ minHeight: 34, fontSize: "0.8rem", padding: "0 0.4rem" }}
                    value={lead.pipeline_status}
                    disabled={updatingId === lead.lead_id}
                    onChange={(event) => void onChangeStage(lead.lead_id, event.target.value as PipelineStatus)}
                  >
                    {PIPELINE_STAGES.map((stage) => (
                      <option key={stage} value={stage}>
                        {stage.charAt(0) + stage.slice(1).toLowerCase()}
                      </option>
                    ))}
                  </select>
                </td>
                <td>{new Date(lead.created_at).toLocaleDateString()}</td>
                <td>
                  <Link className={styles.linkBtn} href={`/dashboard/leads/${lead.lead_id}`}>
                    Open
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!loading && filtered.length === 0 ? <p className={styles.empty}>No leads match these filters.</p> : null}
      </div>
    </>
  );
}
