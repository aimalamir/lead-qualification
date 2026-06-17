# GeoRank — Cursor Build Specification

> **What to build:** A multi-page marketing website for a Generative Engine Optimization (GEO) agency called **GeoRank**. GeoRank helps businesses rank on AI-powered search engines (ChatGPT, Perplexity, Gemini). The site is a single HTML file with smooth-scroll navigation between sections, no backend required.

---

## Tech Stack

- **Single file:** `index.html` with embedded CSS (`<style>`) and JS (`<script>`)
- **Fonts:** Google Fonts — `Syne` (headings, weights 400/600/700/800) + `DM Sans` (body, weights 300/400/500)
- **No frameworks, no build tools, no npm** — pure HTML/CSS/JS only
- **Responsive:** Mobile-first, breakpoints at 900px and 600px

---

## Brand & Design Tokens

```css
--ink: #0a0a0f;
--ink-mid: #3a3a4a;
--ink-soft: #7a7a8a;
--surface: #ffffff;
--surface-dim: #f4f3f0;
--surface-card: #faf9f7;
--accent: #1a3cff;           /* electric blue — primary CTAs, highlights */
--accent-glow: rgba(26,60,255,0.12);
--accent-dim: #e8ecff;
--gold: #c8922a;
--gold-dim: #fdf3e3;
--green: #0f7a5a;
--green-dim: #e4f5ef;
--border: rgba(10,10,15,0.1);
--border-strong: rgba(10,10,15,0.2);
--radius: 16px;
--radius-sm: 8px;
--nav-h: 72px;
```

**Typography rules:**
- All headings: `font-family: 'Syne'`, weight 800, `letter-spacing: -0.02em`
- Body text: `font-family: 'DM Sans'`, weight 300, `line-height: 1.7`
- Section labels (eyebrows): 11px, weight 700, uppercase, `letter-spacing: 0.12em`, accent color

---

## File Structure

```
index.html          ← entire app lives here
```

No external JS files, no CSS files, no assets folder needed.

---

## Page Sections (in order)

### 1. `<nav>` — Fixed Top Navigation

- Fixed, `z-index: 100`, height `72px`, white background with `backdrop-filter: blur(16px)`
- **Left:** Logo — "GeoRank" in Syne 800, with a small blue dot before the text
- **Center/Right links:** Home · About · Services · How It Works · Clients · Pricing · **Free Audit** (CTA pill button in accent blue)
- On mobile (<900px): hide nav links, show a hamburger icon (3 lines). Clicking opens a `<div class="mobile-menu">` that slides down below the nav with all links stacked vertically
- Smooth scroll to each section on click

---

### 2. `#home` — Hero Section

**Layout:** Two-column grid (text left, visual right). On mobile, visual is hidden.

**Left column:**
- Eyebrow pill: "Generative Engine Optimization" — small blue pill with a dot prefix
- H1: `Rank #1 on AI Search & ChatGPT Results` — large, `clamp(38px, 4.5vw, 62px)`, "AI Search" in accent blue using `<em>`
- Subheading paragraph: Explain that GeoRank helps brands appear in ChatGPT, Perplexity, and Gemini answers
- Two CTA buttons: Primary "Get Your Free Audit →" (solid blue, pill shape) + Ghost "Explore Services" (outlined)

**Right column — Hero Visual Card:**
- Styled like a macOS window (red/yellow/green dots in top-left corner)
- Title bar text: "AI Search · Live Preview"
- A mock "query" box showing: `"Best VPN service for privacy and speed in 2025?"`
- Three result rows below it:
  - Rank 1 (gold badge): NordVPN — "AI Cited" green badge
  - Rank 2 (silver badge): ExpressVPN — "Rising" gold badge
  - Rank 3 (bronze badge): Surfshark
- A pulsing green dot at the bottom right: "AI citations live"

**Background:**
- Subtle CSS grid pattern (repeating `background-image` lines)
- Large radial gradient blob (accent color, low opacity) in the top-right corner

---

### 3. `#logos` — Client Logos Bar

- Thin section, `background: var(--surface-dim)`, top and bottom 1px borders
- Small label: "Trusted by leading brands worldwide" (uppercase, muted)
- Logo pills displayed as text in `font-family: Syne`, styled as outlined pill buttons:
  - **NordVPN** · **Stake.com** · **Bitpanda** · **Revolut** · **Semrush**

---

### 4. `#about` — About Section

**Layout:** Two-column grid (text left, cards right)

**Left column:**
- Section label: "About GeoRank"
- H2: `The agency built for the AI era` — "AI era" in accent blue
- Two paragraphs of body text explaining GEO vs traditional SEO
- Three stat items in a row:
  - `3.2×` — Avg. AI citation lift
  - `94%` — Client retention rate
  - `48h` — Audit turnaround

**Right column — 3 stacked cards:**
Each card has a left blue border accent (3px), light card background, H4 title, and a short paragraph:
1. "We live in the LLM layer" — monitoring how LLMs reference brands
2. "Data-driven & transparent" — weekly AI citation audits with dashboards
3. "Built for global brands" — iGaming, fintech, SaaS niches

---

### 5. `#services` — Services Section

`background: var(--surface-dim)`

**Header (centered):** Section label "What We Do" + H2 `Full-stack AI visibility` + short subtitle paragraph

**Grid:** 3 columns × 2 rows (6 cards total). On tablet: 2 cols. On mobile: 1 col.

Each service card has:
- Icon block (emoji in a 48×48 rounded blue box)
- Title (Syne bold)
- Description paragraph
- Tag pills at the bottom (small outlined pills)

**6 Services:**

| Icon | Title | Tags |
|------|-------|------|
| 🔍 | GEO Audit & Strategy | ChatGPT · Perplexity · Gemini |
| 📝 | AI-Cited Content | Longform · Schema · E-E-A-T |
| 🔗 | Citation Building | PR · Outreach · Authority |
| 🧠 | Entity SEO | Knowledge Graph · Structured Data |
| 📊 | AI Rank Tracking | Reporting · Benchmarks · KPIs |
| 🌐 | Multilingual GEO | Localisation · 20+ Languages |

**Hover effect:** Card lifts (`translateY(-4px)`), border turns accent blue, subtle blue box-shadow

---

### 6. `#process` — How It Works

**Header (centered):** Section label "How It Works" + H2 `From invisible to essential`

**Layout:** 4 equal columns in a row. A horizontal line runs behind the step numbers connecting them.

**4 Steps:**

| # | Title | Description |
|---|-------|-------------|
| 01 | AI Audit | Run 100+ benchmark queries to map current AI visibility |
| 02 | Strategy | Custom GEO roadmap — content, citations, entity reinforcement |
| 03 | Execution | Build, publish, distribute — content creation and outreach |
| 04 | Measure & Scale | Monthly reporting, iterate strategy every cycle |

Each step: circular number badge (60px, outlined). On hover, circle fills with accent blue.

---

### 7. `#testimonials` — Testimonials

`background: var(--ink)` (dark section, white text)

**Header (centered):** Section label in light blue + H2 "Brands that trust us" (white)

**3 testimonial cards** (dark semi-transparent cards, subtle border):

Each card has: ★★★★★ stars · large quote mark · italic quote text · author avatar circle + name + role

**Card 1 — NordVPN:**
> "GeoRank transformed how ChatGPT recommends NordVPN. Within 90 days our brand was being cited in the majority of AI responses about VPN services. The ROI is unlike anything we've seen from traditional SEO."
— Tom K., Head of Growth · NordVPN

**Card 2 — Stake.com:**
> "In the iGaming space, organic visibility is incredibly competitive. GeoRank cracked the code on getting Stake.com recommended by AI chatbots — a channel our competitors haven't even figured out yet."
— Mark S., CMO · Stake.com

**Card 3 — Fintech Brand:**
> "The audit alone was worth it — we had no idea how poorly our brand was being represented in AI answers. Three months in, our citation rate went from near-zero to being a top-3 recommendation in our category."
— Anika L., VP Marketing · Fintech Brand

---

### 8. `#pricing` — Pricing

`background: var(--surface-dim)`

**Header (centered):** Section label + H2 `Transparent plans`

**3-column pricing grid:**

| | Starter | Growth ⭐ | Enterprise |
|--|---------|-----------|------------|
| Price | $1,500/mo | $3,500/mo | Custom |
| | GEO Audit (one-time) | Full GEO Audit + Strategy | Everything in Growth |
| | 2 AI-cited articles/mo | 6 AI-cited articles/mo | Unlimited content |
| | 5 citation outreach targets | 20 citation outreach targets | Global citation network |
| | Monthly rank report | Weekly rank reports | Real-time dashboard |
| | 3 tracked AI queries | 20 tracked AI queries | Multilingual 5+ markets |
| | ~~Multilingual~~ | ~~Dedicated account manager~~ | Dedicated account manager |
| | ~~Dedicated account manager~~ | | Quarterly strategy sessions |
| CTA | Get Started (ghost) | Get Started (primary blue) | Contact Us (ghost) |

**Growth card:** Slightly scaled up (`scale(1.03)`), blue border, "Most Popular" badge floating above the top edge

---

### 9. `#audit` — Free Audit Form

**Layout:** Two-column grid (left: pitch copy, right: form card)

**Left column:**
- Section label "Free Audit"
- H2: `Find out where you stand in AI search` — "stand" in accent
- Body paragraph explaining the free offer
- 4 perk items, each with a green checkmark icon box, bold title, and description:
  1. **AI Citation Benchmark** — measure citation frequency vs competitors
  2. **Entity Health Check** — audit knowledge graph presence
  3. **Quick-Win Recommendations** — top 5 highest-impact changes
  4. **Delivered in 48 Hours** — report in inbox within two business days

**Right column — Form Card:**
Light card background (`var(--surface-card)`), 1px border, `border-radius: 24px`, generous padding.

**Form fields:**
```
[First Name]    [Last Name]       ← two columns
[Work Email]                      ← full width
[Website / Brand URL]             ← full width
[Industry dropdown]  [Budget dropdown]  ← two columns
[Goal textarea - optional]        ← full width
[Submit button]                   ← full width blue
```

**Industry dropdown options:** SaaS / Software · iGaming / Betting · Fintech / Crypto · E-commerce · Health & Wellness · Travel · Legal · Other

**Budget dropdown options:** < $1,000 · $1,000–$3,000 · $3,000–$7,500 · $7,500–$15,000 · $15,000+

**Submit button:** Full-width, accent blue, "Send My Free Audit Request →"

**Validation:** On submit, check that First Name, Email, and Website are not empty. If empty, show `alert()`. If valid, hide the form and show a success message div with a 🎉 emoji, "Audit Request Received!" heading, and a confirmation note.

**Disclaimer below button:** 🔒 "Your information is never shared or sold."

---

### 10. `<footer>` — Footer

`background: var(--ink)`, white/muted text

**4-column grid:**
- **Col 1 (wide):** GeoRank logo (white) + tagline paragraph
- **Col 2:** Company links — About · How It Works · Case Studies · Pricing
- **Col 3:** Services links — GEO Audit · AI Content · Citation Building · Entity SEO
- **Col 4:** Contact — hello@georank.io · Free Audit · LinkedIn · Twitter/X

**Bottom bar:** "© 2025 GeoRank. All rights reserved." | Privacy Policy · Terms of Service

---

## Animations & Interactions

### Scroll Fade-in
- Add class `fade-in` to all section content blocks (cards, stat rows, about cards, etc.)
- Use `IntersectionObserver` with `threshold: 0.1`
- Initial state: `opacity: 0; transform: translateY(24px)`
- When visible: `opacity: 1; transform: translateY(0)` with `transition: 0.6s ease`

### Hover Effects
- Service cards: lift + blue border + blue glow shadow
- Process step circles: fill with accent blue on hover
- Nav links: color change to accent on hover
- Buttons: `translateY(-1px)` + slight opacity change

### Pulsing Dot (Hero Visual)
```css
@keyframes pulse {
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.4; transform: scale(1.4); }
}
```

### Mobile Menu
Toggle a `.mobile-menu` div open/closed with a `toggleMenu()` JS function. Close on link click.

---

## Responsive Breakpoints

### ≤ 900px (Tablet)
- Hero: single column, hide `.hero-visual`
- About: single column
- Services grid: 2 columns
- Process steps: 2×2 grid, hide connecting line
- Testimonials: single column
- Audit: single column
- Pricing: single column (featured card loses scale)
- Footer: 2-column grid
- Nav links hidden, hamburger shown

### ≤ 600px (Mobile)
- Services grid: 1 column
- Form half-rows: 1 column
- Stat row: tighter gap
- Logo pills row: smaller gap, wrap
- Section padding: reduced
- Footer: single column

---

## SEO & Meta

Add these inside `<head>`:

```html
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>GeoRank — AI Search Visibility for Your Business</title>
<meta name="description" content="GeoRank is a specialist Generative Engine Optimization (GEO) agency. We help brands rank in ChatGPT, Perplexity, and Gemini AI search results." />
<meta property="og:title" content="GeoRank — AI Search Visibility" />
<meta property="og:description" content="Rank #1 on AI search. We engineer your brand's presence in ChatGPT, Perplexity, and Gemini." />
<meta name="theme-color" content="#1a3cff" />
```

---

## Important Implementation Notes

1. **No `<form>` tag needed** — the audit uses a `<div>` with individual `<input>` elements and a `<button onclick="submitAudit()">`. Validation is handled in plain JS.
2. **Smooth scroll** — set `html { scroll-behavior: smooth; }` and all anchor `<a href="#section">` links will auto-scroll.
3. **Hero section padding-top** must account for the fixed nav: `padding-top: calc(72px + 80px)`.
4. **Google Fonts** — load via `<link>` in `<head>`, preconnect first:
   ```html
   <link rel="preconnect" href="https://fonts.googleapis.com" />
   <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
   <link href="https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Sans:ital,wght@0,300;0,400;0,500;1,300&display=swap" rel="stylesheet" />
   ```
5. **No dark mode** — this is a light-mode-only site. No `prefers-color-scheme` media queries needed.
6. **All sections have `id` attributes** matching the nav links: `#home`, `#about`, `#services`, `#process`, `#testimonials`, `#pricing`, `#audit`.