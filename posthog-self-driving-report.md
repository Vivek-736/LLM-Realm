# PostHog Self-driving Setup Report

**Project:** LLM Realm  
**Date:** 2026-08-21  
**Inbox:** https://us.posthog.com/project/569316/inbox

---

## Summary

PostHog Self-driving was configured for LLM Realm. Signal sources for error tracking, session replay, health checks, and support were enabled; the GitHub App was connected so Self-driving can research findings against the codebase and open fixes. Findings will start appearing in the [Self-driving inbox](https://us.posthog.com/project/569316/inbox) within ~30 minutes.

---

## AI data processing

**Status:** Approved. Organization-level AI data processing consent was granted before this run.

---

## GitHub

**Status:** Connected during this run.  
**Account:** Vivek-736  
**Integration ID:** 237705

Self-driving uses this to look up code context when researching findings and to open draft fix PRs.

---

## Products enabled

The `products-enable` MCP tool was not available on this deployment. The following products require a manual enable in PostHog settings:

| Product                 | Status                                                                                                   | Action required                                                  |
| ----------------------- | -------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| Session Replay          | **Needs manual enable**                                                                                  | Settings → Session replay → "Record user sessions"               |
| Error Tracking          | **SDK configured** (`capture_exceptions: true` in `instrumentation-client.ts`) — needs project toggle ON | Settings → Error tracking → "Enable exception autocapture"       |
| Support (Conversations) | **Needs manual enable**                                                                                  | Enable from the product sidebar, then connect an inbound channel |

The `posthog.init` call in `instrumentation-client.ts` is clean — no `disable_session_recording` or `capture_exceptions: false` overrides — so the server-side flips will take effect immediately once toggled on.

> **Support follow-up:** Conversations tickets only arrive once an inbound channel (email, inbox, or Slack) is connected in PostHog. See the Follow-ups section below.

---

## Signal sources

All sources were created fresh (no pre-existing configs).

| source\_product  | source\_type               | Action                                                                                          |
| ---------------- | -------------------------- | ----------------------------------------------------------------------------------------------- |
| `health_checks`  | `health_issue`             | **Enabled** (id: `01a023dd-a32f-76bf-a437-acc51c365c98`)                                        |
| `error_tracking` | `issue_created`            | **Enabled** (id: `01a023dd-a5d1-770a-9db5-35e8bcdfa654`)                                        |
| `error_tracking` | `issue_reopened`           | **Enabled** (id: `01a023dd-a868-7c5a-8fd1-406ee2a4cfa4`)                                        |
| `error_tracking` | `issue_spiking`            | **Enabled** (id: `01a023dd-b904-7f6d-af2b-9d1a272f12ea`)                                        |
| `session_replay` | `session_analysis_cluster` | **Enabled** (id: `01a023dd-bb6c-7f0b-bbe0-70089f084912`) — sample rate: 10%                     |
| `conversations`  | `ticket`                   | **Enabled** (id: `01a023dd-bdcc-77bb-a7cf-ab7d4507fd97`) — dormant until a channel is connected |
| `signals_scout`  | `cross_source_issue`       | **On by default** — no config row needed                                                        |

---

## Connected tools

No external tools were selected.

| Tool          | Status   |
| ------------- | -------- |
| GitHub Issues | Not used |
| Linear        | Not used |
| Jira          | Not used |
| Sentry        | Not used |
| Zendesk       | Not used |

External tool sources can be connected later from https://us.posthog.com/project/569316/pipeline/new/source.

---

## Scout troop

**Budget:** 100 runs/day (early access default, confirmed via `scout-metadata-get`). 3 runs per tick. 0 runs used today.  
**Banner:** "Scouts are in early access. Each project gets up to 100 scout runs a day. Contact team-self-driving@posthog.com if you need more."

### Enabled (4 scouts)

| Scout                         | What it watches                                                                           |
| ----------------------------- | ----------------------------------------------------------------------------------------- |
| `signals-scout-general`       | Cross-product correlations and surfaces no specialist covers                              |
| `signals-scout-web-analytics` | Per-channel session volume, attribution breakage, landing-page health                     |
| `signals-scout-web-vitals`    | Core Web Vitals (LCP, INP, CLS, FCP) per page vs. Google thresholds and your own baseline |
| `signals-scout-health-checks` | PostHog instrumentation health issues, weighted by blast radius                           |

### Disabled (23 scouts)

| Scout                              | Reason disabled                                                                                                                           |
| ---------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `signals-scout-error-tracking`     | **Covered by native source** — error tracking findings reach the inbox via the `error_tracking` source rows; a scout would duplicate them |
| `signals-scout-session-replay`     | **Covered by native source** — session replay findings reach the inbox via `session_replay/session_analysis_cluster`                      |
| `signals-scout-feature-flags`      | No feature flags in use (no `$feature_flag_called` events found, no flags configured) — re-enable if you start using flags                |
| `signals-scout-surveys`            | No surveys in use — re-enable if you add PostHog surveys                                                                                  |
| `signals-scout-experiments`        | No A/B experiments active — re-enable if you run experiments                                                                              |
| `signals-scout-revenue-analytics`  | No payment SDK (Stripe, Paddle, etc.) detected — re-enable if you add revenue tracking                                                    |
| `signals-scout-ai-observability`   | No `$ai_*` events or LLM SDK in this repo — re-enable if you instrument LLM analytics                                                     |
| `signals-scout-logs`               | PostHog logs product not in use — re-enable if you start capturing logs                                                                   |
| `signals-scout-csp-violations`     | No CSP reporting configured — re-enable if you add CSP                                                                                    |
| `signals-scout-customer-analytics` | Not a B2B / group-analytics app — re-enable if you adopt account groups                                                                   |
| `signals-scout-data-pipelines`     | No CDP destinations, batch exports, or hog flows — re-enable if you add pipelines                                                         |
| `signals-scout-data-warehouse`     | No data warehouse sources connected — re-enable if you connect warehouse data                                                             |
| `signals-scout-conversations`      | Support product enabled but no inbound channel connected yet — re-enable after connecting a channel                                       |
| `signals-scout-anomaly-detection`  | Disabled for now (fresh project, minimal data baseline) — re-enable as traffic grows                                                      |
| `signals-scout-observability-gaps` | Disabled for now (minimal insights/dashboards yet) — re-enable as you build coverage                                                      |
| `signals-scout-product-analytics`  | No saved funnel/retention/lifecycle insights yet — re-enable once you build them                                                          |
| `signals-scout-replay-vision`      | No prior Replay Vision observations accumulated — re-enable after recordings build up                                                     |
| `signals-scout-apm`                | No OpenTelemetry/APM spans — re-enable if you add distributed tracing                                                                     |
| `signals-scout-inbox-validation`   | Fresh setup, no resolved reports to validate — re-enable after you've shipped fixes                                                       |
| `signals-scout-insight-alerts`     | No insight alerts configured — re-enable if you set up alerts                                                                             |
| `signals-scout-mcp-tool-calls`     | Not applicable to this project                                                                                                            |
| `signals-scout-skills-store`       | Not applicable to this project                                                                                                            |
| `signals-scout-tasks`              | No PostHog Tasks in use — re-enable if applicable                                                                                         |

---

## Custom scouts

**None warranted at this stage.**

All candidate surfaces failed the "Is it watchable?" filter — the project currently has only a `homepage_viewed` event and no domain-specific funnels, comparison flows, or auth events instrumented yet.

Surfaces considered and ruled out:

| Surface                | Filter that ruled it out                                             |
| ---------------------- | -------------------------------------------------------------------- |
| LLM comparison funnel  | Not watchable — no events; comparison interface not yet built        |
| Auth/signup funnel     | Not watchable — Clerk handles auth, no custom events captured        |
| Homepage engagement    | Not watchable — only `homepage_viewed`; too thin for a discriminator |
| Model search/discovery | Not watchable — no events; feature not yet built                     |

As the product builds out — LLM comparison flows, model selection events, results views — custom scouts will be a natural next step. **Noise escape hatch:** if a future scout turns out noisy, set `emit: false` on its config in PostHog to switch it to dry-run (it still runs and logs but writes nothing to the inbox).

---

## Replay Vision scanners

Replay Vision scanners are LLMs that watch individual session recordings on a schedule and push what they find straight into the inbox. They are the only part of this setup that spends Replay Vision quota. Findings arrive at half weight, so two independent findings are required before a report is promoted.

**No recordings exist yet** (fresh project) — both scanners are armed and will start working the day recordings begin, with no second setup required.

| Scanner                      | Type    | What it watches                                                                                | Query scope                                    | Sampling rate | Est. monthly credits  |
| ---------------------------- | ------- | ---------------------------------------------------------------------------------------------- | ---------------------------------------------- | ------------- | --------------------- |
| LLM comparison page failures | monitor | Visible breakage: blank screens, failed content loads, unresponsive UI on the homepage         | URL contains `/` (homepage — current key flow) | 50%           | 0 (no recordings yet) |
| LLM Realm user frustration   | monitor | User frustration: rage-clicks, hammering unresponsive elements, hunting for missing navigation | `$rageclick` events only                       | 100%          | 0 (no recordings yet) |

**Query scope rationale (breakage monitor):** The app currently has one page (the homepage at `/`). As the product grows — comparison flows, model detail pages — the query should be updated to scope to the key completion page.

Both scanners emit signals directly to the inbox (`emits_signals: true`). Their queries are disjoint: the breakage monitor owns the _where_ axis (URL scope); the frustration monitor owns the _what_ axis (`$rageclick` gate).

---

## Follow-ups

- [ ] **Enable Session Replay** in PostHog: Settings → Session replay → "Record user sessions"
- [ ] **Enable Error Tracking** in PostHog: Settings → Error tracking → "Enable exception autocapture"
- [ ] **Enable Support (Conversations)** from the PostHog product sidebar
- [ ] **Connect a support inbound channel** (email, inbox, or Slack) in PostHog so the Conversations source starts producing tickets — go to the Support product in PostHog to connect a channel
- [ ] **As the app grows:** update the breakage scanner's URL query to target the key completion flow (e.g. `/compare`, `/results`) when those pages are built
- [ ] **Add custom scouts** once LLM comparison flows, model selection, and user results are instrumented (e.g. a comparison funnel scout watching drop-off between model selection and results viewed)
- [ ] **Enable `signals-scout-ai-observability`** if/when you instrument LLM API calls with `$ai_*` events (the app compares LLMs — tracking queries, latency, and model usage would be a natural addition)

---

## What happens next

The scout coordinator picks up fresh configs within ~30 minutes. Scout runs draw from the project's daily budget (100 runs/day during early access). Findings cluster into reports in the inbox at https://us.posthog.com/project/569316/inbox; immediately-actionable ones can start coding tasks automatically (draft PR, $15 each — only for issues Self-driving judges fixable).
