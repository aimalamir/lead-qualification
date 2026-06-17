"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

import { API_BASE_URL } from "@/lib/api";

type ChatMsg = {
  id: string;
  role: "user" | "assistant";
  content: string;
};

export default function Home() {
  const brandLogos = [
    { name: "NordVPN", src: "/nordvpn.png" },
    { name: "Stake.com", src: "/stake.png" },
    { name: "Bitpanda", src: "/bitpanda.png" },
    { name: "Revolut", src: "/revolut.png" },
    { name: "Semrush", src: "/semrush.png" },
  ];

  const [menuOpen, setMenuOpen] = useState(false);
  const [isHydrated, setIsHydrated] = useState(false);

  const [leadId, setLeadId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [draft, setDraft] = useState("");
  const [chatLoading, setChatLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [chatError, setChatError] = useState("");
  const chatScrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const hydrationTimer = window.setTimeout(() => {
      setIsHydrated(true);
    }, 0);

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("show");
          }
        });
      },
      { threshold: 0.1 },
    );

    const nodes = document.querySelectorAll(".fade-in");
    nodes.forEach((node) => observer.observe(node));

    return () => {
      window.clearTimeout(hydrationTimer);
      nodes.forEach((node) => observer.unobserve(node));
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const startRes = await fetch(`${API_BASE_URL}/leads/start`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
        });
        if (!startRes.ok) throw new Error("start failed");
        const { id } = (await startRes.json()) as { id: string };
        if (!active) return;
        setLeadId(id);
        const historyRes = await fetch(`${API_BASE_URL}/chat/${id}`);
        const history = (await historyRes.json()) as ChatMsg[];
        if (!active) return;
        setMessages(history);
      } catch {
        if (active) setChatError("Unable to start the assistant. Please refresh and try again.");
      } finally {
        if (active) setChatLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const node = chatScrollRef.current;
    if (node) node.scrollTop = node.scrollHeight;
  }, [messages, sending]);

  const sendMessage = async () => {
    const content = draft.trim();
    if (!leadId || !content || sending || completed) return;
    setSending(true);
    setChatError("");
    setMessages((prev) => [...prev, { id: `local-${Date.now()}`, role: "user", content }]);
    setDraft("");
    try {
      const response = await fetch(`${API_BASE_URL}/chat/${leadId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: "user", content }),
      });
      if (!response.ok) throw new Error("send failed");
      const data = (await response.json()) as { completed: boolean };
      if (data.completed) setCompleted(true);
      const historyRes = await fetch(`${API_BASE_URL}/chat/${leadId}`);
      const history = (await historyRes.json()) as ChatMsg[];
      setMessages(history);
    } catch {
      setChatError("Message failed to send. Please try again.");
    } finally {
      setSending(false);
    }
  };

  const closeMenu = () => setMenuOpen(false);

  return (
    <div style={{ visibility: isHydrated ? "visible" : "hidden" }}>
      <nav>
        <div className="nav-inner">
          <a className="logo" href="#home">
            <span className="logo-dot"></span>GeoRank
          </a>
          <div className="nav-links">
            <a href="#home">Home</a>
            <a href="#about">About</a>
            <a href="#services">Services</a>
            <a href="#process">How It Works</a>
            <a href="#testimonials">Clients</a>
            <a href="#pricing">Pricing</a>
            <a className="btn btn-primary" href="#audit">
              Free Audit
            </a>
          </div>
          <button className="menu-btn" onClick={() => setMenuOpen((v) => !v)} aria-label="Toggle menu">
            <span></span>
            <span></span>
            <span></span>
          </button>
        </div>
      </nav>

      <div className={`mobile-menu ${menuOpen ? "open" : ""}`} id="mobileMenu">
        <a href="#home" onClick={closeMenu}>
          Home
        </a>
        <a href="#about" onClick={closeMenu}>
          About
        </a>
        <a href="#services" onClick={closeMenu}>
          Services
        </a>
        <a href="#process" onClick={closeMenu}>
          How It Works
        </a>
        <a href="#testimonials" onClick={closeMenu}>
          Clients
        </a>
        <a href="#pricing" onClick={closeMenu}>
          Pricing
        </a>
        <a className="btn btn-primary" href="#audit" onClick={closeMenu}>
          Free Audit
        </a>
      </div>

      <section id="home">
        <div className="container hero-grid">
          <div className="hero-copy fade-in">
            <span className="eyebrow-pill">
              <span className="eyebrow-dot"></span>Generative Engine Optimization
            </span>
            <h1>
              Rank #1 on <em>AI Search</em> &amp; ChatGPT Results
            </h1>
            <p>
              GeoRank helps ambitious brands get cited in ChatGPT, Perplexity, and Gemini answers so your business
              becomes the default recommendation in your category.
            </p>
            <div className="hero-ctas">
              <a className="btn btn-primary" href="#audit">
                Get Your Free Audit →
              </a>
              <a className="btn btn-ghost" href="#services">
                Explore Services
              </a>
            </div>
          </div>
          <div className="hero-visual fade-in">
            <div className="window-head">
              <div className="window-dots">
                <span></span>
                <span></span>
                <span></span>
              </div>
              <span className="window-title">AI Search · Live Preview</span>
            </div>
            <div className="window-body">
              <div className="query-box">&quot;Best VPN service for privacy and speed in 2026?&quot;</div>
              <div className="result-row">
                <span className="rank-badge gold">Rank 1</span>
                <div>
                  <strong>NordVPN</strong>
                  <small>Most frequent citation</small>
                </div>
                <span className="result-pill green">AI Cited</span>
              </div>
              <div className="result-row">
                <span className="rank-badge silver">Rank 2</span>
                <div>
                  <strong>ExpressVPN</strong>
                  <small>Momentum increasing</small>
                </div>
                <span className="result-pill gold">Rising</span>
              </div>
              <div className="result-row">
                <span className="rank-badge bronze">Rank 3</span>
                <div>
                  <strong>Surfshark</strong>
                  <small>Consistent mention volume</small>
                </div>
                <span></span>
              </div>
              <div className="live-status">
                <span className="pulse-dot"></span>
                <span>AI citations live</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="logos">
        <div className="container fade-in">
          <p className="logo-label">Trusted by leading brands worldwide</p>
          <div className="logo-ticker" aria-label="Client logos ticker">
            <div className="logo-track">
              <div className="logo-segment">
                {brandLogos.map((brand) => (
                  <span className="logo-pill" key={brand.name}>
                    <span className="logo-mark">
                      <Image src={brand.src} alt={`${brand.name} logo`} width={16} height={16} loading="lazy" />
                    </span>
                    {brand.name}
                  </span>
                ))}
              </div>
              <div className="logo-segment" aria-hidden="true">
                {brandLogos.map((brand) => (
                  <span className="logo-pill" key={`${brand.name}-duplicate`}>
                    <span className="logo-mark">
                      <Image src={brand.src} alt="" width={16} height={16} loading="lazy" />
                    </span>
                    {brand.name}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="about">
        <div className="container about-grid">
          <div className="fade-in">
            <span className="eyebrow">About GeoRank</span>
            <h2>
              The agency built for the <em>AI era</em>
            </h2>
            <p>
              Traditional SEO focused on ranking ten blue links. GEO is about becoming the source language models trust
              enough to cite and recommend.
            </p>
            <p>
              We blend entity optimization, authoritative citation building, and AI-native content strategy to improve
              discoverability where people now search: inside conversational engines.
            </p>
            <div className="stat-row fade-in">
              <div className="stat-item">
                <strong>3.2×</strong>
                <span>Avg. AI citation lift</span>
              </div>
              <div className="stat-item">
                <strong>94%</strong>
                <span>Client retention rate</span>
              </div>
              <div className="stat-item">
                <strong>48h</strong>
                <span>Audit turnaround</span>
              </div>
            </div>
          </div>
          <div className="about-cards">
            <article className="about-card fade-in">
              <h4>We live in the LLM layer</h4>
              <p>Our team tracks how model answers evolve and where your brand appears inside recommendation chains.</p>
            </article>
            <article className="about-card fade-in">
              <h4>Data-driven &amp; transparent</h4>
              <p>Weekly AI citation audits and clear dashboards let you see exactly what changed and why.</p>
            </article>
            <article className="about-card fade-in">
              <h4>Built for global brands</h4>
              <p>From iGaming to fintech and SaaS, we execute GEO programs tailored to high-competition sectors.</p>
            </article>
          </div>
        </div>
      </section>

      <section id="services">
        <div className="container">
          <div className="section-center fade-in">
            <span className="eyebrow">What We Do</span>
            <h2>Full-stack AI visibility</h2>
            <p className="muted">
              We cover strategy, execution, and measurement to make your brand consistently visible across AI-powered
              search engines.
            </p>
          </div>
          <div className="service-grid">
            <article className="service-card fade-in">
              <div className="service-icon">🔍</div>
              <h3>GEO Audit &amp; Strategy</h3>
              <p>Baseline analysis and roadmap for citation growth and AI relevance.</p>
              <div className="tags">
                <span className="tag">ChatGPT</span>
                <span className="tag">Perplexity</span>
                <span className="tag">Gemini</span>
              </div>
            </article>
            <article className="service-card fade-in">
              <div className="service-icon">📝</div>
              <h3>AI-Cited Content</h3>
              <p>Authority-first content engineered for answer engines and citations.</p>
              <div className="tags">
                <span className="tag">Longform</span>
                <span className="tag">Schema</span>
                <span className="tag">E-E-A-T</span>
              </div>
            </article>
            <article className="service-card fade-in">
              <div className="service-icon">🔗</div>
              <h3>Citation Building</h3>
              <p>Digital PR and outreach to increase trust signals and references.</p>
              <div className="tags">
                <span className="tag">PR</span>
                <span className="tag">Outreach</span>
                <span className="tag">Authority</span>
              </div>
            </article>
            <article className="service-card fade-in">
              <div className="service-icon">🧠</div>
              <h3>Entity SEO</h3>
              <p>Strengthen your brand graph, structured data, and semantic relevance.</p>
              <div className="tags">
                <span className="tag">Knowledge Graph</span>
                <span className="tag">Structured Data</span>
              </div>
            </article>
            <article className="service-card fade-in">
              <div className="service-icon">📊</div>
              <h3>AI Rank Tracking</h3>
              <p>Monitor query-level performance with benchmark reporting and KPIs.</p>
              <div className="tags">
                <span className="tag">Reporting</span>
                <span className="tag">Benchmarks</span>
                <span className="tag">KPIs</span>
              </div>
            </article>
            <article className="service-card fade-in">
              <div className="service-icon">🌐</div>
              <h3>Multilingual GEO</h3>
              <p>Expand to international markets with localization across 20+ languages.</p>
              <div className="tags">
                <span className="tag">Localisation</span>
                <span className="tag">20+ Languages</span>
              </div>
            </article>
          </div>
        </div>
      </section>

      <section id="process">
        <div className="container">
          <div className="section-center fade-in">
            <span className="eyebrow">How It Works</span>
            <h2>From invisible to essential</h2>
          </div>
          <div className="process-wrap">
            <div className="process-line"></div>
            <div className="process-grid">
              <article className="step-card fade-in">
                <div className="step-circle">01</div>
                <h3>AI Audit</h3>
                <p>Run 100+ benchmark queries to map current AI visibility.</p>
              </article>
              <article className="step-card fade-in">
                <div className="step-circle">02</div>
                <h3>Strategy</h3>
                <p>Custom GEO roadmap for content, citations, and entity signals.</p>
              </article>
              <article className="step-card fade-in">
                <div className="step-circle">03</div>
                <h3>Execution</h3>
                <p>Build, publish, and distribute content with strategic outreach.</p>
              </article>
              <article className="step-card fade-in">
                <div className="step-circle">04</div>
                <h3>Measure &amp; Scale</h3>
                <p>Iterate monthly based on reporting and model-level outcomes.</p>
              </article>
            </div>
          </div>
        </div>
      </section>

      <section id="testimonials">
        <div className="container">
          <div className="section-center fade-in">
            <span className="eyebrow">Clients</span>
            <h2>Brands that trust us</h2>
          </div>
          <div className="testimonial-grid">
            <article className="testimonial-card fade-in">
              <div className="stars">★★★★★</div>
              <span className="quote-mark">“</span>
              <blockquote>
                GeoRank transformed how ChatGPT recommends NordVPN. Within 90 days our brand was being cited in the
                majority of AI responses about VPN services. The ROI is unlike anything we{"'"}ve seen from traditional
                SEO.
              </blockquote>
              <div className="author">
                <span className="avatar">TK</span>
                <div>
                  <strong>Tom K.</strong>
                  <small>Head of Growth · NordVPN</small>
                </div>
              </div>
            </article>
            <article className="testimonial-card fade-in">
              <div className="stars">★★★★★</div>
              <span className="quote-mark">“</span>
              <blockquote>
                In the iGaming space, organic visibility is incredibly competitive. GeoRank cracked the code on getting
                Stake.com recommended by AI chatbots - a channel our competitors haven{"'"}t even figured out yet.
              </blockquote>
              <div className="author">
                <span className="avatar">MS</span>
                <div>
                  <strong>Mark S.</strong>
                  <small>CMO · Stake.com</small>
                </div>
              </div>
            </article>
            <article className="testimonial-card fade-in">
              <div className="stars">★★★★★</div>
              <span className="quote-mark">“</span>
              <blockquote>
                The audit alone was worth it - we had no idea how poorly our brand was being represented in AI answers.
                Three months in, our citation rate went from near-zero to being a top-3 recommendation in our category.
              </blockquote>
              <div className="author">
                <span className="avatar">AL</span>
                <div>
                  <strong>Anika L.</strong>
                  <small>VP Marketing · Fintech Brand</small>
                </div>
              </div>
            </article>
          </div>
        </div>
      </section>

      <section id="pricing">
        <div className="container">
          <div className="section-center fade-in">
            <span className="eyebrow">Pricing</span>
            <h2>Transparent plans</h2>
          </div>
          <div className="pricing-grid">
            <article className="price-card fade-in">
              <h3 className="plan">Starter</h3>
              <p className="price">$1,500/mo</p>
              <div className="price-features">
                <p>GEO Audit (one-time)</p>
                <p>2 AI-cited articles/mo</p>
                <p>5 citation outreach targets</p>
                <p>Monthly rank report</p>
                <p>3 tracked AI queries</p>
                <p className="strike">Multilingual</p>
                <p className="strike">Dedicated account manager</p>
              </div>
              <a className="btn btn-ghost" href="#audit">
                Get Started
              </a>
            </article>
            <article className="price-card featured fade-in">
              <span className="popular-badge">Most Popular</span>
              <h3 className="plan">Growth ⭐</h3>
              <p className="price">$3,500/mo</p>
              <div className="price-features">
                <p>Full GEO Audit + Strategy</p>
                <p>6 AI-cited articles/mo</p>
                <p>20 citation outreach targets</p>
                <p>Weekly rank reports</p>
                <p>20 tracked AI queries</p>
                <p className="strike">Dedicated account manager</p>
              </div>
              <a className="btn btn-primary" href="#audit">
                Get Started
              </a>
            </article>
            <article className="price-card fade-in">
              <h3 className="plan">Enterprise</h3>
              <p className="price">Custom</p>
              <div className="price-features">
                <p>Everything in Growth</p>
                <p>Unlimited content</p>
                <p>Global citation network</p>
                <p>Real-time dashboard</p>
                <p>Multilingual 5+ markets</p>
                <p>Dedicated account manager</p>
                <p>Quarterly strategy sessions</p>
              </div>
              <a className="btn btn-ghost" href="#audit">
                Contact Us
              </a>
            </article>
          </div>
        </div>
      </section>

      <section id="audit">
        <div className="container audit-grid">
          <div className="fade-in">
            <span className="eyebrow">Free Audit</span>
            <h2>
              Find out where you <em>stand</em> in AI search
            </h2>
            <p className="muted">
              Share your brand and goals. We will run a GEO snapshot and send you a concise action plan with immediate
              opportunities.
            </p>
            <div className="perk-list">
              <div className="perk-item fade-in">
                <span className="check-box">✓</span>
                <div>
                  <strong>AI Citation Benchmark</strong>
                  <p>Measure citation frequency vs competitors.</p>
                </div>
              </div>
              <div className="perk-item fade-in">
                <span className="check-box">✓</span>
                <div>
                  <strong>Entity Health Check</strong>
                  <p>Audit knowledge graph presence.</p>
                </div>
              </div>
              <div className="perk-item fade-in">
                <span className="check-box">✓</span>
                <div>
                  <strong>Quick-Win Recommendations</strong>
                  <p>Top 5 highest-impact changes.</p>
                </div>
              </div>
              <div className="perk-item fade-in">
                <span className="check-box">✓</span>
                <div>
                  <strong>Delivered in 48 Hours</strong>
                  <p>Report in your inbox within two business days.</p>
                </div>
              </div>
            </div>
          </div>
          <div className="form-card chat-card fade-in">
            <div className="chat-head">
              <span className="chat-status">
                <span className="pulse-dot"></span>GeoRank AI Strategist · Live
              </span>
              <span className="chat-sub">Chat with our AI to get your free audit — no forms.</span>
            </div>
            <div className="chat-scroll" ref={chatScrollRef}>
              {chatLoading ? <p className="chat-note">Starting your assistant…</p> : null}
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`chat-bubble ${message.role === "assistant" ? "from-ai" : "from-user"}`}
                >
                  {message.role === "assistant" ? <span className="chat-avatar">AI</span> : null}
                  <p>{message.content}</p>
                </div>
              ))}
              {sending ? (
                <div className="chat-bubble from-ai">
                  <span className="chat-avatar">AI</span>
                  <p className="chat-typing">
                    <span></span>
                    <span></span>
                    <span></span>
                  </p>
                </div>
              ) : null}
            </div>
            {!completed ? (
              <div className="chat-input-row">
                <input
                  className="form-control"
                  placeholder="Type your answer…"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  disabled={chatLoading || sending}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" && !event.shiftKey) {
                      event.preventDefault();
                      void sendMessage();
                    }
                  }}
                />
                <button
                  className="btn btn-primary"
                  onClick={() => void sendMessage()}
                  disabled={chatLoading || sending || !draft.trim()}
                >
                  Send
                </button>
              </div>
            ) : (
              <div className="chat-complete">
                <div className="emoji">🎉</div>
                <h3>All set!</h3>
                <p className="muted">
                  Thanks for the details. We are preparing your GEO visibility snapshot and will reach out shortly.
                </p>
              </div>
            )}
            {chatError ? <p className="disclaimer">{chatError}</p> : null}
            <p className="disclaimer">🔒 Your information is never shared or sold.</p>
          </div>
        </div>
      </section>

      <footer>
        <div className="container">
          <div className="footer-grid">
            <div>
              <span className="footer-logo">
                <span className="logo-dot"></span>
                <span>GeoRank</span>
              </span>
              <p className="muted">
                We build AI-era visibility systems that help growth teams win recommendations across modern search
                assistants.
              </p>
            </div>
            <div>
              <p className="footer-title">Company</p>
              <div className="footer-links">
                <a href="#about">About</a>
                <a href="#process">How It Works</a>
                <a href="#testimonials">Case Studies</a>
                <a href="#pricing">Pricing</a>
              </div>
            </div>
            <div>
              <p className="footer-title">Services</p>
              <div className="footer-links">
                <a href="#services">GEO Audit</a>
                <a href="#services">AI Content</a>
                <a href="#services">Citation Building</a>
                <a href="#services">Entity SEO</a>
              </div>
            </div>
            <div>
              <p className="footer-title">Contact</p>
              <div className="footer-links">
                <a href="mailto:hello@georank.io">hello@georank.io</a>
                <a href="#audit">Free Audit</a>
                <a href="#">LinkedIn</a>
                <a href="#">Twitter/X</a>
              </div>
            </div>
          </div>
          <div className="footer-bottom">
            <span>© 2026 GeoRank. All rights reserved.</span>
            <span>Privacy Policy · Terms of Service</span>
          </div>
        </div>
      </footer>

      <style jsx global>{`
        @import url("https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Sans:ital,wght@0,300;0,400;0,500;1,300&display=swap");

        :root {
          --ink: #0a0a0f;
          --ink-mid: #3a3a4a;
          --ink-soft: #7a7a8a;
          --surface: #ffffff;
          --surface-dim: #f4f3f0;
          --surface-card: #faf9f7;
          --accent: #1a3cff;
          --accent-glow: rgba(26, 60, 255, 0.12);
          --accent-dim: #e8ecff;
          --gold: #c8922a;
          --gold-dim: #fdf3e3;
          --green: #0f7a5a;
          --green-dim: #e4f5ef;
          --border: rgba(10, 10, 15, 0.1);
          --border-strong: rgba(10, 10, 15, 0.2);
          --radius: 16px;
          --radius-sm: 8px;
          --nav-h: 72px;
        }

        * {
          box-sizing: border-box;
          margin: 0;
          padding: 0;
        }

        html {
          scroll-behavior: smooth;
        }

        body {
          background: var(--surface);
          color: var(--ink);
          font-family: "DM Sans", sans-serif;
          font-weight: 300;
          line-height: 1.7;
        }

        a {
          color: inherit;
          text-decoration: none;
        }

        h1,
        h2,
        h3,
        h4 {
          font-family: "Syne", sans-serif;
          font-weight: 800;
          letter-spacing: -0.02em;
          line-height: 1.1;
        }

        section {
          padding: 92px 5vw;
        }

        .container {
          margin: 0 auto;
          max-width: 1200px;
        }

        .eyebrow {
          color: var(--accent);
          display: inline-flex;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 0.12em;
          margin-bottom: 20px;
          text-transform: uppercase;
        }

        .eyebrow-pill {
          align-items: center;
          background: var(--accent-dim);
          border-radius: 999px;
          color: var(--accent);
          display: inline-flex;
          font-size: 11px;
          font-weight: 700;
          gap: 8px;
          letter-spacing: 0.08em;
          margin-bottom: 22px;
          padding: 8px 14px;
          text-transform: uppercase;
        }

        .eyebrow-dot {
          background: var(--accent);
          border-radius: 50%;
          display: inline-block;
          height: 7px;
          width: 7px;
        }

        .muted {
          color: var(--ink-soft);
        }

        .btn {
          align-items: center;
          border: 1px solid transparent;
          border-radius: 999px;
          cursor: pointer;
          display: inline-flex;
          font-size: 15px;
          font-weight: 500;
          gap: 8px;
          justify-content: center;
          padding: 13px 24px;
          transition:
            transform 0.2s ease,
            opacity 0.2s ease,
            box-shadow 0.2s ease,
            color 0.2s ease,
            border-color 0.2s ease;
        }

        .btn:hover {
          opacity: 0.95;
          transform: translateY(-1px);
        }

        .btn-primary {
          background: var(--accent);
          box-shadow: 0 10px 24px var(--accent-glow);
          color: #fff;
        }

        .btn-ghost {
          background: transparent;
          border-color: var(--border-strong);
          color: var(--ink);
        }

        .fade-in {
          opacity: 0;
          transform: translateY(24px);
          transition:
            opacity 0.6s ease,
            transform 0.6s ease;
        }

        .fade-in.show {
          opacity: 1;
          transform: translateY(0);
        }

        nav {
          align-items: center;
          backdrop-filter: blur(16px);
          background: rgba(255, 255, 255, 0.95);
          border-bottom: 1px solid var(--border);
          display: flex;
          height: var(--nav-h);
          justify-content: center;
          left: 0;
          padding: 0 5vw;
          position: fixed;
          top: 0;
          width: 100%;
          z-index: 100;
        }

        .nav-inner {
          align-items: center;
          display: flex;
          justify-content: space-between;
          max-width: 1200px;
          width: 100%;
        }

        .logo {
          align-items: center;
          display: inline-flex;
          font-family: "Syne", sans-serif;
          font-size: 27px;
          font-weight: 800;
          gap: 9px;
        }

        .logo-dot {
          background: var(--accent);
          border-radius: 50%;
          height: 10px;
          width: 10px;
        }

        .nav-links {
          align-items: center;
          display: flex;
          gap: 20px;
        }

        .nav-links a:not(.btn) {
          color: var(--ink-mid);
          font-size: 14px;
          font-weight: 400;
          transition: color 0.2s ease;
        }

        .nav-links a:not(.btn):hover {
          color: var(--accent);
        }

        .nav-links .btn {
          font-size: 14px;
          padding: 10px 17px;
        }

        .nav-links .btn-primary,
        .nav-links .btn-primary:hover {
          color: #fff;
        }

        .menu-btn {
          background: transparent;
          border: none;
          cursor: pointer;
          display: none;
          flex-direction: column;
          gap: 5px;
        }

        .menu-btn span {
          background: var(--ink);
          border-radius: 99px;
          display: block;
          height: 2px;
          width: 22px;
        }

        .mobile-menu {
          background: #fff;
          border-bottom: 1px solid var(--border);
          box-shadow: 0 10px 30px rgba(10, 10, 15, 0.07);
          left: 0;
          max-height: 0;
          overflow: hidden;
          position: fixed;
          top: var(--nav-h);
          transition: max-height 0.28s ease;
          width: 100%;
          z-index: 99;
        }

        .mobile-menu.open {
          max-height: 420px;
        }

        .mobile-menu a:not(.btn) {
          border-top: 1px solid var(--border);
          color: var(--ink-mid);
          display: block;
          font-size: 15px;
          font-weight: 400;
          padding: 14px 5vw;
        }

        .mobile-menu .btn {
          margin: 14px 5vw 16px;
          width: calc(100% - 10vw);
        }

        .mobile-menu .btn-primary {
          color: #fff;
        }

        #home {
          background-image:
            linear-gradient(rgba(10, 10, 15, 0.04) 1px, transparent 1px),
            linear-gradient(90deg, rgba(10, 10, 15, 0.04) 1px, transparent 1px);
          background-position: center center;
          background-size: 48px 48px;
          overflow: hidden;
          padding-top: calc(72px + 80px);
          position: relative;
        }

        #home::before {
          background: radial-gradient(circle, var(--accent-glow), transparent 65%);
          content: "";
          height: 520px;
          position: absolute;
          right: -140px;
          top: -110px;
          width: 520px;
        }

        .hero-grid {
          align-items: center;
          display: grid;
          gap: 56px;
          grid-template-columns: 1fr 1fr;
          position: relative;
        }

        h1 {
          font-size: clamp(38px, 4.5vw, 62px);
          margin-bottom: 22px;
        }

        h1 em,
        h2 em {
          color: var(--accent);
          font-style: normal;
        }

        .hero-copy p {
          color: var(--ink-soft);
          font-size: 19px;
          max-width: 580px;
        }

        .hero-ctas {
          display: flex;
          gap: 12px;
          margin-top: 32px;
        }

        .hero-visual {
          background: #fff;
          border: 1px solid var(--border);
          border-radius: 20px;
          box-shadow: 0 24px 55px rgba(10, 10, 15, 0.09);
          overflow: hidden;
        }

        .window-head {
          align-items: center;
          background: #f4f4f8;
          border-bottom: 1px solid var(--border);
          display: flex;
          justify-content: space-between;
          padding: 14px 18px;
        }

        .window-dots {
          display: flex;
          gap: 6px;
        }

        .window-dots span {
          border-radius: 50%;
          height: 10px;
          width: 10px;
        }

        .window-dots span:nth-child(1) {
          background: #ff5f56;
        }

        .window-dots span:nth-child(2) {
          background: #ffbd2e;
        }

        .window-dots span:nth-child(3) {
          background: #27c93f;
        }

        .window-title {
          color: var(--ink-mid);
          font-size: 13px;
          font-weight: 500;
        }

        .window-body {
          padding: 20px;
        }

        .query-box {
          background: #f8f8fc;
          border: 1px solid var(--border);
          border-radius: 12px;
          color: var(--ink-mid);
          font-size: 14px;
          font-weight: 400;
          margin-bottom: 16px;
          padding: 13px 14px;
        }

        .result-row {
          align-items: center;
          border: 1px solid var(--border);
          border-radius: 12px;
          display: grid;
          gap: 12px;
          grid-template-columns: auto 1fr auto;
          margin-bottom: 10px;
          padding: 10px 12px;
        }

        .rank-badge {
          border-radius: 999px;
          font-family: "Syne", sans-serif;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 0.06em;
          padding: 5px 9px;
        }

        .gold {
          background: var(--gold-dim);
          color: var(--gold);
        }

        .silver {
          background: #f0f0f7;
          color: #6b6e8f;
        }

        .bronze {
          background: #f7ede5;
          color: #a56c3e;
        }

        .result-row strong {
          display: block;
          font-size: 14px;
          font-weight: 500;
        }

        .result-row small {
          color: var(--ink-soft);
          font-size: 12px;
          font-weight: 400;
        }

        .result-pill {
          border-radius: 999px;
          font-size: 11px;
          font-weight: 500;
          padding: 4px 9px;
        }

        .result-pill.green {
          background: var(--green-dim);
          color: var(--green);
        }

        .result-pill.gold {
          background: var(--gold-dim);
          color: var(--gold);
        }

        .live-status {
          align-items: center;
          color: var(--green);
          display: flex;
          font-size: 12px;
          gap: 7px;
          justify-content: flex-end;
          margin-top: 12px;
        }

        .pulse-dot {
          animation: pulse 1.5s infinite;
          background: #2ecc71;
          border-radius: 50%;
          height: 8px;
          width: 8px;
        }

        #logos {
          background: var(--surface-dim);
          border-bottom: 1px solid var(--border);
          border-top: 1px solid var(--border);
          padding: 30px 5vw;
        }

        .logo-label {
          color: var(--ink-soft);
          font-size: 11px;
          font-weight: 500;
          letter-spacing: 0.12em;
          text-align: center;
          text-transform: uppercase;
        }

        .logo-ticker {
          margin-top: 14px;
          mask-image: linear-gradient(to right, transparent, #000 10%, #000 90%, transparent);
          overflow: hidden;
          width: 100%;
        }

        .logo-track {
          animation: logoTicker 24s linear infinite;
          display: flex;
          gap: 14px;
          width: max-content;
        }

        .logo-ticker:hover .logo-track {
          animation-play-state: paused;
        }

        .logo-segment {
          display: flex;
          gap: 14px;
        }

        .logo-pill {
          align-items: center;
          border: 1px solid var(--border-strong);
          border-radius: 999px;
          color: var(--ink-mid);
          display: inline-flex;
          font-family: "Syne", sans-serif;
          font-size: 15px;
          font-weight: 700;
          gap: 10px;
          padding: 8px 14px;
        }

        .logo-mark {
          align-items: center;
          background: #fff;
          border: 1px solid var(--border);
          border-radius: 8px;
          display: inline-flex;
          height: 24px;
          justify-content: center;
          overflow: hidden;
          width: 24px;
        }

        .logo-mark img {
          display: block;
          height: 16px;
          object-fit: contain;
          width: 16px;
        }

        @keyframes logoTicker {
          from {
            transform: translateX(0);
          }
          to {
            transform: translateX(calc(-50% - 7px));
          }
        }

        .about-grid {
          align-items: start;
          display: grid;
          gap: 44px;
          grid-template-columns: 1.1fr 1fr;
        }

        .about-grid h2 {
          font-size: clamp(31px, 4vw, 46px);
          margin-bottom: 20px;
        }

        .about-grid p {
          color: var(--ink-soft);
          margin-bottom: 14px;
        }

        .stat-row {
          display: flex;
          gap: 22px;
          margin-top: 24px;
        }

        .stat-item {
          border-left: 2px solid var(--accent);
          padding-left: 12px;
        }

        .stat-item strong {
          display: block;
          font-family: "Syne", sans-serif;
          font-size: 30px;
          font-weight: 800;
        }

        .stat-item span {
          color: var(--ink-soft);
          font-size: 13px;
        }

        .about-cards {
          display: grid;
          gap: 14px;
        }

        .about-card {
          background: var(--surface-card);
          border: 1px solid var(--border);
          border-left: 3px solid var(--accent);
          border-radius: var(--radius);
          padding: 22px;
        }

        .about-card h4 {
          font-size: 21px;
          margin-bottom: 9px;
        }

        .about-card p {
          color: var(--ink-soft);
          margin: 0;
        }

        #services,
        #pricing {
          background: var(--surface-dim);
        }

        .section-center {
          margin: 0 auto 44px;
          max-width: 740px;
          text-align: center;
        }

        .section-center h2 {
          font-size: clamp(31px, 4vw, 46px);
          margin-bottom: 16px;
        }

        .service-grid {
          display: grid;
          gap: 18px;
          grid-template-columns: repeat(3, minmax(0, 1fr));
        }

        .service-card {
          background: var(--surface-card);
          border: 1px solid var(--border);
          border-radius: var(--radius);
          padding: 24px;
          transition:
            transform 0.2s ease,
            border-color 0.2s ease,
            box-shadow 0.2s ease;
        }

        .service-card:hover {
          border-color: var(--accent);
          box-shadow: 0 16px 30px var(--accent-glow);
          transform: translateY(-4px);
        }

        .service-icon {
          align-items: center;
          background: var(--accent-dim);
          border-radius: 12px;
          display: inline-flex;
          font-size: 22px;
          height: 48px;
          justify-content: center;
          margin-bottom: 16px;
          width: 48px;
        }

        .service-card h3 {
          font-size: 24px;
          margin-bottom: 10px;
        }

        .service-card p {
          color: var(--ink-soft);
        }

        .tags {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          margin-top: 16px;
        }

        .tag {
          border: 1px solid var(--border-strong);
          border-radius: 999px;
          font-size: 11px;
          font-weight: 500;
          padding: 4px 9px;
        }

        .process-wrap {
          position: relative;
        }

        .process-line {
          background: var(--border-strong);
          height: 1px;
          left: 10%;
          position: absolute;
          right: 10%;
          top: 30px;
        }

        .process-grid {
          display: grid;
          gap: 18px;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          position: relative;
        }

        .step-card {
          text-align: center;
        }

        .step-circle {
          align-items: center;
          border: 1px solid var(--border-strong);
          border-radius: 50%;
          color: var(--ink-mid);
          display: inline-flex;
          font-family: "Syne", sans-serif;
          font-size: 19px;
          height: 60px;
          justify-content: center;
          margin-bottom: 12px;
          transition:
            background 0.2s ease,
            color 0.2s ease,
            border-color 0.2s ease;
          width: 60px;
        }

        .step-card:hover .step-circle {
          background: var(--accent);
          border-color: var(--accent);
          color: #fff;
        }

        .step-card h3 {
          font-size: 23px;
          margin-bottom: 8px;
        }

        .step-card p {
          color: var(--ink-soft);
        }

        #testimonials {
          background: var(--ink);
          color: #fff;
        }

        #testimonials .eyebrow {
          color: #9bb2ff;
        }

        #testimonials .section-center p {
          color: #b5b8cc;
        }

        .testimonial-grid {
          display: grid;
          gap: 18px;
          grid-template-columns: repeat(3, minmax(0, 1fr));
        }

        .testimonial-card {
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.12);
          border-radius: var(--radius);
          padding: 24px;
        }

        .stars {
          color: #ffd56a;
          letter-spacing: 0.08em;
          margin-bottom: 10px;
        }

        .quote-mark {
          color: rgba(255, 255, 255, 0.28);
          font-family: "Syne", sans-serif;
          font-size: 44px;
          line-height: 0.7;
        }

        .testimonial-card blockquote {
          color: #d4d7e7;
          font-size: 17px;
          font-style: italic;
          margin: 8px 0 18px;
        }

        .author {
          align-items: center;
          display: flex;
          gap: 12px;
        }

        .avatar {
          align-items: center;
          background: #2a2d40;
          border-radius: 50%;
          color: #fff;
          display: inline-flex;
          font-family: "Syne", sans-serif;
          font-size: 15px;
          font-weight: 700;
          height: 40px;
          justify-content: center;
          width: 40px;
        }

        .author strong {
          display: block;
          font-size: 14px;
          font-weight: 500;
        }

        .author small {
          color: #a8acc7;
          font-size: 12px;
        }

        .pricing-grid {
          display: grid;
          gap: 18px;
          grid-template-columns: repeat(3, minmax(0, 1fr));
        }

        .price-card {
          background: var(--surface-card);
          border: 1px solid var(--border);
          border-radius: 22px;
          display: flex;
          flex-direction: column;
          padding: 24px;
          position: relative;
        }

        .price-card.featured {
          border: 2px solid var(--accent);
          box-shadow: 0 22px 40px var(--accent-glow);
          transform: scale(1.03);
        }

        .popular-badge {
          background: var(--accent);
          border-radius: 999px;
          color: #fff;
          font-size: 11px;
          font-weight: 700;
          left: 50%;
          letter-spacing: 0.05em;
          padding: 6px 11px;
          position: absolute;
          top: -13px;
          transform: translateX(-50%);
        }

        .plan {
          color: var(--ink-mid);
          font-family: "Syne", sans-serif;
          font-size: 26px;
          margin-bottom: 6px;
        }

        .price {
          font-family: "Syne", sans-serif;
          font-size: 35px;
          margin-bottom: 16px;
        }

        .price-features {
          color: var(--ink-soft);
          display: grid;
          gap: 9px;
          margin-bottom: 20px;
        }

        .price-features .strike {
          color: #b6b7c2;
          text-decoration: line-through;
        }

        #audit {
          padding-bottom: 110px;
        }

        .audit-grid {
          display: grid;
          gap: 36px;
          grid-template-columns: 1fr 1fr;
        }

        .perk-list {
          display: grid;
          gap: 12px;
          margin-top: 24px;
        }

        .perk-item {
          align-items: flex-start;
          display: flex;
          gap: 12px;
        }

        .check-box {
          align-items: center;
          background: var(--green-dim);
          border-radius: 8px;
          color: var(--green);
          display: inline-flex;
          font-size: 13px;
          font-weight: 700;
          height: 24px;
          justify-content: center;
          width: 24px;
        }

        .perk-item strong {
          display: block;
          font-size: 15px;
          font-weight: 500;
        }

        .perk-item p {
          color: var(--ink-soft);
          font-size: 14px;
        }

        .form-card {
          background: var(--surface-card);
          border: 1px solid var(--border);
          border-radius: 24px;
          padding: 24px;
        }

        .chat-card {
          display: flex;
          flex-direction: column;
          height: 540px;
          overflow: hidden;
          padding: 0;
        }

        .chat-head {
          border-bottom: 1px solid var(--border);
          display: flex;
          flex-direction: column;
          gap: 3px;
          padding: 16px 18px;
        }

        .chat-status {
          align-items: center;
          color: var(--green);
          display: inline-flex;
          font-size: 13px;
          font-weight: 600;
          gap: 8px;
        }

        .chat-sub {
          color: var(--ink-soft);
          font-size: 13px;
        }

        .chat-scroll {
          display: flex;
          flex: 1;
          flex-direction: column;
          gap: 12px;
          overflow-y: auto;
          padding: 18px;
        }

        .chat-note {
          color: var(--ink-soft);
          font-size: 14px;
          margin: auto;
        }

        .chat-bubble {
          display: flex;
          gap: 8px;
          max-width: 88%;
        }

        .chat-bubble.from-user {
          align-self: flex-end;
        }

        .chat-bubble.from-ai {
          align-self: flex-start;
        }

        .chat-bubble p {
          border-radius: 14px;
          font-size: 14.5px;
          line-height: 1.5;
          padding: 11px 14px;
        }

        .chat-bubble.from-ai p {
          background: var(--surface-dim);
          border: 1px solid var(--border);
          border-top-left-radius: 4px;
          color: var(--ink);
        }

        .chat-bubble.from-user p {
          background: var(--accent);
          border-top-right-radius: 4px;
          color: #fff;
        }

        .chat-avatar {
          align-items: center;
          background: var(--accent-dim);
          border-radius: 50%;
          color: var(--accent);
          display: inline-flex;
          flex-shrink: 0;
          font-family: "Syne", sans-serif;
          font-size: 11px;
          font-weight: 700;
          height: 30px;
          justify-content: center;
          width: 30px;
        }

        .chat-typing {
          align-items: center;
          display: inline-flex !important;
          gap: 4px;
        }

        .chat-typing span {
          animation: chatBlink 1.2s infinite ease-in-out;
          background: var(--ink-soft);
          border-radius: 50%;
          height: 7px;
          width: 7px;
        }

        .chat-typing span:nth-child(2) {
          animation-delay: 0.2s;
        }

        .chat-typing span:nth-child(3) {
          animation-delay: 0.4s;
        }

        @keyframes chatBlink {
          0%,
          80%,
          100% {
            opacity: 0.25;
            transform: translateY(0);
          }
          40% {
            opacity: 1;
            transform: translateY(-3px);
          }
        }

        .chat-input-row {
          border-top: 1px solid var(--border);
          display: flex;
          gap: 8px;
          padding: 14px;
        }

        .chat-input-row .form-control {
          flex: 1;
        }

        .chat-complete {
          padding: 26px 18px;
          text-align: center;
        }

        .chat-complete .emoji {
          font-size: 34px;
        }

        .chat-complete h3 {
          font-size: 26px;
          margin: 6px 0;
        }

        .chat-card .disclaimer {
          margin-top: 0;
          padding: 0 18px 14px;
        }

        .form-grid {
          display: grid;
          gap: 12px;
        }

        .two-col {
          display: grid;
          gap: 12px;
          grid-template-columns: 1fr 1fr;
        }

        .form-control {
          background: #fff;
          border: 1px solid var(--border);
          border-radius: 10px;
          font-family: "DM Sans", sans-serif;
          font-size: 14px;
          font-weight: 400;
          outline: none;
          padding: 12px 13px;
          transition:
            border-color 0.2s ease,
            box-shadow 0.2s ease;
          width: 100%;
        }

        .form-control:focus {
          border-color: var(--accent);
          box-shadow: 0 0 0 3px var(--accent-glow);
        }

        textarea.form-control {
          min-height: 110px;
          resize: vertical;
        }

        .disclaimer {
          color: var(--ink-soft);
          font-size: 12px;
          margin-top: 10px;
          text-align: center;
        }

        .success-state {
          display: none;
          padding: 30px 10px;
          text-align: center;
        }

        .show-block {
          display: block;
        }

        .success-state .emoji {
          font-size: 37px;
        }

        .success-state h3 {
          font-size: 30px;
          margin: 8px 0;
        }

        footer {
          background: var(--ink);
          color: #d5d8e8;
          padding: 70px 5vw 30px;
        }

        .footer-grid {
          display: grid;
          gap: 24px;
          grid-template-columns: 1.4fr 1fr 1fr 1fr;
        }

        .footer-logo {
          align-items: center;
          color: #fff;
          display: inline-flex;
          font-family: "Syne", sans-serif;
          font-size: 25px;
          font-weight: 800;
          gap: 8px;
          margin-bottom: 10px;
        }

        .footer-title {
          color: #fff;
          font-family: "Syne", sans-serif;
          font-size: 18px;
          margin-bottom: 9px;
        }

        .footer-links {
          display: grid;
          gap: 6px;
        }

        .footer-links a {
          color: #b9bed4;
          font-size: 14px;
        }

        .footer-links a:hover {
          color: #fff;
        }

        .footer-bottom {
          border-top: 1px solid rgba(255, 255, 255, 0.12);
          color: #9ea4c1;
          display: flex;
          font-size: 13px;
          justify-content: space-between;
          margin-top: 34px;
          padding-top: 14px;
        }

        @keyframes pulse {
          0%,
          100% {
            opacity: 1;
            transform: scale(1);
          }
          50% {
            opacity: 0.4;
            transform: scale(1.4);
          }
        }

        @media (max-width: 900px) {
          section {
            padding: 78px 5vw;
          }

          .nav-links {
            display: none;
          }

          .menu-btn {
            display: flex;
          }

          .hero-grid,
          .about-grid,
          .audit-grid,
          .footer-grid {
            grid-template-columns: 1fr;
          }

          .hero-visual {
            display: none;
          }

          .service-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }

          .process-line {
            display: none;
          }

          .process-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }

          .testimonial-grid,
          .pricing-grid {
            grid-template-columns: 1fr;
          }

          .price-card.featured {
            transform: none;
          }

          .footer-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media (max-width: 600px) {
          section {
            padding: 66px 5vw;
          }

          .hero-ctas {
            flex-direction: column;
          }

          .hero-ctas .btn {
            width: 100%;
          }

          .service-grid {
            grid-template-columns: 1fr;
          }

          .two-col,
          .footer-grid {
            grid-template-columns: 1fr;
          }

          .stat-row {
            gap: 12px;
          }

          .logo-track,
          .logo-segment {
            gap: 9px;
          }

          .footer-bottom {
            align-items: flex-start;
            flex-direction: column;
            gap: 5px;
          }
        }
      `}</style>
    </div>
  );
}
