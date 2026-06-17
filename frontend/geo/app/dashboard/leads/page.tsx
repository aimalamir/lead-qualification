"use client";

import LeadsTable from "../components/LeadsTable";

export default function AllLeadsPage() {
  return (
    <LeadsTable
      scope="all"
      eyebrow="GeoRank CRM"
      heading="All Leads"
      subheading="Every inbound lead from the AI audit chat. Filter by lead type and pipeline stage to prioritize outreach."
    />
  );
}
