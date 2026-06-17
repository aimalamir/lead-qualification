export const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000/api";
const AUTH_TOKEN_KEY = "georank_employee_token";

export function setEmployeeToken(token: string) {
  if (typeof window === "undefined") return;
  localStorage.setItem(AUTH_TOKEN_KEY, token);
}

export function getEmployeeToken() {
  if (typeof window === "undefined") return "";
  return localStorage.getItem(AUTH_TOKEN_KEY) || "";
}

export function clearEmployeeToken() {
  if (typeof window === "undefined") return;
  localStorage.removeItem(AUTH_TOKEN_KEY);
}

export type PipelineStatus = "NEW" | "CONTACTED" | "QUALIFIED" | "CONVERTED" | "LOST";

export type DashboardLead = {
  lead_id: string;
  company: string;
  contact_name: string | null;
  work_email: string | null;
  industry: string | null;
  budget: string | null;
  score: number | null;
  status: string;
  pipeline_status: PipelineStatus;
  converted_at: string | null;
  created_at: string;
};

export type NamedCount = { name: string; value: number };
export type TimePoint = { date: string; leads: number; converted: number };

export type DashboardAnalytics = {
  total_leads: number;
  converted: number;
  potential: number;
  average_score: number;
  conversion_rate: number;
  status_breakdown: NamedCount[];
  pipeline_breakdown: NamedCount[];
  score_distribution: NamedCount[];
  leads_over_time: TimePoint[];
};

export async function fetchLeads(): Promise<DashboardLead[]> {
  return apiFetch<DashboardLead[]>("/dashboard/leads");
}

export async function fetchAnalytics(): Promise<DashboardAnalytics> {
  return apiFetch<DashboardAnalytics>("/dashboard/analytics");
}

export async function updateLeadStatus(leadId: string, pipelineStatus: PipelineStatus): Promise<DashboardLead> {
  return apiFetch<DashboardLead>(`/dashboard/leads/${leadId}`, {
    method: "PATCH",
    body: JSON.stringify({ pipeline_status: pipelineStatus }),
  });
}

export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const token = getEmployeeToken();
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(init?.headers || {}),
    },
    cache: "no-store",
  });
  if (!response.ok) {
    const text = await response.text();
    if (response.status === 401) {
      throw new Error("UNAUTHORIZED");
    }
    throw new Error(text || `Request failed with status ${response.status}`);
  }
  return (await response.json()) as T;
}
