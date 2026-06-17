"use client";

import LeadsTable from "../components/LeadsTable";

export default function PotentialClientsPage() {
  return (
    <LeadsTable
      scope="potential"
      eyebrow="GeoRank CRM"
      heading="Potential Clients"
      subheading="Qualified prospects that have not been converted yet. Work these leads and move them down the pipeline."
    />
  );
}
