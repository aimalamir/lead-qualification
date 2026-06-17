"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";

import { apiFetch } from "@/lib/api";
import styles from "./chat.module.css";

type ChatItem = {
  id: string;
  role: "user" | "assistant";
  content: string;
  created_at: string;
};

type ChatPostResponse = {
  success: boolean;
  assistant_message?: string | null;
  question_count: number;
  max_questions: number;
  completed: boolean;
};

export default function ChatPage() {
  const params = useParams<{ leadId: string }>();
  const leadId = params.leadId;
  const [messages, setMessages] = useState<ChatItem[]>([]);
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [completed, setCompleted] = useState(false);
  const [questionProgress, setQuestionProgress] = useState({ current: 0, max: 12 });

  const refreshHistory = useCallback(async () => {
    if (!leadId) return;
    try {
      setError("");
      const data = await apiFetch<ChatItem[]>(`/chat/${leadId}`);
      setMessages(data);
      const assistantMessages = data.filter((item) => item.role === "assistant").length;
      setQuestionProgress((prev) => ({ ...prev, current: assistantMessages }));
    } catch {
      setError("Unable to load conversation.");
    } finally {
      setLoading(false);
    }
  }, [leadId]);

  useEffect(() => {
    if (!leadId) return;
    let active = true;
    (async () => {
      try {
        const data = await apiFetch<ChatItem[]>(`/chat/${leadId}`);
        if (!active) return;
        setMessages(data);
        const assistantMessages = data.filter((item) => item.role === "assistant").length;
        setQuestionProgress((prev) => ({ ...prev, current: assistantMessages }));
      } catch {
        if (!active) return;
        setError("Unable to load conversation.");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [leadId]);

  const sendMessage = async () => {
    if (!leadId) return;
    if (!draft.trim()) return;
    setSending(true);
    setError("");
    try {
      const response = await apiFetch<ChatPostResponse>(`/chat/${leadId}`, {
        method: "POST",
        body: JSON.stringify({ role: "user", content: draft.trim() }),
      });
      setQuestionProgress({ current: response.question_count, max: response.max_questions });
      if (response.completed) {
        setCompleted(true);
      }
      setDraft("");
      await refreshHistory();
    } catch {
      setError("Unable to send message. Please try again.");
    } finally {
      setSending(false);
    }
  };

  const progressPercent = questionProgress.max
    ? Math.min(100, Math.round((questionProgress.current / questionProgress.max) * 100))
    : 0;

  return (
    <main className={styles.page}>
      <section className={styles.card}>
        <header className={styles.header}>
          <div>
            <p className={styles.eyebrow}>Discovery Assistant</p>
            <h1>AI Discovery Chat</h1>
            <p className={styles.meta}>Lead ID: {leadId}</p>
          </div>
        </header>

        <div className={styles.progressRow}>
          <p>
            Question Progress: {questionProgress.current}/{questionProgress.max}
          </p>
          <span>{progressPercent}% complete</span>
        </div>
        <div className={styles.progressTrack} aria-hidden="true">
          <div className={styles.progressFill} style={{ width: `${progressPercent}%` }} />
        </div>

        {loading ? <p className={styles.notice}>Loading conversation...</p> : null}
        {error ? <p className={styles.error}>{error}</p> : null}

        <section className={styles.chatWrap}>
          {messages.length === 0 ? <p className={styles.notice}>No messages yet. Start the discovery chat.</p> : null}
          {messages.map((message) => (
            <div
              key={message.id}
              className={`${styles.message} ${message.role === "assistant" ? styles.assistant : styles.user}`}
            >
              <strong>{message.role === "assistant" ? "AI Strategist" : "You"}</strong>
              <p>{message.content}</p>
            </div>
          ))}
        </section>

        {!completed ? (
          <div className={styles.inputRow}>
            <input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Write your response..."
              disabled={completed}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  void sendMessage();
                }
              }}
            />
            <button type="button" className={styles.primaryButton} onClick={() => void sendMessage()} disabled={sending || completed}>
              {sending ? "Sending..." : "Send"}
            </button>
          </div>
        ) : null}

        {completed ? (
          <p className={styles.success}>
            Thank you for sharing these details. Our team will review your answers and contact you with the next steps.
          </p>
        ) : null}
      </section>
    </main>
  );
}
