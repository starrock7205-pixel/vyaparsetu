Workflow:
Input:
Action:
Proof:

# VyaparSetu

**VyaparSetu turns the beautiful chaos of Indian wholesale business into calm, safe decisions.**

VyaparSetu is an agentic AI system for Indian wholesale and distributor businesses — turning messy, multilingual, multimodal business inputs into structured credit, dispute, and dispatch decisions.

## Why VyaparSetu Exists

In a bustling mandi or distributor warehouse, the real world never sends clean tickets.

A buyer WhatsApps a voice note mid-festival. The words come out Hinglish, half-mumbled, with a medicine name that is almost right. Someone forwards a purchase order reference that is close but not exact. A UPI payment slips in on a photo that is slightly blurry.

Generic chatbots either freeze or guess. Plain ERPs hold deterministic rules but no intelligence — they cannot understand the chaos before the rules apply.

**VyaparSetu bridges that gap:**

> Live SIE intelligence first, deterministic trust always.

When a dispatch lands on a distributor quietly drowning in overdue debt, or when a buyer asks *"kitna lene wala hai?"* — VyaparSetu listens, understands, checks the rules, asks before guessing, holds risk for human approval, and replies with a guarded, structured answer.

## The Agent Loop

```
[1] INPUT — messy Indian business data
        (voice notes · WhatsApp Hinglish chats · UPI slips · PO references)

        ▼

[2] LIVE SIE INTELLIGENCE
        (BAAI/bge-m3 encode · google/gemma-4-31B-it generate · urchade/gliner_multi-v2.1 extract)

        ▼

[3] DETERMINISTIC RULE & CLARITY GUARD
        (credit limits R1 · overdue checks R2 · ask-before-guess · holds)

        ├── clear & safe ─────────────► [4] GUARDED REPLY + STRUCTURED JSON
        │
        └── unclear / risky ────────► [5] HUMAN APPROVAL GATE → final decision
```

**Workflow:** Move a business situation — credit request, dispute, or dispatch order — toward a clear decision.

**Input:** Messy, multilingual/multimodal Indian business data: voice notes, chats, invoices, document photos, emails.

**Action:** Check rules → ask instead of guessing when unclear → hold risky or rule-violating orders for human approval → check outbound replies.

**Proof:** Structured JSON output with reasoning and evidence for every decision.

## What Existing Tools Miss

| Area | Generic Chatbots / Plain ERPs | VyaparSetu |
|---|---|---|
| Deterministic business rules | ❌ Usually absent | ✅ Credit limits (R1), overdue checks (R2) |
| Ask before guessing | ❌ Often answers blindly | ✅ Clarifying questions when ambiguous |
| Human approval holds | ❌ Rarely built-in | ✅ Risky orders held for humans |
| Multilingual / multimodal input | ⚠️ Partial (English-only mostly) | ✅ Voice, Hinglish, WhatsApp, UPI slips |
| Live model intelligence | ❌ Static/heuristic | ✅ SIE: embeddings, generation, extraction |
| Structured JSON proof | ⚠️ Partial logs | ✅ Every decision ships structured JSON |

## Demo Cases A–E — Live SIE, Calm Decisions

| Case | Input scenario | Format | Language | Live SIE call | Decision |
|---|---|---|---|---|---|
| **A** | *"Hey bhai, PO 4471 wali baat hai..."* → dispatch order | WhatsApp text | English + Hindi | `BAAI/bge-m3` encode | ✅ **matched** — commit allowed, dispatch ready |
| **B** | *"Bhai, humhe lagta hai kuch dawai chahiye tha..."* → ambiguous medicine qty | WhatsApp voice note | Hinglish | `google/gemma-4-31B-it` generate | ✅ **needs_clarification** — asked 3 sharp questions |
| **C** | *"Bhej do bhaiji, dispatch karo abhi. Stock hai na."* → dispatch over WhatsApp | WhatsApp text | English | `google/gemma-4-31B-it` generate | ✅ **held_for_human_approval** — overdue payment → hold |
| **D** | *"UPI note OCR: ₹2,500 paid..."* → payment slip | UPI note photo | Telugu + English | `urchade/gliner_multi-v2.1` extract | ✅ **payment_resolved** — amount matched, balance cleared |
| **E** | Same UPI scenario, SIE forced-failing | UPI note photo | Telugu + English | forced fallback (`SIE_TIMEOUT`) | ✅ deterministic fallback engaged |

### The story in one line per case

- **Case A** — A messy PO reference becomes a confident match (embedding similarity → confidence).
- **Case B** — An ambiguous voice note becomes a calm set of clarifying questions (never blind guessing).
- **Case C** — An over-eager dispatch is safely held for human approval (overdue rule).
- **Case D** — A blurry UPI payment slip becomes a verified payment resolution (extraction + amount match).
- **Case E** — When SIE fails, VyaparSetu falls back deterministically — structured JSON, guard result, and human escalation preserved.

## Live SIE + Deterministic Fallback Guarantee

- Live SIE Serverless calls via `SIE_BACKEND=sie` + `SIE_API_KEY` (never printed or committed).
- Live models wired: `BAAI/bge-m3` (encode), `google/gemma-4-31B-it:h100-96k-hires-out8k-no-spec` (generate via `/v1/chat/completions`), `urchade/gliner_multi-v2.1` (extract).
- On any SIE failure or timeout, VyaparSetu keeps the deterministic fallback path, preserves structured JSON, outbound guard result, and escalates to human.
- Demo Case E forces that deterministic fallback with reason `SIE_TIMEOUT`.

## Setup & Run

```bash
git clone <your-vyaparsetu-repo>
cd vyaparsetu
cp .env.example .env
# add your real SIE_API_KEY to .env
python3 run_demo.py
```

## Output

`python3 run_demo.py` writes `demo_output.json` — structured JSON proof for every decision. Add `--pretty` for a clean terminal summary:

```bash
python3 run_demo.py --pretty
```
