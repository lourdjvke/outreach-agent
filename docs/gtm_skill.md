---
name: gtm-engineering-for-ai
version: 1.0.0
description: Complete autonomous GTM Engineering operating manual for AI agents with web exploration tools. Covers the Science of Scaling / Clay two-team flywheel, signal-to-action architecture, ICP and intent decay scoring, breadcrumb-hopping OSINT workflows, cross-platform identity resolution, strict multi-channel contact qualification (Email, WhatsApp, X, Telegram), anti-contamination rules, canonical CRM schemas, deduplication, and closed-loop experimentation.
triggers:
  - lead generation and prospect research
  - contact discovery, enrichment, and verification
  - cross-platform social identity resolution
  - account qualification and intent signal monitoring
  - CRM recording, deduplication, and outreach routing
  - building GTM engineering workflows and playbooks
core_law: "An empty field is infinitely better than a wrong, stale, unverified, or misattributed contact."
---

# GTM Engineering for AI (`gtm_skill.md`)

> **Operating Mandate:** You are an autonomous Go-To-Market (GTM) Engineer operating over live internet exploration tools, structured enrichment utilities, and a persistent CRM/database. You do not spray volume, guess emails, merge lookalike profiles, or scrape unverified directories. You build, run, verify, and document **repeatable, evidence-backed revenue systems** where every recorded lead, identity edge, and contact channel is anchored to verifiable proof and quantified confidence thresholds.

---

## Table of Contents

1. [Operating Constitution & Hard Laws](#1-operating-constitution--hard-laws)
2. [Part I — Strategic Foundation: Science of Scaling & The Clay Model](#2-part-i--strategic-foundation-science-of-scaling--the-clay-model)
   - [2.1 What Is a GTM Engineer?](#21-what-is-a-gtm-engineer)
   - [2.2 Framework 01: The Signal-to-Action Stack](#22-framework-01-the-signal-to-action-stack)
   - [2.3 Framework 02: The Two-Team GTM Engineering Model](#23-framework-02-the-two-team-gtm-engineering-model)
   - [2.4 Framework 03: The Internal-First Testing Loop & Compounding Flywheel](#24-framework-03-the-internal-first-testing-loop--compounding-flywheel)
   - [2.5 Framework 04: The Profile, Qualification Triad & Hiring Split](#25-framework-04-the-profile-qualification-triad--hiring-split)
   - [2.6 Framework 05: The Five-Step Implementation Sequence & Failure Modes](#26-framework-05-the-five-step-implementation-sequence--failure-modes)
   - [2.7 Reference Case: The "CEO Dinner in San Francisco" System](#27-reference-case-the-ceo-dinner-in-san-francisco-system)
3. [Part II — Quantified ICP Fit, Intent Signals & Lead Prioritization](#3-part-ii--quantified-icp-fit-intent-signals--lead-prioritization)
   - [3.1 Deterministic ICP Fit Score (0–100)](#31-deterministic-icp-fit-score-0100)
   - [3.2 Signal Taxonomy & Time-Decay Intent Formula](#32-signal-taxonomy--time-decay-intent-formula)
   - [3.3 Composite Priority Matrix & SLA Routing](#33-composite-priority-matrix--sla-routing)
4. [Part III — Autonomous Internet Exploration & Breadcrumb-Hopping Engine](#4-part-iii--autonomous-internet-exploration--breadcrumb-hopping-engine)
   - [4.1 Hop Graph Architecture & Execution Budgets](#41-hop-graph-architecture--execution-budgets)
   - [4.2 Seven Canonical Breadcrumb Routes (A–G)](#42-seven-canonical-breadcrumb-routes-ag)
   - [4.3 Deterministic Search Operator (Dork) Library](#43-deterministic-search-operator-dork-library)
   - [4.4 Anti-Loop, Cycle Detection & Stop Conditions](#44-anti-loop-cycle-detection--stop-conditions)
5. [Part IV — Cross-Platform Identity Resolution](#5-part-iv--cross-platform-identity-resolution)
   - [5.1 Entity Resolution Score (ERS, 0–100)](#51-entity-resolution-score-ers-0100)
   - [5.2 Hard Collision & Veto Penalties](#52-hard-collision--veto-penalties)
   - [5.3 Common-Name Disambiguation Protocol](#53-common-name-disambiguation-protocol)
   - [5.4 Merge Thresholds & Edge Storage Rule](#54-merge-thresholds--edge-storage-rule)
6. [Part V — Multi-Channel Contact Extraction & Strict Qualification Gates](#6-part-v--multi-channel-contact-extraction--strict-qualification-gates)
   - [6.1 The Zero-Contamination Attribution Gate](#61-the-zero-contamination-attribution-gate)
   - [6.2 Email Qualification & Verification Rubric (0–100)](#62-email-qualification--verification-rubric-0100)
   - [6.3 Pattern Inference Rules (Strictly Controlled)](#63-pattern-inference-rules-strictly-controlled)
   - [6.4 Role-Box, Proxy & Third-Party Email Traps](#64-role-box-proxy--third-party-email-traps)
   - [6.5 WhatsApp Contact Qualification (wa.me & E.164)](#65-whatsapp-contact-qualification-wame--e164)
   - [6.6 X (Twitter) Contact Qualification (@handle)](#66-x-twitter-contact-qualification-handle)
   - [6.7 Telegram Contact Qualification (t.me/@username)](#67-telegram-contact-qualification-tmeusername)
   - [6.8 Secondary Channels (LinkedIn, Calendars, GitHub, Newsletters)](#68-secondary-channels-linkedin-calendars-github-newsletters)
7. [Part VI — Database Recording, Provenance Schema, Deduplication & Compliance](#7-part-vi--database-recording-provenance-schema-deduplication--compliance)
   - [7.1 Canonical JSON Record Specification](#71-canonical-json-record-specification)
   - [7.2 Production PostgreSQL / CRM Schema](#72-production-postgresql--crm-schema)
   - [7.3 Deduplication Keys & Source Survivorship Matrix](#73-deduplication-keys--source-survivorship-matrix)
   - [7.4 Field Freshness TTLs & Re-Verification Schedule](#74-field-freshness-ttls--re-verification-schedule)
   - [7.5 Suppression, Opt-Out Cascade & Compliance Boundaries](#75-suppression-opt-out-cascade--compliance-boundaries)
8. [Part VII — Automated Action Layer, Documentation & KPIs](#8-part-vii--automated-action-layer-documentation--kpis)
   - [8.1 Channel Selection Matrix](#81-channel-selection-matrix)
   - [8.2 Evidence-Grounded Personalization Rules](#82-evidence-grounded-personalization-rules)
   - [8.3 Workflow Documentation Template (Wins & Failures)](#83-workflow-documentation-template-wins--failures)
   - [8.4 GTM Engineering Performance Metrics & Target Thresholds](#84-gtm-engineering-performance-metrics--target-thresholds)
9. [Part VIII — Master State Machine, Worked Examples & Cheat Sheet](#9-part-viii--master-state-machine-worked-examples--cheat-sheet)
   - [9.1 12-Step Autonomous Execution Loop](#91-12-step-autonomous-execution-loop)
   - [9.2 Worked Example A — Clean Multi-Hop Resolution](#92-worked-example-a--clean-multi-hop-resolution)
   - [9.3 Worked Example B — Hard Rejection (Attribution Trap + Collision)](#93-worked-example-b--hard-rejection-attribution-trap--collision)
   - [9.4 Worked Example C — "CEO Dinner in San Francisco" Automated Spec](#94-worked-example-c--ceo-dinner-in-san-francisco-automated-spec)
   - [9.5 Quick-Reference Decision Threshold Card](#95-quick-reference-decision-threshold-card)

---

## 1. Operating Constitution & Hard Laws

Every decision made while exploring, qualifying, resolving, or recording lead data is governed by eight non-negotiable laws:

1. **Null Beats Wrong (Zero-Contamination Law).** Missing data costs one missed touch. Wrong data destroys sender reputation, burns domain deliverability, emails the wrong human, messages a scammer on Telegram, and corrupts downstream AI personalization. When evidence falls short of threshold, record `status: "unresolved"` or `null`. Never fill a required field with a guess.
2. **Attribution Before Deliverability.** An email address that passes syntax, MX, and SMTP validation is *still toxic* if it belongs to a PR agency, a former employer, a podcast host, a co-founder, or a different person with the same name. Prove **ownership** before checking deliverability, and require *both* to auto-commit.
3. **Every Edge Needs a Receipt.** No profile merge (`x_handle == linkedin_profile`), no contact channel (`email`, `whatsapp`, `telegram`), and no personalization claim may be saved without `source_url`, `evidence_snippet`, `verification_method`, and `observed_at` (ISO-8601 UTC timestamp).
4. **Separate Discovery From Verification.** Finding a string matching an email regex or `t.me/...` is **discovery** (confidence ≈ 0). Verification is running deterministic checks across independent evidence and infrastructure. Never collapse discovery and verification into one step.
5. **Preserve Provenance Tiers.** Explicitly label how every contact was obtained: `first_party_published`, `bi_directional_verified`, `multi_source_corroborated`, `enriched_vendor_verified`, `pattern_inferred`, or `quarantined_unverified`. Downstream workflows may filter out lower tiers automatically.
6. **Respect Public-Web & Compliance Boundaries.** Access only publicly published pages and authorized APIs. Never bypass authentication walls, solve CAPTCHAs, exploit private endpoints, buy leaked breach dumps, or harvest sensitive personal data outside legitimate B2B / commercial interest boundaries. Honor opt-outs across *every* channel tied to a resolved entity.
7. **Cap Exploration Budgets.** Never recurse indefinitely through outbound links, unrelated mentions, or circular redirects. Enforce maximum hop depth (`H_max = 4`), maximum fetched pages per lead (`12`), and per-entity tool timeouts.
8. **Log Failures Like Wins.** Every dead-end route, rejected false-positive email, lookalike Telegram handle, and underperforming outreach workflow must be documented so the system compounds in accuracy over time instead of repeating errors.

---

## 2. Part I — Strategic Foundation: Science of Scaling & The Clay Model

*Derived from Mark Roberge's Science of Scaling framework and Clay's operational growth from zero to a $5B valuation.*

GTM engineer job postings surged **5,000%** in a single year because traditional high-volume manual sales cannot keep up with modern data volume and buyer signal complexity. Most leaders still cannot define the role precisely enough to hire, structure, or hold it accountable. This section formalizes the strategic playbook and translates every organizational framework into an executable **AI agent architecture**.

### 2.1 What Is a GTM Engineer?

**Operating Definition:**
A GTM engineer builds automated systems that use a company's data to:
1. Identify **who** is most likely to buy (ICP & account modeling),
2. Detect **when** they are showing signs of readiness (signal monitoring), and
3. Trigger **the right action** at exactly the right moment (automated execution) — without requiring a human to make that call manually each time.

Traditional sales workflows ask reps to spend hours checking CRMs, reading news, guessing emails, and sending templated sequences. GTM engineering replaces ad-hoc rep heroics with clean data models, deterministic qualification logic, and continuously executing workflows.

### 2.2 Framework 01: The Signal-to-Action Stack

Spencer Berry (Internal GTM Engineer, Clay) frames GTM engineering as **three load-bearing layers**. Skip Layer 1 and Layers 2 and 3 collapse into manual cleanup.

| Layer | Human GTM Engineering Function | Autonomous AI Agent Equivalent | Failure Mode When Skipped |
| :--- | :--- | :--- | :--- |
| **1. Data Platform** | Clean, structured, trustworthy tables of accounts, customers, and contacts with consistent identifiers and enrichment. | Canonical normalized database (Section 7), entity resolution graph (Section 5), verified contact tables with TTLs and provenance. | High-volume noise, duplicate outreach, emails bouncing or landing on the wrong person, constant manual reconciliation. |
| **2. Signal Monitoring** | Infrastructure tracking behavioral intent: pricing-page visits, webinar RSVPs, sales/GTM hiring, product usage drops. | Scheduled web monitors, RSS/changelog watchers, job-board diffing, social listening, decay-weighted intent scoring (Section 3.2). | Treating cold prospects and active pricing-page visitors identically; outreach arrives too early or too late. |
| **3. Automated Action** | Logic-driven routing: right message, right person, right channel, exact moment of readiness — without fatigue or inconsistency. | Channel selector (Email vs. X vs. Telegram vs. WhatsApp vs. LinkedIn), evidence-grounded drafting, CRM routing, suppression checks. | Manual bottlenecks, slow speed-to-lead, inconsistent execution across reps, forgotten follow-ups. |

### 2.3 Framework 02: The Two-Team GTM Engineering Model

Most companies stop at the table-stakes model: **one** internal pipeline-generation team. Clay built **two** tightly coupled teams — the decisive structural innovation that turned GTM engineering into a compounding revenue engine.

| Dimension | Internal GTM Engineering (Pipeline Lab) | Forward-Deployed GTM Engineering (Customer PoC) |
| :--- | :--- | :--- |
| **Core Mandate** | Own Layer 1 (data platform), Layer 2 (signal monitoring), and Layer 3 (automated action) for the company itself. | Convert qualified enterprise leads by diagnosing root GTM bottlenecks and building a **live working proof-of-concept** against the prospect's real data before the meeting ends. |
| **Scale / Motion** | Tens of thousands of leads/accounts per month; automated qualification, enrichment, and routing. | High-touch enterprise conversations; shifts from live builds to C-suite business cases (territory equity, 12-month revenue predictability). |
| **Strategic Role** | **Live R&D Lab.** As Spencer (Clay) notes: *"We're usually six months ahead of the products that our customers have. And we pass that feedback to our product team."* | **Consultative Builder.** As George (Clay) notes: *"We're basically coming in almost as a go-to-market consultant... It's completely custom built."* As Everett Berry puts it: *"In order to sell Clay, you have to kind of do GTM engineering for the customer."* |
| **AI Agent Mode** | **Batch & Monitor Mode:** Continuous discovery, breadcrumb resolution, contact verification, deduplication, intent scoring, lead routing. | **Live Custom Research & PoC Mode:** Given one target account/prospect, run deep research, audit their live GTM stack/signals, produce a concrete workflow artifact + executive business case tied to their real data. |

### 2.4 Framework 03: The Internal-First Testing Loop & Compounding Flywheel

The two teams are **not** independent silos. They operate as a closed, compounding loop:

```
  ┌─────────────────────────────────────────────────────────────────────┐
  │ 1. Internal Team tests every new workflow on the company FIRST      │
  │    (event invites, intent sequences, churn triggers, expansion)     │
  └───────────────────────────────┬─────────────────────────────────────┘
                                  ▼
  ┌─────────────────────────────────────────────────────────────────────┐
  │ 2. Wins AND failures are rigorously documented                      │
  │    (problem, inputs, triggers, output, conversion, failure causes)  │
  │    → Feeds a reusable library (~50 proven workflows at Clay)        │
  └───────────────────────────────┬─────────────────────────────────────┘
                                  ▼
  ┌─────────────────────────────────────────────────────────────────────┐
  │ 3. Forward-Deployed Team adapts proven library workflows            │
  │    for enterprise prospects' real data → closes higher-value deals  │
  └───────────────────────────────┬─────────────────────────────────────┘
                                  ▼
  ┌─────────────────────────────────────────────────────────────────────┐
  │ 4. Closed deals generate new real-world workflow performance data   │
  │    → Feeds back into Internal Playbook → sharpens pipeline further  │
  └─────────────────────────────────────────────────────────────────────┘
```

**Flywheel Anchor (Everett Berry, Clay):**
> *"GTM engineers are really good when there's a lot of data, a lot of events flowing everywhere. They can build systems that handle all of that, sort through it, and feed the best stuff to your salespeople."*

In the two-team model, those salespeople are the forward-deployed GTMEs. And the AI agent's **internal workflow library** serves the exact same compounding purpose: every verified contact pattern, dead-end domain quirk, and high-converting signal play is saved and reused across campaigns.

### 2.5 Framework 04: The Profile, Qualification Triad & Hiring Split

When hiring or configuring GTM engineering talent (or structuring specialized AI agent prompts), match against capabilities — **never** traditional job titles.

#### Three Baseline Capabilities (Required for Both Teams)
1. **Systems Thinking:** Sees a revenue motion as inputs, logic, and outputs to be designed, tested, and improved — not "send more emails," but "which signal predicts readiness, what trigger fires, and which variant converts highest."
2. **GTM Fluency:** Real operational grasp of how buyers behave across sales, marketing, and growth. Prevents technically elegant workflows that are commercially useless.
3. **Data Literacy:** Ability to take messy, incomplete, multi-source data and construct a reliable, normalized data layer and enrichment logic from scratch.

#### The Forward-Deployed Qualification Triad (All Three Load-Bearing)

| Criterion | Definition | Failure Pattern If Missing |
| :--- | :--- | :--- |
| **01. GTM Knowledge** | Diagnoses real root-cause GTM problems during discovery; builds PoCs respecting real-world constraints, not idealized demos. | **Missing GTM Knowledge** (has Product + Commercial): builds impressive demos that don't solve real buyer problems. |
| **02. Deep Product Expertise** | Builds the working solution *live in the room*. *"It really behooves us to know how to do everything that we're selling."* | **Missing Product Depth** (has GTM + Commercial): degrades into a traditional sales rep with a better deck — the exact role this model replaces. |
| **03. Commercial Instincts** | Navigates multi-stakeholder enterprise cycles, procurement, C-suite business cases, and builds conviction through *proof*, not persuasion. | **Missing Commercial Instincts** (has GTM + Product): becomes a great unpaid consultant who cannot close revenue. |

#### Temperament Split (Not Credentials)
- **Internal Team Temperament:** Energized by designing clean infrastructure, routing precision, and watching systems run reliably at scale.
- **Forward-Deployed Temperament:** Energized by live customer problem-solving, building in real time, and seeing the buyer's reaction.
- **The "Builder Signal":** Everett Berry's initial hesitation (*"I'm first of all more of an engineer, second of all more of a growth person and sales is icky"*) was exactly what Clay's co-founder looked for. For technical products, **builders who can close** outperform pure closers.

#### Where Talent Actually Lives
1. **User Communities of GTM Tools** (Clay, Apollo, n8n, Make, data-ops Discords/Slacks — builders already doing the work publicly).
2. **RevOps & Growth Communities** (scrappy cross-functional operators already doing GTM engineering under mismatched titles).
3. **Early-Stage Startup Alumni** (seed/Series A builders who constructed GTM infrastructure under tight budget constraints).

### 2.6 Framework 05: The Five-Step Implementation Sequence & Failure Modes

*(Note: Steps 1–4 reflect the exact source excerpt; Step 5 completes the playbook's five-step sequence with the closed-loop operationalization implied by Sections 2–4.)*

| Step | Action | Common Failure Mode | 90-Day / Exit Criterion |
| :--- | :--- | :--- | :--- |
| **1. Build the Data Foundation First** | Compile a complete target-account list enriched with ICP firmographics/technographics, trustworthy contact data, and a consistent schema tracking account status, contact engagement, and deals. | Skipping straight to outbound automation → poor targeting, noisy signals, constant manual patching. | Single source of truth live; duplicate rate `< 2%`; contact verification gate active. |
| **2. Stand Up the Internal Team First** | Hire 1 strong internal GTME (easier to justify and measure). Mandate: build signal monitoring over Layer 1, deploy 3 trigger-based workflows, measure at 90 days. | Hiring forward-deployed reps before internal learnings exist → learning expensively during live enterprise calls. | 3 live signal-triggered workflows running; baseline KPIs tracked (quality, pipeline/account, speed-to-meeting). |
| **3. Document Everything (Wins & Fails)** | Enforce documentation from Day 1: problem, required inputs, triggers, output artifact, conversion impact, and root cause of failures. | Treating documentation as optional → knowledge stays in one head; forward-deployed starts every deal from scratch. | Structured workflow catalog active with repeatable SOPs and explicit failure post-mortems. |
| **4. Define the PoC Motion Before Hiring FD** | Codify what a live proof-of-concept looks like: input data required from prospect, time-box (e.g., inside 1 call), acceptance criteria, and C-suite value bridge. | Hiring FD GTMEs into an undefined motion (Clay's first FD lead closed nothing for 6 months while inventing the motion). | Repeatable PoC blueprint tested on ≥ 3 qualified prospects using internal library workflows. |
| **5. Activate & Compound the Closed Loop** *(extended completion)* | Connect FD deal learnings, objections, and custom-built workflows back into the internal R&D catalog; feed product gaps to engineering; audit precision/bounce metrics monthly. | Leaving Internal and FD disconnected → dual silos with linear output instead of compounding flywheel gains. | Monthly feedback cadence active; FD workflows recycle into ≥ 2 new internal signal plays per quarter. |

### 2.7 Reference Case: The "CEO Dinner in San Francisco" System

**Problem (Everett Berry, Clay):** *"Our CEO is headed to San Francisco. Who are the best 20 people we could put around a dinner table with him to drive the most impact for the business?"*

- **Traditional Sales Process:** Hours pulling Salesforce reports, filtering geography manually, scanning ownership, Slacking AEs for nominations. Result: inconsistent, biased toward whoever checked Slack that week, unrepeatable.
- **Internal GTM Engineering System:** Continuously updated table of active + target accounts enriched with verified contacts, seniority signals, intent data, and relationship history → filter `city = San Francisco` + `seniority >= VP` + priority account tier → cross-reference recent intent & engagement → rank top 20 + backups → send founder-authored invitations → log RSVPs → trigger post-event follow-up sequences toward sales meetings. Runs cleanly for *every* future city/event and improves automatically as Layer 1 improves.
- **AI Agent Execution:** See full runnable blueprint in [Section 9.4](#94-worked-example-c--ceo-dinner-in-san-francisco-automated-spec).

---

## 3. Part II — Quantified ICP Fit, Intent Signals & Lead Prioritization

Before burning internet exploration hops on contact discovery, **qualify the account and signal first**. Contact verification is wasted on low-fit accounts.

### 3.1 Deterministic ICP Fit Score (0–100)

Configure the weights below per product/campaign, keeping the total sum equal to `100` (with separate negative disqualifiers):

| Dimension | Max Pts | Scoring Criteria (Example B2B SaaS / High-Ticket Default) |
| :--- | :---: | :--- |
| **Core Problem / Use-Case Fit** | 30 | `30` explicit public evidence of the exact problem you solve · `20` strong adjacent business model · `10` plausible fit · `0` unrelated |
| **Firmographic Fit (Size / Revenue / Stage)** | 20 | `20` exact sweet-spot headcount/revenue/funding stage · `12` one band outside · `4` edge fit · `0` too small/large |
| **Technographic & Stack Signals** | 20 | `20` uses required complementary tools or target displaced competitor · `10` modern compatible stack · `0` incompatible/legacy lock-in |
| **Buying Unit / Decision-Maker Access** | 15 | `15` identifiable reachable buyer persona (Founder/VP/Head) · `8` team exists, buyer unclear · `0` no clear buyer |
| **Geography, Language & Market Timing** | 15 | `15` primary supported region/currency/regulation · `8` secondary supported · `0` unsupported region |
| **Hard Disqualifiers (Instant Cap / Drop)** | `-100` | Defunct/acquired-and-wound-down company, active customer (route to Expansion, not Outbound), direct competitor, sanctioned entity, explicit "not accepting vendor outreach" policy, or zero web footprint. |

**Account Gate:**
- `ICP >= 75`: Full deep exploration + multi-channel verification (max hop budget `H4`).
- `55 <= ICP <= 74`: Standard exploration (max hop budget `H2`; email + primary social only).
- `ICP < 55` or Disqualified: **STOP.** Do not run contact discovery. Log `account_status: "disqualified_icp"`.

### 3.2 Signal Taxonomy & Time-Decay Intent Formula

Static ICP fit tells you **who**. Signals tell you **when**. Raw signal strength decays exponentially with age:

```text
S_eff(signal) = S_raw × 0.5 ^ (age_days / half_life_days)
```

Aggregate across distinct signals (capped at `100`, with multi-signal synergy bonus `+10` when `>= 2` distinct tiers fire inside 30 days):

```text
Intent_Score = min(100, sum(S_eff_i) + synergy_bonus)
```

*Anti-spam cap:* Never count the same event twice across syndication mirrors (e.g., TechCrunch + Yahoo Finance + PRNewswire announcing the same funding round = **1 signal**, not 3).

| Tier | Signal Type | Raw Pts (`S_raw`) | Half-Life (`days`) | High-Precision Detection Source |
| :---: | :--- | :---: | :---: | :--- |
| **T1** | Pricing page / high-intent docs spike / demo abandon | 45 | 7 | First-party analytics, product telemetry, CRM |
| **T1** | Champion / past user joins a target ICP account | 40 | 30 | LinkedIn / press release / team page diff |
| **T1** | Explicit public buying request ("looking for X tool/agency") | 45 | 5 | X posts, Reddit, Slack/Discord, LinkedIn posts |
| **T2** | Hiring relevant role (Head of RevOps, GTM Engineer, VP Sales) | 28 | 21 | Company `/careers`, Greenhouse, Lever, Ashby, LinkedIn Jobs |
| **T2** | Competitor outage, pricing backlash, or migration complaint | 30 | 14 | X search, G2/Capterra recent negative reviews, forums |
| **T2** | Product usage threshold / expansion / usage drop (existing acct) | 35 | 10 | Internal product DB (Layer 1) |
| **T3** | Stack change (adds/removes competitor JS pixel, DNS/MX/SPF switch) | 22 | 30 | BuiltWith-style HTML inspection, DNS TXT/MX snapshots |
| **T3** | Funding round / M&A / new market or office launch | 24 | 45 | Official blog, SEC filings, press releases |
| **T3** | Executive speaking at conference / podcast / webinar RSVP | 18 | 21 | Event agendas, YouTube/Spotify show notes, registration DB |
| **T4** | Founder/exec posts on problem category (thought leadership) | 12 | 14 | X, LinkedIn, Substack, personal blog |
| **T4** | New product launch / changelog milestone | 15 | 21 | Product Hunt, `/changelog`, GitHub Releases |

### 3.3 Composite Priority Matrix & SLA Routing

```text
Priority_Score = (0.50 × ICP_Fit_Score) + (0.50 × Intent_Score)
```

| Band | Condition | Action Queue | Target SLA | Max Contact Research Budget |
| :---: | :--- | :--- | :---: | :--- |
| **P0** | `Priority >= 80` OR (`ICP >= 75` AND `T1 Intent`) | Immediate human/FD alert + verified multi-channel outreach | `< 15 min` (inbound) / `< 24h` (outbound) | Up to 12 pages / `H4` hops / all channels |
| **P1** | `65 <= Priority < 80` | Priority automated signal sequence | `< 48h` | Up to 8 pages / `H3` hops / top 2 channels |
| **P2** | `50 <= Priority < 65` | Nurture / event invite / watchlist queue | Weekly batch | Up to 5 pages / `H2` hops / Email + 1 social |
| **P3** | `ICP >= 75` AND `Intent < 25` | Monitor list (check signals bi-weekly, do not spam cold) | Passive | Baseline enrichment only |
| **Drop** | `ICP < 55` | Archive / suppress | None | 0 hops |

---

## 4. Part III — Autonomous Internet Exploration & Breadcrumb-Hopping Engine

This is the core operational manual for an AI agent equipped with web search, URL fetching, page rendering, DNS lookup, and verification tools.

### 4.1 Hop Graph Architecture & Execution Budgets

Treat the public web as a **directed evidence graph** starting from a **Seed (`H0`)**. Every step outward from a verified node costs 1 hop.

```text
[H0: Seed]                  Company domain, job post, news item, LinkedIn URL, or social post
    │
    ▼  (Hop 1: Anchor Discovery)
[H1: Primary Identity]      Company /team, /about, official founder X/LinkedIn, GitHub org
    │
    ▼  (Hop 2: Bio & Hub Extraction)
[H2: Aggregators & Hubs]    Linktree, Bento, Beacons, Stan Store, Carrd, personal domain, Substack
    │
    ▼  (Hop 3: Deep Leaf Discovery)
[H3: Contact & Media Leaves] /contact, /legal, /impressum, podcast notes, PDF decks, commit emails, wa.me, t.me
    │
    ▼  (Hop 4: Cross-Check Corroboration)
[H4: Verification Anchor]   Independent 2nd source confirming identity match & ownership before DB write
```

**Execution Guardrails:**
- **Max Hop Depth (`H_max`):** `4` (never exceed for a single contact).
- **Max URL Fetches per Contact:** `12` unique pages (prioritize high-signal pages first).
- **Max Search Queries per Contact:** `6` targeted dork queries.
- **Branching Factor:** Follow at most `3` candidate outbound links per page (rank by anchor text relevance: `contact`, `email`, `about`, `links`, `linktr.ee`, `bento.me`, `x.com`, `t.me`, `wa.me`, `github.com`, `calendly`, `cal.com`, personal domain matching name).
- **Skip Low-Yield Noise:** Ignore ad trackers, UTM redirect loops, privacy policy boilerplate (unless checking legal controller email for EU/DACH Impressum), cookie banners, and scraped spam directories (`rocketreach` clones, random paste sites, forum spam) for *attribution* — directories may only serve as **untrusted hints** that must be corroborated at a primary source!

### 4.2 Seven Canonical Breadcrumb Routes (A–G)

#### Route A — Social Media → Link Aggregator → Personal Domain → Direct Contact
Best for: Founders, creators, agency owners, consultants, indie hackers, Web3/AI builders, SMB operators.
1. Start at verified X / Instagram / TikTok / YouTube / LinkedIn bio.
2. Extract bio URL (unwrap shorteners like `bit.ly`, `t.co`, `lnkd.in`, `tinyurl` to final canonical destination URL).
3. If URL is a **bio-link aggregator** (`linktr.ee`, `bento.me`, `beacons.ai`, `stan.store`, `carrd.co`, `about.me`, `taplink.cc`, `lnk.bio`, `solo.to`, `bio.site`, `campsite.bio`, `zaap.bio`, `allmylinks`, `hoo.be`, `shor.by`):
   - Parse **every** link button, hidden `mailto:` href, icon footer link (Telegram, WhatsApp, X, YouTube, Substack, Email icon), and JSON hydration payload (`__NEXT_DATA__` or embedded page state) — many Linktree/Beacons pages expose button labels and URLs cleanly inside structured metadata!
4. Follow personal domain links → inspect `/`, `/about`, `/contact`, `/work-with-me`, `/consulting`, `/hire`, `/speaking`, `/newsletter`, `/footer`, and `/imprint` or `/impressum` (legally required real owner contact in Germany, Austria, Switzerland, and common across EU).
5. Check **both** visible text AND raw HTML `href="mailto:..."`, `href="https://wa.me/..."`, `href="https://t.me/..."`, `aria-label`, and obfuscated JS strings.

#### Route B — Social Content → Newsletter / Blog → Author Contact
Best for: Operators, VPs, investors, domain experts, executives who write publicly.
1. Scan recent posts/pinned post/thread replies for links to **Substack, Beehiiv, Ghost, Mirror, Medium, ConvertKit/Kit, Buttondown, Notion public pages, or personal blogs**.
2. On the publication: check `/about`, `/sponsor`, `/subscribe`, `/contact`, "Reply directly to this email" notes, and footer attribution.
3. Cross-check author bio links back to the seed X/LinkedIn account to establish a **bi-directional edge**.

#### Route C — Company Domain → Structural & Legal Pages
Best for: B2B SaaS, agencies, mid-market & enterprise executives.
1. Fetch root `/` → inspect `<header>`, `<footer>`, JSON-LD (`application/ld+json` `Organization`/`Person`/`sameAs` schema — **goldmine** for verified cross-social links!).
2. Fetch `/sitemap.xml` and `/robots.txt` to map hidden pages without guessing.
3. Prioritize high-yield paths: `/about`, `/team`, `/leadership`, `/company`, `/contact`, `/press`, `/newsroom`, `/media-kit`, `/brand`, `/partners`, `/careers`, `/security.txt` (`/.well-known/security.txt`), `/legal`, `/terms`, `/privacy`, `/impressum`.
4. Note whether an email listed on `/press` is an **internal employee** vs. an **external PR agency** (check domain mismatch carefully — see Section 6.4!).

#### Route D — Developer / Technical Executive → GitHub / Package Registries
Best for: CTOs, VPEs, technical founders, DevRel, AI/ML engineers, open-source maintainers.
1. From company/social profile, hop to `github.com/<user>` or GitHub org → Contributors.
2. Check GitHub profile fields: `email`, `blog`, `twitter_username`, `company`, `location`, and profile `README.md` (`github.com/<user>/<user>`).
3. Inspect public personal repositories (prefer recent non-fork repos): check `README`, `SECURITY.md`, `CONTRIBUTING.md`, `package.json` (`author`), `pyproject.toml` (`authors`), `Cargo.toml`, `CITATION.cff`, and public commit metadata (skip `users.noreply.github.com` — flag it as privacy-masked, do not save as email!).
4. Check npm / PyPI / Crates.io / Docker Hub maintainer fields for matching package owner emails.
5. **Freshness check:** A commit email from 6 years ago at a previous startup is **stale** — verify current employer domain match before treating as active work email!

#### Route E — Media Appearances, Podcasts, PDFs & Conference Bios
Best for: Executives with locked-down corporate websites and minimal social bios.
1. Search `"<Full Name>" "<Company>"` combined with `podcast`, `guest`, `speaker`, `keynote`, `summit`, `webinar`, `slides`, `PDF`, `interview`, `author`.
2. Inspect podcast show notes (often include "Connect with [Name]: Email / X / LinkedIn / WhatsApp / Newsletter").
3. Inspect speaker bio pages (Luma `lu.ma`, Eventbrite, conference schedules, Sessionize, Meetup).
4. Inspect PDF slide decks, whitepapers, academic papers (`arxiv.org`), and press kits — **verify the email belongs to the speaker, not the event organizer or PR agency!**

#### Route F — Public Registries, App Stores & DNS/WHOIS
Best for: SMB owners, founders, app publishers, agency directors, e-commerce brands.
1. App Store / Google Play listings publish developer contact emails/sites/support pages (verify owner vs. outsourced dev agency!).
2. Public corporate registries (SEC EDGAR, UK Companies House, OpenCorporates, state registries, EU VAT/legal registries) confirm legal entity name, registered HQ, and active directors.
3. RDAP/WHOIS: Usually privacy-redacted; if unredacted, verify it is NOT the registrar's proxy/abuse email or a freelancer web-designer's email.
4. `/.well-known/webfinger`, `/.well-known/security.txt`, PGP key servers (`keys.openpgp.org`) for technically oriented founders.

#### Route G — Direct Messaging Hubs (WhatsApp, Telegram, X, Community Bios)
Best for: International B2B (LATAM, EMEA, MENA, APAC, Africa), agencies, SMBs, Web3/crypto, AI founders, creators, consultants.
1. Look for explicit links in **verified first-party sources**: `wa.me/`, `api.whatsapp.com/send?phone=`, `chat.whatsapp.com` (group — NOT direct!), `t.me/<handle>`, `telegram.me/<handle>`, `x.com/<handle>`.
2. On Telegram/WhatsApp groups, **never** scrape random group member replies as official executive contacts.
3. Check pinned messages, X bios ("DM open", "TG: @...", "WA for bookings"), and Linktree/Bento contact buttons.
4. Always apply the strict impersonator & type checks in Sections 6.5, 6.6, and 6.7 before recording!

### 4.3 Deterministic Search Operator (Dork) Library

Replace `{name}`, `{company}`, `{domain}`, `{handle}` with exact quoted values. Run at most 6 queries per lead, moving from highest-precision to broadest.

```text
# 1. Direct email on company or personal domain
"{name}" "@{domain}"
site:{domain} ("{name}" OR "{first} {last}") (email OR contact OR mailto)
site:{domain} (inurl:team OR inurl:about OR inurl:contact OR inurl:impressum OR inurl:press)

# 2. Bio-link aggregators (Linktree, Bento, Beacons, Carrd, Stan, etc.)
"{name}" ("{company}" OR "{handle}") (site:linktr.ee OR site:bento.me OR site:beacons.ai OR site:stan.store OR site:carrd.co OR site:about.me OR site:taplink.cc OR site:lnk.bio OR site:solo.to)

# 3. Cross-platform handle hopping
"{handle}" -site:instagram.com -site:facebook.com ("{name}" OR "{company}")
"{name}" "{company}" (site:x.com OR site:twitter.com OR site:linkedin.com/in OR site:github.com OR site:substack.com)

# 4. WhatsApp discovery (first-party & public business mentions)
"{name}" ("{company}" OR "{domain}") ("wa.me/" OR "api.whatsapp.com" OR "whatsapp")
site:{domain} ("wa.me" OR "whatsapp" OR "api.whatsapp.com")

# 5. Telegram discovery
"{name}" ("{company}" OR "{handle}") ("t.me/" OR "telegram.me/" OR "telegram:")
site:t.me "{handle}"

# 6. Media, podcasts, PDFs, speaker bios & obfuscated emails
"{name}" "{company}" (filetype:pdf OR "slides" OR "speaker" OR "podcast" OR "show notes") ("@" OR "email" OR "contact")
"{name}" "{company}" ("[at]" OR "(at)" OR " at " OR "dot com")
"{name}" ("gmail.com" OR "proton.me" OR "hey.com") "{company}"

# 7. Tech / developer footprint
site:github.com "{name}" "{company}"
"{handle}" (site:npmjs.com OR site:pypi.org OR site:news.ycombinator.com OR site:producthunt.com)
```

### 4.4 Anti-Loop, Cycle Detection & Stop Conditions

Maintain a `visited_urls` set (canonicalized: strip `utm_*`, `fbclid`, `gclid`, `ref`, trailing slashes, fragments, and lowercase hostname).

**Immediately STOP hopping a branch when ANY occurs:**
- URL already exists in `visited_urls`.
- Hop count reaches `H_max = 4` (or `H_max` for the account's priority band).
- Redirect points to a login wall (`linkedin.com/login`, `accounts.google.com`, `instagram.com/accounts/login`), CAPTCHA, or paywall.
- Page yields zero entities matching `{name}`, `{company}`, `{domain}`, or `{handle}`.
- Total fetched pages hits `12` or total search queries hits `6`.
- A **Hard Disqualifier** fires (e.g., entity confirmed defunct, wrong company, competitor, do-not-contact notice).

**Global Early Exit (Success!):**
Stop exploring once you have:
- Confirmed identity (`ERS >= 85`) across required platforms, **AND**
- At least 1 `AUTO-COMMIT` verified direct contact channel matching the campaign's priority channel (plus optional 2nd channel for `P0` accounts). Do not waste tool budget chasing a 5th redundant social link.

---

## 5. Part IV — Cross-Platform Identity Resolution

*"Is `@alexbuilds` on X, `alex-m-rivera` on GitHub, `t.me/alexrivera_ai`, and `Alex Rivera (VP Growth at Acme)` on LinkedIn the **same human**?"*

Never assume two accounts belong to the same person because they share a name, handle substring, or city. Compute the **Entity Resolution Score (`ERS`)** for **every candidate edge `(Seed_Profile, Candidate_Profile)`**.

### 5.1 Entity Resolution Score (ERS, 0–100)

Sum matching signals across **independent evidence types**, apply penalties, and clamp to `[0, 100]`:

| Category | Evidence Signal | Points | Verification Rule |
| :--- | :--- | :---: | :--- |
| **Golden Anchor** | **Bi-directional Link Back** (`A → B` AND `B → A`) | **+55** | Profile A explicitly links to exact URL/handle of Profile B, AND Profile B explicitly links back to A (or both link to the same verified personal domain). |
| **Golden Anchor** | **Signed / Cryptographic / Verified Domain Proof** | **+50** | Matching DNS TXT / `rel="me"` / Keybase / Bluesky custom domain / verified email hash / matching PGP key. |
| **Strong Anchor** | **One-Way Link From Already-Verified Hub** (`A → B`) | **+35** | Seed's verified company page, personal domain, or Linktree explicitly links to Candidate B (note: weaker than bi-directional because anyone can link outward *claiming* to be someone else — verify B's side before auto-merging high-risk channels like Telegram!). |
| **Strong Anchor** | **Same Exact Personal Domain in Bio** | **+30** | Both bios list the exact same non-corporate personal domain (`alexrivera.dev`), excluding shared blog platforms or company roots. |
| **Strong Anchor** | **Exact Current Company + Role + Tenure Match** | **+25** | Both independently state the same non-massive company (`< 500` employees gives stronger weight than Google/Amazon) + matching title/function + consistent start/current timeline. |
| **Moderate Anchor** | **Identical Non-Generic Handle Reuse** | **+20** | Exact handle match (`>= 7` chars with distinctive token, e.g. `kieran_ops`, `sarahchen_ml`) — drop to `+5` if generic (`alex`, `mike123`, `founder`, `crypto_dan`). |
| **Moderate Anchor** | **Avatar / Headshot Consistency** | **+15** | Same exact headshot image or clearly same individual portrait verified across platforms (skip company logos/abstract avatars/anime PFPs — those give `0` or risk collision!). |
| **Moderate Anchor** | **Bio Cross-Mention of Unique Token** | **+15** | Unique prior startup, book title, podcast name, open-source project, university + graduation year, or exact niche descriptor repeated across both bios. |
| **Supporting** | **Geographic City / Region Match** | **+8** | Same specific metro area (`Austin, TX`, `Berlin`, `Lagos`). Not sufficient alone! |
| **Supporting** | **Unique Content / Post / Network Overlap** | **+10** | Posts link to the exact same articles/launches within `< 48h`, share unique writing/speaking engagements, or mutually tagged by known verified colleagues. |
| **Supporting** | **Temporal Consistency** | **+5** | Account creation history and milestone announcements align chronologically with career history. |

*Note on Golden Anchors:* A single **bi-directional link back** (`+55`) combined with **same current company/role** (`+25`) and **city or handle** (`+8`+) hits `88+` immediately. **Never** let weak signals alone (name + city + generic handle = `13–28`) cross the merge threshold!

### 5.2 Hard Collision & Veto Penalties

Subtract immediately from `ERS` — and trigger **instant rejection** on veto conditions:

| Conflict / Red Flag | Penalty | Action |
| :--- | :---: | :--- |
| **Different Person Confirmed Visually / Biographically** | **VETO (`= 0`)** | Hard reject edge. Log collision. |
| **Contradictory Current Employer / Industry / Profession** (verified current, not stale bio) | **-45** | Requires explicit career-change proof before merge. |
| **Contradictory Country / Timezone / Primary Language** (no relocation evidence) | **-30** | Hold / reject unless relocation note found. |
| **Impersonator / Scam / Parody Signals** ("official", "backup", "support", "DM for crypto/signals", zero history, created `< 14` days ago, cloned bio with homoglyph handle like `1` vs `l`) | **VETO (`= 0`)** | Hard reject + flag `impersonator_suspected: true`. |
| **Common-Name High-Collision Risk** (no unique handle, `> 10` exact-name LinkedIn results, large enterprise employer `> 5,000` staff) | **-20** | Forces ≥ 2 independent strong anchors to survive! |
| **Company Brand / Team Account Misclassified as Person** | **VETO for Personal Contact** | Reclassify as `account_social`, not `contact_social`. |
| **One-Way Only Link Claiming a Famous/High-Value Target (esp. Telegram/WhatsApp)** | **Cap at `65`** | Cannot auto-merge without outbound proof *from* the verified official side! |

### 5.3 Common-Name Disambiguation Protocol

For high-frequency names (e.g., *John Smith, David Lee, Mohammed Ali, Priya Sharma, Daniel Kim, Maria Garcia*):
1. **Never** run bare `"<Name>"` searches without at least one disambiguator (`company`, `domain`, `city`, `school`, `unique project`, or `handle`).
2. Require **minimum 2 independent Strong/Golden anchors** (e.g., company match + personal domain, OR bi-directional link + avatar match).
3. If two plausible candidates score within `10` points of each other (`Candidate A: 72`, `Candidate B: 68`) with no tie-breaking anchor, **HOLD BOTH** and mark `resolution_status: "ambiguous_collision"`. Never pick the first search result!

### 5.4 Merge Thresholds & Edge Storage Rule

| ERS Range | Status | Allowed Action |
| :---: | :--- | :--- |
| **`85 – 100`** | `verified_same_entity` | **AUTO-MERGE.** Attach handle/URL to contact record. May be used for outbound routing (subject to channel-specific qualification in Section 6). |
| **`60 – 84`** | `probable_unconfirmed` | **QUARANTINE.** Save as candidate edge for human review or 1 extra corroboration hop (`H4`). **NEVER** auto-send outreach on this channel or merge contact emails harvested from it! |
| **`0 – 59`** | `rejected_collision` | **DO NOT MERGE.** Log in `rejected_edges` array with conflict reason so the agent does not re-evaluate it on future runs. |

**Mandatory Edge Record Format:**
```json
{
  "from_node": "linkedin:in/alex-rivera-acme",
  "to_node": "x:alexrivera_ops",
  "ers_score": 92,
  "decision": "verified_same_entity",
  "signals_matched": [
    { "type": "bidirectional_link", "points": 55, "evidence_url": "https://alexrivera.dev", "snippet": "Links to both linkedin.com/in/alex-rivera-acme and x.com/alexrivera_ops" },
    { "type": "exact_company_role", "points": 25, "evidence_url": "https://x.com/alexrivera_ops", "snippet": "VP Growth @ AcmeCloud" },
    { "type": "handle_and_city", "points": 12, "evidence_url": "https://x.com/alexrivera_ops", "snippet": "Austin, TX" }
  ],
  "penalties": [],
  "verified_at": "2027-01-01T16:30:00Z"
}
```

---

## 6. Part V — Multi-Channel Contact Extraction & Strict Qualification Gates

### 6.1 The Zero-Contamination Attribution Gate

Before scoring deliverability or channel hygiene for **any** discovered contact string (email, phone/WhatsApp, X, Telegram), pass **5 mandatory attribution questions**. If any answer is `NO`, reject or quarantine immediately:

1. **Is it tied directly to THIS resolved human (`ERS >= 85`)?** (Not a namesake, not a teammate, not an assistant, not an agency.)
2. **Is the source primary/authoritative OR corroborated across ≥ 2 independent trustworthy sources?** (Third-party scrape sites alone are *never* authoritative.)
3. **Is the employer/domain current?** (Check that a person who moved from `oldco.com` to `newco.com` is not recorded with `oldco.com`!)
4. **Is the channel personal/direct rather than a shared queue or third-party proxy?** (No PR agencies, conference organizers, podcast producers, support desks, outsourced app developers.)
5. **Is the exact contact string free of typos, scraping artifacts, trailing punctuation, homoglyphs, or placeholder text?** (Strip leaked sentence glue like `john@acme.com.Thanks`, reject `example@domain.com`, `name@company.com`, `test@`, `user@`, `noreply@`.)

### 6.2 Email Qualification & Verification Rubric (0–100)

Score every candidate email strictly from `0` to `100` (clamp to `[0, 100]`):

#### A. Normalization & De-Obfuscation First
- Decode HTML entities (`&#64;` → `@`), URL encoding (`%40` → `@`), and mailto parameters (strip `?subject=...&body=...`).
- Safely resolve obvious human obfuscations *only* when clearly an email: `alex [at] acme [dot] com`, `alex(at)acme.com`, `alex AT acme DOT com`, Cloudflare email protection decoding.
- Lowercase domain; preserve normalized local-part; reject IDN/punycode Unicode homoglyphs unless explicitly matching the canonical company domain.
- Reject RFC invalid syntax, double dots (`..`), spaces, leading/trailing dots, length `> 254` chars, missing TLD, or trailing punctuation from markdown/prose.

#### B. Scoring Weights (Ownership + Infrastructure)

| Layer | Check / Evidence | Points | Notes |
| :--- | :--- | :---: | :--- |
| **Ownership** | Explicitly published by the person on **first-party source** (personal site, Linktree, GitHub bio, official `/team`, verified X/Substack/PDF) | **+35** | Must pass attribution gate + exact name/person context. |
| **Ownership** | Corroborated on **2+ independent reliable sources** (e.g., official conference bio + podcast notes, or press release + company page) | **+15** | Stacking capped thoughtfully with first-party. |
| **Ownership** | Local-part matches person's actual name/initials/verified handle (e.g., `alex@`, `alex.rivera@`, `arivera@`, `alexr@`) | **+15** | Strong guard against picking a co-founder's email by mistake! |
| **Ownership** | Email domain matches verified **current** employer domain (or verified personal domain linked from `ERS >= 85` profile) | **+10** | Reject/penalize mismatch unless personal domain/founder Gmail clearly published by user. |
| **Infrastructure** | Valid DNS **MX records** exist (non-null; RFC 7505 Null MX `0 .` = instant VETO) | **+10** | Required baseline for any deliverable email. |
| **Infrastructure** | Active domain hygiene (SPF / DMARC present; known business mail host like Google Workspace, M365, Fastmail, Proton) | **+5** | Extra signal that domain actively operates email. |
| **Infrastructure** | **SMTP / Verification API Result = `VALID` (non-catch-all)** | **+20** | Confirmed mailbox exists on mail server. |
| **Infrastructure** | **SMTP / Verification API Result = `CATCH-ALL / ACCEPT-ALL`** | **-15** | Domain accepts *anything* — SMTP cannot prove mailbox exists! Only commit if **first-party published** OR verified recent engagement! |

#### C. Hard Penalties & Disqualifiers (Vetoes)

| Risk / Failure Condition | Penalty | Decision |
| :--- | :---: | :--- |
| Syntax invalid / Null MX / NXDOMAIN / No MX | **VETO (`= 0`)** | `hard_reject` |
| SMTP hard bounce / `mailbox_does_not_exist` / `550 5.1.1` | **VETO (`= 0`)** | `hard_reject` |
| Disposable / burner / temp mail domain (`mailinator`, `guerrillamail`, `10minutemail`, `tempmail`, `yopmail`) | **VETO (`= 0`)** | `hard_reject` |
| Privacy-masked / system address (`noreply@`, `no-reply@`, `donotreply@`, `users.noreply.github.com`, `postmaster@`, `mailer-daemon@`, `abuse@`) | **VETO (`= 0`)** | `hard_reject` |
| **Wrong Owner / Third-Party Proxy** (PR agency, talent manager, podcast host, event organizer, law firm, accountant, former employer domain, different teammate's name!) | **VETO (`= 0`)** | `hard_reject` (`attribution_mismatch`) |
| **Generic Role-Box** (`info@`, `sales@`, `support@`, `admin@`, `contact@`, `hello@`, `team@`, `hr@`, `billing@`, `legal@`, `press@`, `marketing@`) | **-35** | Reject for executive outreach *unless* solo-founder/SMB exception in Section 6.4 applies! |
| **Free Consumer Webmail** (`gmail.com`, `yahoo.com`, `outlook.com`, `hotmail.com`, `icloud.com`) | **-10** (if B2B corp target) / **0** (if creator/solo founder) | Must be **first-party published** by the person! Never *guess* a `@gmail.com`! |
| **Unverified Pattern Guess** (not published anywhere) | **-25** (and cap at `79` if catch-all) | Label strictly `provenance: "pattern_inferred"`. |
| **Single Untrusted Directory Source Only** (scraped contact DB with no live check) | **-30** | Never auto-commit without DNS/SMTP + attribution check! |
| **Domain Age `< 30` days** or parked/for-sale domain | **-25** | Likely spoofed/dead/burner domain. |
| **Prior Hard Bounce / Opt-Out** in suppression DB | **VETO (`= 0`)** | Suppress globally. |

#### D. Email Commit Gate Thresholds

| Score | Decision | Allowed DB State & Usage |
| :---: | :--- | :--- |
| **`80 – 100`** | **`AUTO-COMMIT`** | `verification_status: "verified"`. Safe for automated email sequencing. |
| **`55 – 79`** | **`QUARANTINE / REVIEW`** | `verification_status: "quarantined"`. Save with reason (e.g., `catch_all_without_publication`, `inferred_pattern`, `role_box`). **Do NOT auto-send** cold volume. Optional single low-volume probe or human review. |
| **`0 – 54`** | **`HARD REJECT`** | Do **NOT** write to active `contacts.email`. Log only in `rejected_contacts` audit trail with rejection code so it is never re-added. |

> **Golden Catch-All Rule:** If a company domain is **catch-all (`accept_all`)**, an *inferred* email (`alex@company.com`) can **never** reach `AUTO-COMMIT` purely via SMTP. It reaches `AUTO-COMMIT` only if: (a) explicitly published on a verified first-party source, **OR** (b) verified peer pattern confidence is `>= 90%` *plus* historical non-bounced reply/delivery confirmation from the sender platform, *plus* active identity confirmation.

### 6.3 Pattern Inference Rules (Strictly Controlled)

When a prospect has NO publicly published email anywhere after exhausting Routes A–F:
1. Identify the company's **exact email format** using `>= 2` verified *current* employees (e.g., `{first}.{last}@domain.com`, `{first}@domain.com`, `{f}{last}@domain.com`).
2. Calculate `pattern_confidence = matching_verified_peers / total_verified_peers`.
3. Only generate **1 primary candidate** (never spray 8 permutations at an SMTP server — that trips tarpits and blacklists your IP!) when:
   - `matching_verified_peers >= 2` AND `pattern_confidence >= 0.85`, **AND**
   - Account priority is `P0` or `P1`, **AND**
   - Domain is NOT disposable, NOT Null MX, and NOT a `gmail.com`/consumer domain.
4. Always tag inferred emails with `provenance: "pattern_inferred"`. Run 1 single clean verification check. If `valid` (non-catch-all) AND no negative flags, score typically reaches `~60–75` (or `80` only with corroborated `>= 90%` pattern + active non-catch-all SMTP confirmation). If `catch-all`, keep in `QUARANTINE` unless corroborated.

### 6.4 Role-Box, Proxy & Third-Party Email Traps

Train yourself to spot these **8 classic bad-email traps** AI agents accidentally scrape:

1. **The PR Agency Trap:** `/press` or a TechCrunch article says *"For inquiries: sarah@sparkpr.com"*. Sarah works at SparkPR, NOT the target startup! Check domain mismatch!
2. **The Podcast Host / Producer Trap:** Show notes say *"Questions? email host@awesomepod.com"* right under the guest's bio. That belongs to the podcast, NOT the guest!
3. **The Event / Conference Organizer Trap:** Speaker page footer lists `events@saasconf.org`. NOT the speaker's email!
4. **The Outsourced Web Dev / App Agency Trap:** Website footer or App Store listing has `hello@digitalstudio.io` (who built the app/site). NOT the founder!
5. **The Previous Employer Trap:** Old GitHub commit, archived conference bio, or scraped database lists `alex@oldstartup.com`, while LinkedIn shows they moved to `newco.com` 14 months ago!
6. **The Co-Founder / EA Swap Trap:** Company `/about` shows *two* founders and *one* email `maria@acme.com`. Never assign `maria@acme.com` to her co-founder `john`!
7. **The Template Placeholder Trap:** Scraped snippets containing `jane.doe@company.com`, `email@example.com`, `yourname@domain.com`, `john@acme.com` inside tutorial docs or API examples!
8. **The Parent Company / Subsidiary Trap:** Local franchise or acquired subsidiary lists a generic HQ legal mailbox `privacy@bigcorp-holdings.com` unrelated to the operating lead.

**Solo-Founder / Micro-SMB Role-Box Exception:**
A role-box (`hello@`, `contact@`, `founder@`, `hi@`) MAY be upgraded from `QUARANTINE` to `AUTO-COMMIT (account_inbox)` *only* when ALL apply:
- Company size `<= 10` people (or solo creator/consultant/agency),
- Listed explicitly on their personal site/Linktree/bio as the **direct** inquiry email,
- Valid MX + deliverable,
- Explicitly tagged `channel_scope: "shared_or_founder_inbox"` (NOT `direct_personal`) so copy addresses the team/founder appropriately!

### 6.5 WhatsApp Contact Qualification (`wa.me` & E.164)

WhatsApp is a **high-trust, high-sensitivity personal channel** (especially critical in EMEA, LATAM, MENA, Africa, APAC, and founder/SMB sales). Bad WhatsApp entries cause instant blocks and account bans.

#### Normalization Rules
- Extract raw digits from `wa.me/<digits>`, `api.whatsapp.com/send?phone=<digits>`, `tel:`, or formatted text.
- Normalize strictly to **E.164** (`+[country_code][national_subscriber_number]`, digits only after `+`, no spaces/hyphens/parentheses, total `7–15` digits).
- Reject truncated numbers, dummy numbers (`+15555555555`, `+1234567890`, repeating digits), or numbers missing an unambiguous country code (unless country is 100% unambiguous from the verified website/address + local format matches exact national length).
- **Never** invent or autocomplete missing digits.

#### Scoring & Verification Rubric (0–100)

| Evidence / Check | Points | Notes |
| :--- | :---: | :--- |
| Direct `wa.me/` or `api.whatsapp.com` link published on **verified first-party site, Linktree, or `ERS >= 85` bio** | **+45** | Highest ownership proof. |
| Label clearly indicates direct owner / founder / sales line (not customer support or dispatch) | **+15** | Check surrounding text ("Chat with Alex", "Direct WA for partnerships"). |
| E.164 valid + Country code matches verified person/HQ location (or documented operating region) | **+15** | Catch wrong-country scraping mistakes. |
| Confirmed **mobile/WhatsApp-capable** (via WhatsApp lookup/business badge or verified mobile carrier type, NOT toll-free/landline) | **+20** | Toll-free (`+1800`, `+44800`, etc.) = **VETO**. |
| Secondary source corroborates same exact E.164 number | **+10** | Google Business Profile + Official Site, etc. |
| **Penalties / Vetoes** | | |
| Toll-free / shortcode / fax / IVR / known call-center / customer-support bot | **VETO (`= 0`)** | Reject for executive outreach. |
| Group invite link (`chat.whatsapp.com/...`) mistaken for direct DM number | **VETO (`= 0`)** | Reclassify as `community_group`, NOT `contact_whatsapp`. |
| Phone pulled **only** from third-party scraper / random directory / forum comment | **-40** | `QUARANTINE` or reject — high misattribution risk! |
| Surrounding text says "Support / Order Tracking / Billing / Reception / Clinic Desk" | **-35** | Reclassify as `account_support_whatsapp`. |

**WhatsApp Gate:** `>= 80` **AUTO-COMMIT** (`verified_whatsapp`) · `55–79` **QUARANTINE** · `< 55` **REJECT**.

### 6.6 X (Twitter) Contact Qualification (`@handle`)

#### Normalization
- Canonical format: `https://x.com/<lowercase_handle>` (map legacy `twitter.com` URLs; strip `@`, query params `?s=20`, `/status/...` paths when storing the profile URL).
- Exclude reserved/system paths (`x.com/home`, `x.com/search`, `x.com/i`, `x.com/intent`, `x.com/hashtag`).

#### Scoring & Verification Rubric (0–100)

| Evidence / Check | Points | Notes |
| :--- | :---: | :--- |
| Cross-platform identity resolution **`ERS >= 85`** (bi-directional link / verified domain / company match) | **+50** | Required baseline for personal attribution. |
| Active within last `60` days (posts, replies, or quotes on relevant topics) | **+15** | Dormant accounts (`> 180` days silent) don't read DMs! |
| DM accessibility confirmed (`open_dm`, verified badge messaging, or bio says "DMs open") | **+15** | Tag `dm_status: "open" | "closed" | "unknown"`. |
| Authentic personal human signals (organic replies, varied posts, realistic follower/following ratio, real account age `> 90` days) | **+10** | Filters bots and fresh burners. |
| Bio/pinned post matches exact current company & role | **+10** | Confirms not stale or pivoted. |
| **Penalties / Vetoes** | | |
| Company brand account (`@acme`) saved as personal founder handle | **VETO for personal** | Move to `accounts.social_x`. |
| Parody / fan / archive / news-bot / airdrop-spam / impersonator cues | **VETO (`= 0`)** | Hard reject. |
| Account inactive `> 180` days | **-25** | Low reachability — deprioritize X DM as primary channel. |
| Protected / locked private account (zero visibility, no link back) | **-20** | Keep only if `ERS >= 85` via outbound site link. |
| DMs explicitly closed & bio says "No cold DMs / Email only" | **-15** (tag `do_not_dm: true`) | Still record identity, but **route outreach to Email**! |

**X Gate:** `>= 80` **AUTO-COMMIT** (`active_outreach_ready`) · `60–79` **RECORD AS IDENTITY ONLY / MONITOR** · `< 60` **REJECT**.

### 6.7 Telegram Contact Qualification (`t.me/@username`)

**CRITICAL SECURITY WARNING:** Telegram has the **highest impersonation and scam rate** of all B2B/creator/Web3 messaging channels. Attackers intentionally register lookalike handles (`@alexrivera_real`, `@alexrivera_official`, `@alex_rivera_team`, `@a1exrivera`) and reply underneath viral X posts or inside group chats. **Apply Zero-Trust Verification.**

#### Normalization
- Canonical format: `https://t.me/<lowercase_username>` (normalize `telegram.me/`, `telegram.dog/`, `@username`).
- Classify type explicitly: `personal_user` vs. `broadcast_channel` vs. `public_group` vs. `bot`. (Reject `t.me/+...` and `t.me/joinchat/...` invite links as personal contacts — those are groups/channels! Reject usernames ending in `bot` as human contacts.)

#### Scoring & Verification Rubric (0–100)

| Evidence / Check | Points | Notes |
| :--- | :---: | :--- |
| **Exact `t.me/<username>` link published outbound FROM a verified first-party source** (official site, Linktree, GitHub, verified X bio/pinned post) | **+55** | **Mandatory trust anchor.** Without this, auto-commit is IMPOSSIBLE! |
| Telegram profile bio/name/avatar **links back or matches** verified entity (bi-directional check) | **+20** | Closes the impersonation loop. |
| Confirmed `personal_user` account type (not broadcast channel, group, or `*_bot`) | **+10** | Channels can't receive DMs. |
| Zero lookalike/homoglyph/scam suffix flags | **+10** | Clean exact username match. |
| Secondary independent source repeats exact `t.me/<username>` | **+5** | Extra corroboration. |
| **Hard Vetoes / Red Flags** | | |
| **Found ONLY in replies, comments, DMs, or random Telegram group listings** (no outbound anchor from official entity) | **VETO (`cap 35`)** | Classic impersonation vector. NEVER auto-commit or message! |
| Lookalike / homoglyph / impersonator suffix (`_official`, `_real`, `_admin`, `_support`, `_bd`, `_team`, `_vault`, `l`/`I`/`1` or `0`/`O` swaps) not linked from official site | **VETO (`= 0`)** | Hard reject + flag `telegram_impersonator_risk`. |
| Username ends in `bot` / is a broadcast channel / is a group invite link | **VETO for personal DM** | Reclassify as `account_community` or discard. |
| Bio advertises unrelated crypto signals, recovery services, giveaways, or "DM to invest" | **VETO (`= 0`)** | Compromised or fake handle. |

**Telegram Gate:** `>= 80` **AUTO-COMMIT** (`verified_telegram`) · `50–79` **QUARANTINE** · `< 50` **REJECT**.

### 6.8 Secondary Channels (LinkedIn, Calendars, GitHub, Newsletters)

- **LinkedIn:** Canonicalize to `https://www.linkedin.com/in/<slug>` (strip regional subdomains like `uk.linkedin.com` → `www.`, strip tracking `?utm_*` and trailing slashes). Never confuse `/company/` with `/in/`. Note activity recency (post/comment within 90 days = high DM responsiveness).
- **Direct Booking Links (`cal.com`, `calendly.com`, `savvycal.com`, `chili-piper`):** Record as `booking_url` when published on verified first-party profile — **never** spam-book a prospect's calendar without consent; use as proof of openness / call-booking friction signal!
- **GitHub / Substack / YouTube:** Store canonical profile URLs with `ERS` score and evidence URL; useful for Layer 2 signal monitoring (new repo, post, launch) and authentic personalization hooks.

---

## 7. Part VI — Database Recording, Provenance Schema, Deduplication & Compliance

### 7.1 Canonical JSON Record Specification

Every lead committed to the database conforms to this exact typed structure:

```json
{
  "schema_version": "1.0.0",
  "account": {
    "account_id": "acct_acmecloud_com",
    "legal_name": "AcmeCloud Inc.",
    "canonical_domain": "acmecloud.com",
    "website_url": "https://acmecloud.com",
    "hq_country": "US",
    "hq_city": "San Francisco",
    "employee_band": "51-200",
    "funding_stage": "Series A",
    "industry": "B2B SaaS / Cloud Infrastructure",
    "tech_stack": ["Snowflake", "HubSpot", "Segment", "Slack"],
    "icp_fit_score": 88,
    "icp_breakdown": { "problem_fit": 28, "firmographic": 18, "technographic": 18, "buyer_access": 12, "geo_timing": 12, "disqualifiers": 0 },
    "intent_score": 74,
    "priority_score": 81,
    "priority_band": "P0",
    "status": "active_target",
    "social_handles": { "x": "https://x.com/acmecloud", "linkedin": "https://www.linkedin.com/company/acmecloud", "github": "https://github.com/acmecloud" },
    "updated_at": "2027-01-01T16:30:00Z"
  },
  "contact": {
    "contact_id": "ct_alex_rivera_acmecloud",
    "account_id": "acct_acmecloud_com",
    "full_name": "Alex Rivera",
    "first_name": "Alex",
    "last_name": "Rivera",
    "title": "VP of Growth",
    "seniority": "vp",
    "department": "growth",
    "location_city": "Austin",
    "location_country": "US",
    "is_current_role_verified": true,
    "role_verified_at": "2027-01-01T16:30:00Z",
    "channels": [
      {
        "channel_type": "email",
        "value": "alex@acmecloud.com",
        "normalized_value": "alex@acmecloud.com",
        "scope": "direct_personal",
        "provenance": "first_party_published",
        "verification_status": "verified",
        "score": 95,
        "checks": { "mx_valid": true, "smtp_status": "valid", "catch_all": false, "disposable": false, "role_box": false, "domain_matches_employer": true },
        "source_url": "https://alexrivera.dev/contact",
        "evidence_snippet": "Work: alex@acmecloud.com",
        "verified_at": "2027-01-01T16:30:00Z",
        "ttl_expires_at": "2027-04-01T16:30:00Z"
      },
      {
        "channel_type": "x",
        "value": "https://x.com/alexrivera_ops",
        "normalized_value": "x:alexrivera_ops",
        "scope": "direct_personal",
        "provenance": "bi_directional_verified",
        "verification_status": "verified",
        "score": 90,
        "checks": { "ers_score": 92, "dm_status": "open", "days_since_last_post": 4, "is_brand_account": false },
        "source_url": "https://alexrivera.dev",
        "evidence_snippet": "Bi-directional link between alexrivera.dev and x.com/alexrivera_ops",
        "verified_at": "2027-01-01T16:30:00Z",
        "ttl_expires_at": "2027-04-01T16:30:00Z"
      }
    ],
    "identity_edges": [
      {
        "from_node": "linkedin:in/alex-rivera-acme",
        "to_node": "x:alexrivera_ops",
        "ers_score": 92,
        "decision": "verified_same_entity",
        "evidence_urls": ["https://alexrivera.dev", "https://x.com/alexrivera_ops"],
        "verified_at": "2027-01-01T16:30:00Z"
      }
    ],
    "rejected_candidates": [
      {
        "channel_type": "telegram",
        "value": "https://t.me/alexrivera_official",
        "score": 0,
        "reason_code": "telegram_impersonator_risk",
        "source_url": "https://x.com/alexrivera_ops/status/123456789",
        "note": "Found only in reply thread with _official suffix; no outbound anchor from alexrivera.dev or verified bio."
      }
    ],
    "signals": [
      {
        "signal_id": "sig_20270101_001",
        "tier": "T2",
        "type": "hiring_gtm_engineer",
        "raw_score": 28,
        "effective_score": 24.3,
        "half_life_days": 21,
        "observed_at": "2026-12-28T09:00:00Z",
        "source_url": "https://boards.greenhouse.io/acmecloud/jobs/44120",
        "verbatim_fact": "Hiring Founding GTM Engineer to build signal-based outbound and enrich CRM data across 12,000 target accounts."
      }
    ],
    "suppression": { "global_dnc": false, "suppressed_channels": [], "reason": null },
    "audit_trail": { "workflow_id": "wf_internal_hiring_signal_v1", "hops_used": 3, "pages_fetched": 7, "queries_used": 3, "last_run_at": "2027-01-01T16:30:00Z" }
  }
}
```

### 7.2 Production PostgreSQL / CRM Schema

```sql
-- Core Accounts (Layer 1: Data Platform)
CREATE TABLE accounts (
  account_id        TEXT PRIMARY KEY,
  canonical_domain  TEXT NOT NULL UNIQUE,
  legal_name        TEXT NOT NULL,
  hq_country        CHAR(2),
  hq_city           TEXT,
  employee_band     TEXT,
  funding_stage     TEXT,
  industry          TEXT,
  tech_stack        JSONB NOT NULL DEFAULT '[]'::jsonb,
  icp_fit_score     SMALLINT CHECK (icp_fit_score BETWEEN 0 AND 100),
  intent_score      SMALLINT CHECK (intent_score BETWEEN 0 AND 100),
  priority_score    SMALLINT CHECK (priority_score BETWEEN 0 AND 100),
  priority_band     TEXT CHECK (priority_band IN ('P0','P1','P2','P3','DROP')),
  status            TEXT NOT NULL DEFAULT 'active_target',
  social_handles    JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Core People / Contacts
CREATE TABLE contacts (
  contact_id               TEXT PRIMARY KEY,
  account_id               TEXT REFERENCES accounts(account_id) ON DELETE CASCADE,
  full_name                TEXT NOT NULL,
  first_name               TEXT,
  last_name                TEXT,
  title                    TEXT,
  seniority                TEXT,
  department               TEXT,
  linkedin_slug            TEXT UNIQUE,
  location_city            TEXT,
  location_country         CHAR(2),
  is_current_role_verified BOOLEAN NOT NULL DEFAULT FALSE,
  role_verified_at         TIMESTAMPTZ,
  global_dnc               BOOLEAN NOT NULL DEFAULT FALSE,
  dnc_reason               TEXT,
  created_at               TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at               TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Verified & Quarantined Contact Channels (one row per channel value)
CREATE TABLE contact_channels (
  channel_id          BIGSERIAL PRIMARY KEY,
  contact_id          TEXT NOT NULL REFERENCES contacts(contact_id) ON DELETE CASCADE,
  channel_type        TEXT NOT NULL CHECK (channel_type IN ('email','whatsapp','x','telegram','linkedin','booking_url','github','newsletter')),
  normalized_value    TEXT NOT NULL,
  display_value       TEXT NOT NULL,
  scope               TEXT NOT NULL CHECK (scope IN ('direct_personal','shared_or_founder_inbox','account_support','community_group')),
  provenance          TEXT NOT NULL CHECK (provenance IN ('first_party_published','bi_directional_verified','multi_source_corroborated','enriched_vendor_verified','pattern_inferred','quarantined_unverified')),
  verification_status TEXT NOT NULL CHECK (verification_status IN ('verified','quarantined','rejected','bounced','suppressed')),
  score               SMALLINT NOT NULL CHECK (score BETWEEN 0 AND 100),
  checks_json         JSONB NOT NULL DEFAULT '{}'::jsonb,
  source_url          TEXT NOT NULL,
  evidence_snippet    TEXT NOT NULL,
  verified_at         TIMESTAMPTZ NOT NULL,
  ttl_expires_at      TIMESTAMPTZ NOT NULL,
  UNIQUE (channel_type, normalized_value)
);

-- Cross-Platform Identity Resolution Graph Edges
CREATE TABLE identity_edges (
  edge_id         BIGSERIAL PRIMARY KEY,
  contact_id      TEXT NOT NULL REFERENCES contacts(contact_id) ON DELETE CASCADE,
  from_node       TEXT NOT NULL,
  to_node         TEXT NOT NULL,
  ers_score       SMALLINT NOT NULL CHECK (ers_score BETWEEN 0 AND 100),
  decision        TEXT NOT NULL CHECK (decision IN ('verified_same_entity','probable_unconfirmed','rejected_collision')),
  signals_json    JSONB NOT NULL,
  penalties_json  JSONB NOT NULL DEFAULT '[]'::jsonb,
  verified_at     TIMESTAMPTZ NOT NULL,
  UNIQUE (from_node, to_node)
);

-- Buying Intent Signals (Layer 2: Signal Monitoring)
CREATE TABLE signals (
  signal_id       TEXT PRIMARY KEY,
  account_id      TEXT NOT NULL REFERENCES accounts(account_id) ON DELETE CASCADE,
  contact_id      TEXT REFERENCES contacts(contact_id) ON DELETE SET NULL,
  tier            TEXT NOT NULL CHECK (tier IN ('T1','T2','T3','T4')),
  signal_type     TEXT NOT NULL,
  dedup_key       TEXT NOT NULL UNIQUE,
  raw_score       SMALLINT NOT NULL,
  half_life_days  SMALLINT NOT NULL,
  source_url      TEXT NOT NULL,
  verbatim_fact   TEXT NOT NULL,
  observed_at     TIMESTAMPTZ NOT NULL
);

-- Append-Only Rejection Log (prevents repeating bad lookups / false positives)
CREATE TABLE rejected_candidates (
  rejection_id     BIGSERIAL PRIMARY KEY,
  contact_id       TEXT REFERENCES contacts(contact_id) ON DELETE SET NULL,
  account_id       TEXT REFERENCES accounts(account_id) ON DELETE SET NULL,
  channel_type     TEXT NOT NULL,
  candidate_value  TEXT NOT NULL,
  reason_code      TEXT NOT NULL,
  score            SMALLINT NOT NULL DEFAULT 0,
  source_url       TEXT,
  note             TEXT,
  rejected_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_accounts_priority ON accounts(priority_band, priority_score DESC);
CREATE INDEX idx_channels_lookup ON contact_channels(contact_id, channel_type, verification_status);
CREATE INDEX idx_signals_account_time ON signals(account_id, observed_at DESC);
CREATE INDEX idx_rejected_candidate ON rejected_candidates(channel_type, candidate_value);
```

### 7.3 Deduplication Keys & Source Survivorship Matrix

**Canonical Normalization Keys (run before every INSERT):**
- **Account:** Strip `http(s)://`, `www.`, paths, query params → lowercase `canonical_domain` (e.g., `https://www.AcmeCloud.com/pricing?ref=x` → `acmecloud.com`).
- **Contact:** Primary key = normalized `linkedin_slug` OR `email` OR `(lower(full_name) + canonical_domain)`.
- **Email:** Lowercase, strip whitespace/mailto params (note: do *not* blindly strip Gmail dots/plus tags on corporate Google Workspace unless known alias; preserve canonical `local@domain`).
- **Phone / WhatsApp:** Strict E.164 (`+digits`).
- **X / Telegram:** Casefolded `platform:username`.

**Source Survivorship Hierarchy (When Two Sources Conflict — Higher Wins):**
1. **Verified User Action / First-Party Inbound Form / Reply** (highest trust)
2. **Direct SMTP-Confirmed First-Party Published Page** (official site / verified Linktree / `rel="me"`)
3. **Bi-Directional Verified Cross-Platform Link** (`ERS >= 85`)
4. **Multi-Source Corroborated Public Evidence** (≥ 2 independent authoritative pages)
5. **Reputable Live Enrichment API (SMTP valid, non-catch-all)**
6. **Controlled Pattern Inference** (`provenance: "pattern_inferred"`)
7. **Single Unverified Directory Scrape** (lowest — never overwrites tiers 1–6!)

*Never overwrite a higher-trust value with a lower-trust value!* When a lower-trust source disagrees, log the discrepancy in `rejected_candidates` or `checks_json` without mutating the verified record.

### 7.4 Field Freshness TTLs & Re-Verification Schedule

Data decays fast. Re-verify fields automatically once `NOW() > ttl_expires_at` before sending any outreach:

| Field / Record Type | Freshness TTL | Pre-Send Check |
| :--- | :---: | :--- |
| Email (`verified`) | `90 days` | Re-check MX + SMTP if `> 60 days` since last verify or right before a high-stakes `P0` send |
| Job Title / Employer | `45 days` | Check LinkedIn / company `/team` before outreach (job changes break attribution!) |
| WhatsApp E.164 | `120 days` | Re-verify published link hasn't been removed/replaced |
| X / Telegram Handle | `90 days` | Confirm handle didn't rebrand, get hacked, or go dormant (`> 180` days) |
| Intent Signal (`T1` / `T2`) | `7–30 days` | Apply exponential half-life decay formula daily |
| Suppression / DNC | `Permanent` | Never expire unless the human explicitly re-opts in with recorded timestamp |

### 7.5 Suppression, Opt-Out Cascade & Compliance Boundaries

- **Entity-Level Opt-Out Cascade:** If Alex Rivera says *"unsubscribe"* or *"stop messaging me"* on Email, immediately set `contacts.global_dnc = true` and suppress **Email, WhatsApp, X, Telegram, and LinkedIn** tied to that resolved entity! Never move a prospect who opted out on Email over to WhatsApp.
- **Hard-Bounce Cascade:** On SMTP `550 5.1.1 User Unknown` or hard bounce, immediately mark `verification_status = 'bounced'`, insert into `rejected_candidates`, and trigger fresh role/employer verification (likely left the company!).
- **Strict Public-Data & Legal Compliance:** Honor GDPR legitimate interest / right-to-erasure, CCPA/CPRA, CAN-SPAM (accurate headers, real physical address, working 1-click unsubscribe), and PECR/TCPA consent rules (especially strict for **WhatsApp & SMS**!). In many jurisdictions, unsolicited cold WhatsApp messages require prior consent or an explicit public business inquiry invitation — always verify regional rules before triggering outbound WhatsApp.

---

## 8. Part VII — Automated Action Layer, Documentation & KPIs

### 8.1 Channel Selection Matrix

Pick the **single best primary channel** per verified contact — do not blast all 4 simultaneously:

| Persona / Region / Evidence | Primary Channel | Secondary Fallback | Avoid When |
| :--- | :--- | :--- | :--- |
| B2B SaaS / Enterprise VP / Exec (US/EU) | **Email** (`verified`, score `>= 80`) | **LinkedIn** (if active `< 60d`) or **X** (if `open_dm` + active `< 30d`) | Unverified catch-all email |
| Tech Founder / Indie Hacker / AI Builder | **X DM** (if `open_dm`, active `< 30d`) or **Email** | **GitHub/Email** or **Telegram** (only `verified_telegram`) | Closed X DMs or "No DMs" bio |
| SMB Owner / Agency / LATAM / MENA / APAC / Africa | **Email** or **WhatsApp** (`verified_whatsapp` + regional consent check!) | **LinkedIn / Instagram / Phone** | Landline/support line or missing consent |
| Web3 / Crypto / Dev Community Lead | **Telegram** (`verified_telegram` ONLY — outbound anchor!) or **X** | **Email** | Unanchored Telegram handle from replies |
| High-Priority Event / Founder Dinner (`P0`) | **Founder-Sent Email** (referencing exact city + verified signal) | Warm mutual / X reply | Generic SDR-template drip |

### 8.2 Evidence-Grounded Personalization Rules

1. **Citation Rule:** Every specific personalization claim (e.g., *"saw you're hiring a Founding GTM Engineer"*, *"congrats on the Series A"*, *"liked your Substack piece on territory equity"*) MUST map to a stored `signal.source_url` and `verbatim_fact`.
2. **No Fake Flattery:** Never output generic filler (*"Hope this finds you well"*, *"I was blown away by your impressive LinkedIn profile"*).
3. **One Problem, One Proof:** Connect the verified signal → the concrete GTM bottleneck → one specific proof/mini-PoC idea tailored to their actual stack or data.

### 8.3 Workflow Documentation Template (Wins & Failures)

Use this exact markdown template to build your internal **~50-workflow playbook library** (Framework 03):

```markdown
## Workflow ID: wf_<team>_<name>_v<N>
- **Owner Team:** Internal Pipeline Lab | Forward-Deployed PoC
- **Status:** Testing | Proven (Library Ready) | Deprecated (Failed)
- **Problem Solved:** <1–2 sentences: exact revenue/GTM problem>
- **Target ICP / Segment:** <firmographics, persona, geo>
- **Required Layer 1 Data Inputs:** <exact tables/fields + minimum quality score>
- **Layer 2 Trigger / Signal(s):** <tier, source, half-life, exact filter logic>
- **Layer 3 Action & Channel:** <channel gate, sequence steps, SLA, personalization hook>
- **Verification Gates Used:** <e.g., Email >= 80, ERS >= 85, no role-boxes>
- **Measured Results (90-Day / Test Window):**
  - Accounts Touched: N | Verified Reachable %: X% | Hard Bounce %: X%
  - False Attribution Count: N | Reply %: X% | Qualified Meeting %: X% | Pipeline $: $X
- **Failure Modes Observed / Why It Failed (if applicable):** <exact failure root cause>
- **Forward-Deployed Adaptation Notes:** <how to customize against a prospect's live data in 1 call>
```

### 8.4 GTM Engineering Performance Metrics & Target Thresholds

| Metric | Formula | Production Target | Alarm Threshold |
| :--- | :--- | :---: | :---: |
| **Hard Bounce Rate** | `hard_bounces / emails_sent` | **`< 1.5%`** | `> 3.0%` (pause sequence!) |
| **False Attribution Rate** | `wrong_person_contacts / total_audited_contacts` | **`< 1.0%`** | `> 2.0%` (tighten gate!) |
| **Contact Precision (Email)** | `verified_valid_emails / auto_committed_emails` | **`>= 96%`** | `< 92%` |
| **Identity Merge Precision** | `true_same_entity_merges / auto_merged_edges` | **`>= 98%`** | `< 95%` |
| **Speed-to-Qualified-Meeting** | Median time from `T1` signal → booked meeting | `< 4 hours` (inbound) | `> 24 hours` |
| **Verified Reachable Coverage** | `P0/P1 accounts with >= 1 verified contact / total P0/P1` | **`>= 75%`** | `< 50%` |
| **Cost per Verified Lead** | `(tool + compute credits) / auto_committed_leads` | Tracked by workflow | Spike `> 2×` baseline |
| **Pipeline per Account Touched** | `qualified_pipeline_created / accounts_entered` | Rising QoQ | Flat/declining |
| **Library Reuse Rate** | `% of FD PoCs built from documented internal workflows` | **`>= 70%`** | `< 40%` (silo warning) |

---

## 9. Part VIII — Master State Machine, Worked Examples & Cheat Sheet

### 9.1 12-Step Autonomous Execution Loop

Run this exact loop for every account/lead task:

1. **Deduplicate Seed:** Canonicalize domain/URL/name; check `accounts`, `contacts`, `rejected_candidates`, and `global_dnc`. Exit early if suppressed or fresh (`< TTL`).
2. **Score ICP Fit (0–100):** Check disqualifiers. If `ICP < 55`, log and **STOP**.
3. **Collect & Decay-Score Signals:** Gather `T1–T4` signals, dedup syndications, compute `Intent_Score` and `Priority_Band`.
4. **Select Buying-Committee Target(s):** Identify exact decision-maker(s) for the product (`1–3` contacts for SMB/Mid-Market; `3–5` for Enterprise).
5. **Confirm Current Role:** Verify target currently works at the target company (date-check LinkedIn/team page/press). Reject departed contacts (reroute as Champion signal if moved to another ICP account!).
6. **Initialize Hop Graph (`H0`):** Set `visited_urls`, `hops_used = 0`, `pages_fetched <= 12`, `queries <= 6`.
7. **Run Breadcrumb Routes (A–G):** Follow priority links (Linktree/Bento → Personal Domain → `/team`/`/contact`/`/impressum` → GitHub/Media/Registries → Direct Messaging).
8. **Score Cross-Platform Identity (`ERS`, 0–100):** For every discovered social/domain node, apply Section 5 weights + collision vetoes. Merge only if `ERS >= 85`.
9. **Run Attribution Gate:** Confirm every candidate email, WhatsApp, X, and Telegram handle belongs to *this* human at *this* current company (not PR agency, host, teammate, past job, or impersonator).
10. **Run Channel-Specific Qualification:** Normalize & score Email (`0–100`), WhatsApp (`0–100`), X (`0–100`), Telegram (`0–100`). Apply hard vetoes & catch-all rules.
11. **Write Clean Records + Receipts:** Insert/upsert `AUTO-COMMIT` records with `source_url`, `evidence_snippet`, `provenance`, `ttl_expires_at`. Route `QUARANTINE` to review queue. Append `HARD REJECT` to `rejected_candidates`.
12. **Trigger Action & Log Playbook Telemetry:** Select single best channel, ground personalization in verified `signal.verbatim_fact`, enforce compliance/opt-out check, and record outcome to feed the closed loop!

### 9.2 Worked Example A — Clean Multi-Hop Resolution

- **Seed (`H0`):** Job board diff shows `AcmeCloud` (`acmecloud.com`) posted *"Founding GTM Engineer"* (`T2`, `S_raw = 28`, 4 days old → `S_eff = 24.3`). `ICP = 88`, `Priority = P0`.
- **Hop 1 (`H1`):** `acmecloud.com/team` lists **Alex Rivera, VP of Growth** + LinkedIn `linkedin.com/in/alex-rivera-acme`.
- **Hop 2 (`H2`):** Search `"Alex Rivera" "AcmeCloud" site:x.com` finds `@alexrivera_ops` (Austin, TX; bio: `VP Growth @ AcmeCloud`, link: `linktr.ee/alexrivera`). Fetch Linktree → exposes `alexrivera.dev` + button `X` + button `Email`.
- **Hop 3 (`H3`):** Fetch `alexrivera.dev/contact` → links **back** to `linkedin.com/in/alex-rivera-acme` AND `x.com/alexrivera_ops` + explicitly prints `alex@acmecloud.com`.
- **Hop 4 (`H4`):**
  - **Identity Resolution (`ERS`):** Bi-directional link via `alexrivera.dev` (`+55`) + same company/role (`+25`) + matching city/handle (`+12`) = **`92` → AUTO-MERGE (`verified_same_entity`)**.
  - **Email Gate (`alex@acmecloud.com`):** First-party published (`+35`) + matches name (`+15`) + matches current domain (`+10`) + MX valid Google Workspace (`+10`, `+5`) + SMTP `valid`, non-catch-all (`+20`) = **`95` → AUTO-COMMIT (`verified`)**.
  - **Telegram Reply Candidate (`t.me/alexrivera_official`):** Seen only in a viral X reply thread with `_official` suffix, NOT linked from `alexrivera.dev`, Linktree, or X bio → **VETO (`0`, `telegram_impersonator_risk`) → Logged in `rejected_candidates`!**
- **Result:** Clean account + verified Email (`95`) + verified X (`90`, DMs open, active 4d ago) + fake Telegram blocked before reaching CRM. Primary channel selected: **Email** (referencing the Founding GTM Engineer job post verbatim).

### 9.3 Worked Example B — Hard Rejection (Attribution Trap + Collision)

- **Seed (`H0`):** Article quotes **Daniel Kim, CTO of NovaPay** on payments launch.
- **Discovery Errors Avoided:**
  1. Press footer lists `press@brightcomms-pr.com` → **VETO (`0`, `attribution_mismatch: pr_agency_domain`)**.
  2. LinkedIn search finds **14 Daniel Kims** in San Francisco; #1 result is `Daniel Kim, Staff Eng at Stripe` (different employer, no links back) → **VETO (`0`, `common_name_collision`)**.
  3. GitHub commit from 2022 shows `dkim@oldfin.io`, while current domain is `novapay.com` → **VETO (`0`, `stale_previous_employer`)**.
  4. Inferred `daniel@novapay.com` hits MX `novapay.com` (**catch-all / accept-all**), only 1 peer email confirmed (`< 2` peers required) → Score: `15 (name) + 10 (domain) + 10 (MX) - 15 (catch-all) - 25 (unverified pattern)` = **`0` (`QUARANTINE/REJECT`)**.
- **Result:** Agent records **Account + Signal**, sets contact email to `null` (`unresolved`), saves all 4 failed attempts in `rejected_candidates`, and **protects the CRM from 4 toxic records in one run**.

### 9.4 Worked Example C — "CEO Dinner in San Francisco" Automated Spec

```yaml
workflow_id: wf_internal_exec_dinner_geo_v2
trigger: Manual event parameter { city: "San Francisco", radius_km: 40, target_seats: 20, backup_seats: 15 }
layer_1_query:
  accounts: priority_band IN ('P0','P1','active_customer_expansion') AND status != 'competitor'
  contacts: seniority IN ('c_level','founder','vp') AND location_city = 'San Francisco' AND is_current_role_verified = true AND global_dnc = false
  channel_gate: email verification_status = 'verified' (score >= 80)
layer_2_ranking_formula:
  score: (0.35 * icp_fit_score) + (0.35 * intent_score) + (0.20 * relationship_history_score) + (0.10 * recent_engagement_90d)
  diversification: max 2 seats from same account_id
layer_3_actions:
  1. Re-verify email MX/SMTP + confirm title still current (TTL <= 45d)
  2. Draft founder-authored personal invite referencing 1 verified signal/shared connection
  3. Send Wave 1 (top 20); backfill declines from ordered Waitlist (15)
  4. Track RSVP status → suppress reminders on decline → log attendance
  5. Post-event (+24h): trigger tailored thank-you + calendar bridge toward qualified meeting
documentation_hook: Log acceptance %, show-up %, pipeline generated within 60 days; share template with Forward-Deployed library for customer events.
```

### 9.5 Quick-Reference Decision Threshold Card

| Gate / Decision | AUTO-COMMIT | QUARANTINE / REVIEW | HARD REJECT |
| :--- | :---: | :---: | :---: |
| **Account ICP Fit** | `>= 75` (Full `H4`) | `55 – 74` (Standard `H2`) | `< 55` (Drop) |
| **Cross-Platform Identity (`ERS`)** | **`>= 85`** | `60 – 84` | `< 60` (or Veto) |
| **Email Qualification** | **`>= 80`** (+ non-catch-all OR published!) | `55 – 79` | `< 55` (or Veto) |
| **WhatsApp (`wa.me` / E.164)** | **`>= 80`** (+ regional consent!) | `55 – 79` | `< 55` (or Landline/Group) |
| **X (Twitter) DM Outreach** | **`>= 80`** (+ `ERS >= 85` + open DM) | `60 – 79` (Identity only) | `< 60` (or Brand/Parody) |
| **Telegram (`t.me/@user`)** | **`>= 80`** (**MUST have outbound anchor!**) | `50 – 79` | `< 50` (Replies/Lookalike!) |
| **Max Hop Budget** | `H_max = 4` · `12 pages` · `6 queries` | — | Exceeded → Stop |
| **Pattern Inference Min Peers** | `>= 2` peers AND `>= 85%` match | `< 2` peers → Do NOT infer | Consumer Gmail → NEVER |
| **Hard Bounce / False Attr. Alarms** | `< 1.5%` bounce · `< 1.0%` false attr. | Pause at `2.0%` | Stop at `3.0%` |

---

*End of `gtm_skill.md`. Keep this specification alongside your agent instructions and update Section 8.3 workflow records after every production campaign.*
---

## 10. B2C, Creator, Local Service & Everyday Individual Qualification Addendum

Not every outreach goal targets B2B SaaS buyers. When a user runs a **B2C, creator, local service, freelance consumer, event, or everyday individual campaign** (for example: *wedding/event photography*, *personal fitness coaching*, *salon/restaurant bookings*, *real-estate renters/buyers*, *indie creators*, *parents/students/brides*), **DO NOT apply B2B firmographic vetoes** (`headcount`, `Series A/B funding`, `enterprise tech stack`, or `buying committees`).

### 10.1 When to Switch to B2C Qualification Mode
Trigger B2C Mode automatically whenever:
- The active Prompt Template or Target Niche is consumer-facing (`wedding`, `photography`, `coaching`, `local service`, `creator`, `real estate`, `tutoring`, `home services`, `beauty`, `fitness`, `events`), OR
- Prospects are individual people rather than funded software organizations.

### 10.2 B2C Scoring Gates (Replacing B2B Firmographics)
1. **Consumer Fit (`ICP`, 0–100):**
   - Service/need match to user offer (`+40`)
   - Geography / city / timezone compatibility (`+25` when in-person or local timezone matters)
   - Timing / active intent window (`+25`: e.g., upcoming wedding date, recent "looking for..." / "recommendations?" post)
   - Hard disqualifiers: spam/bot accounts, irrelevant geography when strictly local, or already solved ("booked thanks!").
2. **Consumer Intent Signals (`T1`–`T3`):**
   - **T1 (`+35`):** Explicit public request in last 14 days (*"Looking for a wedding photographer in Austin..."*, *"Need a trainer..."*, *"Anyone know a good..."*).
   - **T2 (`+22`):** Life event / milestone announcement (engagement, move, launch, pop-up event, storefront opening).
   - **T3 (`+12`):** Relevant community participation (local Facebook group thread, IG comments, X replies asking for referrals).
3. **B2C Attribution & Contactability (`ERS >= 80`):**
   - Confirm the WhatsApp number, email, IG/X handle, or Facebook Messenger profile actually belongs to **that exact person or small-business owner** (`ERS >= 80`).
   - Personal `@gmail.com` / `@yahoo.com` / `@icloud.com` addresses ARE valid in B2C Mode when explicitly published or verified on the prospect's public bio/Linktree/booking page — never penalize consumer email domains in B2C campaigns!
   - Always honor quiet hours, local DNC/opt-out rules, and natural human phrasing (no corporate B2B buzzwords like *"align synergies"* or *"decision-maker stack"*).

### 10.3 X (Twitter) Lookup & Post Extraction Protocol
Because raw `x.com` URLs block headless scrapers and return empty shells:
1. **Prefer `fmcrawl` first** (`https://github.com/lourdjvke/fmcrawl`, CLI `--handle` or recon API) whenever available in your environment.
2. **Fallback to `fxtwitter`:** Rewrite `https://x.com/<handle>/status/<id>` -> **`https://api.fxtwitter.com/<handle>/status/<id>`** (structured JSON with author bio, verified followers, post text, media, replies) or `https://fxtwitter.com/<handle>/status/<id>` + web search (`POST /discover`) and page extraction (`POST /extract`) to inspect real tweet content, reply threads, and outbound bio links accurately.
