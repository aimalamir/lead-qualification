"use client";

import LeadsTable from "../components/LeadsTable";

export default function ClientsPage() {
  return (
    <LeadsTable
      scope="clients"
      eyebrow="GeoRank CRM"
      heading="Clients"
      subheading="Converted accounts. These leads have been marked as Converted in the pipeline."
    />
  );
}
