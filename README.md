Workflow:
Input:
Action:
Proof:

[![Live Interactive Demo](https://img.shields.io/badge/demo-live%20interactive-2fa87c?style=flat-square)](https://starrock7205-pixel.github.io/vyaparsetu/)
[![Live SIE](https://img.shields.io/badge/SIE-live%20BAAI%2Fbge-m3%20%C2%B7%20Gemma-4-31B%20%C2%B7%20GLiNER-9b8f8f?style=flat-square)](#live-sie-deterministic-fallback-guarantee)
[![Cases](https://img.shields.io/badge/cases-A--E-1e7a5a?style=flat-square)](#the-5-live-verified-proof-scenarios-cases-ae)

**Live Interactive Demo:** [https://starrock7205-pixel.github.io/vyaparsetu/](https://starrock7205-pixel.github.io/vyaparsetu/)

> **VyaparSetu** is an agentic AI system for Indian wholesale and distributor businesses — turning messy, multilingual, multimodal business inputs into structured credit, dispute, and dispatch decisions.

## The Philosophy — From Monsoon Chaos to Calm Order

In a bustling mandi or distributor warehouse, the real world never sends clean tickets.

A buyer WhatsApps a voice note mid-festival. The words come out Hinglish, half-mumbled, urgent. Someone forwards a PO reference that is close but not exact. A UPI payment slips in on a slightly blurry photo.

Generic chatbots either freeze or guess. Plain ERPs hold deterministic rules but no intelligence — they cannot understand the chaos before the rules apply.

**VyaparSetu bridges that gap:**

> **Live SIE intelligence first, deterministic trust always.**

Think of it like a natural watershed: the monsoon of Indian business chaos pours in — voice, language, noise — and VyaparSetu filters, understands, enforces hard financial boundaries, asks before guessing, holds risk for humans, and lets clean orders flow to calm, safe decisions.

## The Agent Loop

**Workflow:** Move a business situation — credit request, dispute, or dispatch order — toward a clear decision.

**Input:** Messy, multilingual/multimodal Indian business data: voice notes, chats, invoices, document photos, emails.

**Action:** Check rules → ask instead of guessing when unclear → hold risky or rule-violating orders for human approval → check outbound replies.

**Proof:** Structured JSON output with reasoning and evidence for every decision.

## System Architecture Blueprint

```
[1] Multimodal Ingestion — messy Indian business data
        (voice notes · WhatsApp Hinglish chats · UPI slips · PO references)

        ▼

[2] Live SIE Serverless Layer — BAAI/bge-m3 · google/gemma-4-31B-it · urchade/gliner_multi-v2.1

        ▼

[3] Deterministic Rule & Clarity Guard — credit limits R1 · overdue checks R2 · ask-before-guess · holds

        ├── clear & safe ─────────────► [4] Guarded Outbound Execution + Structured Audit JSON
        │
        └── unclear / risky ────────► [5] Human Approval Gate → final decision
```

## What Existing Tools Miss (Comparison Matrix)

| Capability | Generic LLM Chatbot | Legacy ERP / Static Tools | VyaparSetu |
|---|---|---|---|
| Multilingual / multimodal handling | Partial | None | **Full** — voice, Hinglish, UPI OCR, PO refs |
| Guess-before-verify risk | High | Low | **Low** — ask-before-guess + rules |
| Credit / overdue enforcement | Absent | Present | **Present + live intelligence** |
| Timeout / resilience | Fails | Medium | **Deterministic fallback** |
| Auditability / JSON proof | Logs | Partial | **Full structured JSON** |

## The 5 Live-Verified Proof Scenarios (Cases A–E)

| Case | Scenario | Format | Language | SIE Model | Decision |
|---|---|---|---|---|---|
| **A** | *"Hey bhai, PO 4471 wali baat hai..."* → dispatch order | WhatsApp text | English + Hindi | `BAAI/bge-m3` encode | ✅ **matched** — commit allowed, dispatch ready |
| **B** | *"Bhai, humhe lagta hai kuch dawai chahiye tha..."* → ambiguous medicine qty | WhatsApp voice note | Hinglish | `google/gemma-4-31B-it` generate | ✅ **needs_clarification** — 3 clarifying questions |
| **C** | *"Bhej do bhaiji, dispatch karo abhi. Stock hai na."* → dispatch over WhatsApp | WhatsApp text | English | `google/gemma-4-31B-it` generate | ✅ **held_for_human_approval** — overdue → hold |
| **D** | *"UPI note OCR: ₹2,500 paid..."* → payment slip | UPI note photo | Telugu + English | `urchade/gliner_multi-v2.1` extract | ✅ **payment_resolved** — amount matched, balance cleared |
| **E** | Same UPI scenario, SIE forced-failing | UPI note photo | Telugu + English | forced fallback (`SIE_TIMEOUT`) | ✅ deterministic fallback engaged |

## Live SIE + Deterministic Fallback Guarantee

- Live SIE Serverless calls via `SIE_BACKEND=sie` + `SIE_API_KEY` (never printed or committed).
- Live models wired: `BAAI/bge-m3` (encode), `google/gemma-4-31B-it:h100-96k-hires-out8k-no-spec` (generate via `/v1/chat/completions`), `urchade/gliner_multi-v2.1` (extract).
- On any SIE failure or timeout, VyaparSetu keeps the deterministic fallback path, preserves structured JSON, outbound guard result, and escalates to human.
- Demo Case E forces that deterministic fallback with reason `SIE_TIMEOUT`.

## 3-Command Local Quickstart & Security Guarantee

```bash
git clone https://github.com/starrock7205-pixel/vyaparsetu.git
cd vyaparsetu
cp .env.example .env
# add your real SIE_API_KEY to .env
python3 run_demo.py --pretty
```

- `python3 run_demo.py` writes `demo_output.json` — structured JSON proof for every decision.
- `python3 run_demo.py --pretty` prints a clean terminal summary of each case.
- `.env` is gitignored and never committed or printed; zero secrets exist in source.

## Output

`demo_output.json` — structured JSON proof for every decision.

## Interactive Live Demo

The full interactive experience lives at **[https://starrock7205-pixel.github.io/vyaparsetu/](https://starrock7205-pixel.github.io/vyaparsetu/)** — hero status pills, clickable Cases A–E explorer with raw input, SIE badge, rule guard, guarded reply bubble, and collapsible structured JSON.

---

*VyaparSetu · Calm AI for Messy Indian Commerce*
