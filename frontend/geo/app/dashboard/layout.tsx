"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

import { clearEmployeeToken, fetchAnalytics, getEmployeeToken, type DashboardAnalytics } from "@/lib/api";
import styles from "./dashboard.module.css";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Overview", exact: true, countKey: null },
  { href: "/dashboard/leads", label: "All Leads", exact: false, countKey: "total_leads" as const },
  { href: "/dashboard/potential", label: "Potential Clients", exact: false, countKey: "potential" as const },
  { href: "/dashboard/clients", label: "Clients", exact: false, countKey: "converted" as const },
];

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [analytics, setAnalytics] = useState<DashboardAnalytics | null>(null);

  const isLogin = pathname === "/dashboard/login";

  useEffect(() => {
    if (isLogin) return;
    if (!getEmployeeToken()) return;
    fetchAnalytics()
      .then(setAnalytics)
      .catch(() => setAnalytics(null));
  }, [isLogin, pathname]);

  if (isLogin) {
    return <>{children}</>;
  }

  const countFor = (key: "total_leads" | "potential" | "converted" | null) => {
    if (!key || !analytics) return null;
    return analytics[key];
  };

  return (
    <div className={styles.shell}>
      <aside className={styles.sidebar}>
        <span className={styles.brand}>
          <span className={styles.brandDot} />
          GeoRank
        </span>

        <p className={styles.navSection}>CRM</p>
        {NAV_ITEMS.map((item) => {
          const active = item.exact ? pathname === item.href : pathname.startsWith(item.href);
          const count = countFor(item.countKey);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`${styles.navLink} ${active ? styles.navLinkActive : ""}`}
            >
              <span>{item.label}</span>
              {count !== null ? <span className={styles.navCount}>{count}</span> : null}
            </Link>
          );
        })}

        <div className={styles.sidebarFooter}>
          <button
            type="button"
            className={styles.ghostButton}
            style={{ width: "100%" }}
            onClick={() => {
              clearEmployeeToken();
              router.push("/dashboard/login");
            }}
          >
            Logout
          </button>
        </div>
      </aside>

      <main className={styles.content}>{children}</main>
    </div>
  );
}
