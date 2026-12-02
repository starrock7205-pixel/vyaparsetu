# VyaparSetu — Step 2 Plan (DRAFT — pending your approval)

> **Status:** Step 2 complete (planning + demo scenario design only). **No full application code written yet.**
> **Project:** VyaparSetu — agentic AI for Indian wholesale/distributor credit, disputes & dispatch
> **Track:** Infer-a-Thon Track 1 (Agentic Businesses in India)
> **Deadline:** December 7, 2026

---

## 1. Sample Dataset — "Mock Wholesale MVP"

### 1.1 Items / SKUs (wholesale catalog)

| SKU | Item | Pack detail | Category | Price per pack (₹) |
|-----|------|-------------|----------|--------------------|
| SKU-1001 | Aspirin 75mg Blister | 10 blisters/box | Pharmacy | 950 |
| SKU-1002 | Paracetamol 500mg Strip | 10 strips/box | Pharmacy | 600 |
| SKU-1003 | Cetirizine 10mg Box | 10 tablets/box | Pharmacy | 1,200 |
| SKU-1004 | Ibuprofen 400mg Strip | 10 strips/box | Pharmacy | 1,800 |
| SKU-1005 | ORS Powder Sachet | 1 sachet/box | Pharmacy | 40 |

### 1.2 Buyers (4 mock wholesale buyers)

| Buyer ID | Buyer | City | Credit Limit (₹) | Outstanding (₹) | Overdue (₹) | Overdue Age | Payment History | Status |
|----------|-------|------|-------------------|-----------------|-------------|-------------|------------------|--------|
| B-01 | MediCare Distributors Pvt Ltd | Mumbai | 2,00,000 | 1,10,000 | 60,000 | 67 & 44 days | Pays in 7–10 days; good payer | good |
| B-02 | HealthKart Wholesale | Delhi | 1,00,000 | 95,000 | 80,000 | 91 days | Delayed payer | watch |
| B-03 | Apollo MedSupply | Chennai | 3,00,000 | 45,000 | 0 | — | Good history | good |
| B-04 | Wellness Retail Chain | Pune | 5,00,000 | 2,10,000 | 1,60,000 | 74 & 38 days | Mixed | risk |

### 1.3 Simple Business Rules (the guardrails)

- **R1:** Block order commit if `buyer.outstanding + proposed_order_value > buyer.credit_limit`.
- **R2:** Block/flag order if buyer has any overdue invoice > 30 days (payment-risk hold).
- **R3:** Block dispatch if stock < ordered qty.
- **R4:** Block dispatch if buyer status = `suspended`.
- **R5:** Any blocked/violated rule → order status = `held_for_human_approval`; agent explains why and waits for human approval.

---

## 2. Five Demo Scenarios

### Case A — Messy reference matched with confidence score ✅

- **Format:** WhatsApp chat text (English + Hindi mix)
- **Input:** `"Hey bhai, PO 4471 wali baat hai. Humne aapke stock se 2 box Cetirizine lena tha, bas itna hi. Bhej de."`
- **Agent behavior:** Normalize `"PO 4471"` → `PO-2026-4471` → fuzzy-match orders → **confidence 0.87** (medium-high) → matched order `O-2026-1182` (Buyer B-01, SKU-1003, qty 2, value ₹2,400, pending dispatch).
- **Output (structured JSON):**
```json
{
  "case": "A",
  "status": "matched",
  "raw_reference": "PO 4471",
  "normalized_reference": "PO-2026-4471",
  "confidence": 0.87,
  "matched_order": "O-2026-1182",
  "buyer": { "id": "B-01", "name": "MediCare Distributors Pvt Ltd" },
  "item": { "sku": "SKU-1003", "name": "Cetirizine 10mg Box" },
  "qty": 2,
  "order_value_inr": 2400,
  "requires_human_approval": false
}
```

### Case B — Unclear / ambiguous input → agent asks instead of guessing ✅

- **Format:** Voice note (speech → transcript), Hinglish (Hindi + English)
- **Input transcript:** `"Bhai, humhe lagta hai kuch dawai chahiye tha... 5 kaafi thi ya 3? Kuch nahi yaad nahi aa raha, thoda sa kuch chahiye tha na? Aapke paas kitna stock hai woh?"`
- **Agent behavior:** Cannot resolve SKU / qty / urgency → **asks clarifying questions** (which SKU, how many, urgency) → **no commit made**.
- **Output (structured JSON):**
```json
{
  "case": "B",
  "status": "needs_clarification",
  "reason": "ambiguous_sku_and_qty",
  "questions": [
    "Kaunsa medicine chahiye? Options: SKU-1002 Paracetamol / SKU-1003 Cetirizine / SKU-1005 ORS",
    "Kitne packs chahiye?",
    "Urgency: today / this week / next week?"
  ],
  "commit_blocked": true
}
```

### Case C — Rule-held case → explain why, hold commit, wait for human approval ✅

- **Format:** WhatsApp text (English)
- **Input:** Buyer B-02: `"Bhej do bhaiji, dispatch karo abhi. Stock hai na."`
- **Checks:** Proposed order = 2 × SKU-1004 (Ibuprofen) @ ₹1,800 = **₹3,600**.
  - R1: B-02 outstanding ₹95,000 + ₹3,600 = ₹98,600 ≤ limit ₹1,00,000 → **pass**.
  - R2: Overdue ₹80,000 (91 days) → **VIOLATION** → hold.
- **Agent behavior:** Explains violation → sets order status = `held_for_human_approval` → sends hold message → **waits for human approval**.
- **Output (structured JSON):**
```json
{
  "case": "C",
  "status": "held_for_human_approval",
  "hold_id": "HOLD-2026-009",
  "violated_rules": ["R2"],
  "reason": "overdue_balance_exceeds_threshold",
  "buyer_outstanding_inr": 95000,
  "overdue_inr": 80000,
  "overdue_days": 91,
  "proposed_order_value_inr": 3600,
  "action": "dispatch_held",
  "wait_for": "human_approval"
}
```

### Case D — Photo/UPI note → payment resolution → guarded reply (Telugu) → JSON ✅

- **Format:** Photo of handwritten/UPI-style note (multilingual: Telugu script + English), resolution via payment
- **Input:** Photo of note: amount **₹2,500** paid against **Invoice INV-2026-0448** via UPI/GPay (belongs to Buyer B-03).
- **Agent behavior:** OCR/vision → extract payment → **guard**: amount must match invoice outstanding → pass → update buyer outstanding → draft guarded reply **in sender's language (Telugu)**:
  - `"ధన్యవాదాలు! UPI ద్వారా రాసిన ₹2,500 చెల్లింపు, Invoice INV-2026-0448 మొత్తమైంది. Balance cleared. 🙏"`
  - Guarded: reply sent only after guard passes; on mismatch → hold for human.
- **Output (structured JSON):**
```json
{
  "case": "D",
  "status": "payment_resolved",
  "invoice_id": "INV-2026-0448",
  "buyer": { "id": "B-03", "name": "Apollo MedSupply" },
  "amount_inr": 2500,
  "payment_method": "UPI_GPAY",
  "new_outstanding_inr": 42500,
  "reply_drafted": true,
  "guarded_passed": true
}
```

### Case E — SIE / external call failure → deterministic fallback ✅

- **Scenario:** While processing Case D, the SIE encode/multimodal call **times out**.
- **Fallback:** deterministic local fallback:
  - Simple text rules/regex parsing for low-complexity inputs; for vision/OCR-dependent steps, fall back to deterministic escalation using last known state.
  - Never crash; always return structured JSON.
- **Agent behavior:** Use deterministic fallback → still draft guarded reply (fallback template, Telugu) → output structured JSON with `fallback: true` → escalate to human.
- **Output (structured JSON):**
```json
{
  "case": "E",
  "fallback": true,
  "fallback_reason": "SIE_encode_timeout",
  "status": "held_for_human_approval",
  "action": "no_commit",
  "structured_error": { "code": "SIE_TIMEOUT", "retryable": true },
  "escalation": { "to": "human", "reason": "fallback_active" }
}
```

---

## 3. Step 3 Reminders

- **Check the Superlinked Cookbook** and the **SIE Serverless model list** for SIE capabilities **beyond a single encode call** — e.g., transcription, multimodal encoding, embeddings, reranking, structured output, tool/function calling, classifiers, multi-agent patterns.
- We should decide in Step 3 which of those capabilities to wire in.

### Gaps in existing software/tools vs VyaparSetu

- Generic LLM wrappers (ChatGPT/Zapier/Make + Sheets) lack: deterministic guardrails, hold-for-human-approval workflow, multilingual nuance, WhatsApp-native flows, audit trails, structured JSON outputs.
- ERP/ledger tools (Tally, SAP, Excel) lack: agentic loop, multimodal input handling, ask-when-unsure behavior, outbound reply checking.

---

## 4. Approval Gate

- ✅ Step 2 delivered: dataset + 5 demo scenarios + fallback design.
- ⏸ **Stopping here.** Awaiting your review/approval before Step 3.
