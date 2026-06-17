"use client";

import { useParams } from "next/navigation";

export default function ResultsPage() {
  const params = useParams<{ leadId: string }>();
  const leadId = params.leadId;

  return (
    <main style={{ maxWidth: 920, margin: "0 auto", padding: "2rem 1rem" }}>
      <h1>Thank You</h1>
      <p>Lead ID: {leadId}</p>
      <p>
        Thanks for completing the discovery questions. Our team will review your responses and follow up with your GEO
        audit.
      </p>
    </main>
  );
}
