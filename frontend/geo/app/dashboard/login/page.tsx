"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

import { API_BASE_URL, setEmployeeToken } from "@/lib/api";

type LoginResponse = {
  access_token: string;
  employee_email: string;
  token_type: string;
};

export default function DashboardLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      if (!response.ok) {
        throw new Error("Invalid credentials.");
      }
      const data = (await response.json()) as LoginResponse;
      setEmployeeToken(data.access_token);
      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to login");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main style={{ minHeight: "100vh", display: "grid", placeItems: "center", background: "#0b1220", color: "#e6eefc" }}>
      <form
        onSubmit={handleSubmit}
        style={{
          width: "100%",
          maxWidth: 420,
          background: "#121a2b",
          border: "1px solid #21304a",
          borderRadius: 18,
          padding: "1.5rem",
          boxShadow: "0 16px 40px rgba(0,0,0,0.35)",
        }}
      >
        <h1 style={{ margin: 0, fontSize: "1.4rem" }}>GeoRank Employee Login</h1>
        <p style={{ color: "#9db2d8", marginTop: "0.5rem" }}>Dashboard access is restricted to authorized employees.</p>
        <label style={{ display: "block", marginTop: "1rem" }}>
          Email
          <input
            required
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@georank.com"
            style={{
              display: "block",
              width: "100%",
              marginTop: "0.4rem",
              padding: "0.7rem 0.8rem",
              borderRadius: 10,
              border: "1px solid #30415f",
              background: "#0f1728",
              color: "#e6eefc",
            }}
          />
        </label>
        <label style={{ display: "block", marginTop: "0.8rem" }}>
          Password
          <input
            required
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            style={{
              display: "block",
              width: "100%",
              marginTop: "0.4rem",
              padding: "0.7rem 0.8rem",
              borderRadius: 10,
              border: "1px solid #30415f",
              background: "#0f1728",
              color: "#e6eefc",
            }}
          />
        </label>
        {error ? <p style={{ color: "#fca5a5", marginTop: "0.8rem" }}>{error}</p> : null}
        <button
          type="submit"
          disabled={submitting}
          style={{
            marginTop: "1rem",
            width: "100%",
            border: "none",
            borderRadius: 10,
            padding: "0.75rem",
            fontWeight: 700,
            background: "linear-gradient(90deg,#22c55e,#06b6d4)",
            color: "#03121f",
            cursor: "pointer",
          }}
        >
          {submitting ? "Signing in..." : "Sign In"}
        </button>
      </form>
    </main>
  );
}
