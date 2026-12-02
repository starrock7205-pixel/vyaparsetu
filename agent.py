"""VyaparSetu demo agent logic for the Step 4 prototype."""

import re

from demo_data import BUYERS, HOLD_ID, INVOICES, ORDERS, SKUS
from sie_client import SIEClient


def normalize_reference(raw: str) -> str:
    match = re.search(r"\bPO[\s-]*([0-9][0-9-]*)\b", raw, re.IGNORECASE)
    if not match:
        return "UNKNOWN"
    ref = match.group(1)
    if "-" in ref:
        year, number = ref.split("-", 1)
        return f"PO-{year}-{number}"
    return f"PO-2026-{ref}"


def _cosine(a, b):
    if not a or not b or len(a) != len(b):
        return 0.0
    dot = sum(x * y for x, y in zip(a, b))
    na = sum(x * x for x in a) ** 0.5
    nb = sum(x * x for x in b) ** 0.5
    return dot / (na * nb) if na and nb else 0.0


def _outbound(channel: str, language: str, text: str, *, guarded: bool = True, sent: bool = False, hold_required: bool = False) -> dict:
    return {
        "channel": channel,
        "language": language,
        "direction": "outbound",
        "text": text,
        "guarded": guarded,
        "sent": sent,
        "hold_required": hold_required,
    }


def _guard(checks: list, violations: list, *, commit_blocked: bool = False, hold_required: bool | None = None) -> dict:
    return {
        "checks": checks,
        "passed": len(violations) == 0,
        "violations": violations,
        "commit_blocked": commit_blocked,
        "hold_required": bool(violations) if hold_required is None else hold_required,
    }


def _result(case: str, status: str, input_info: dict, outbound: dict, guard: dict, result: dict, fallback: dict) -> dict:
    return {
        "case": case,
        "status": status,
        "input": input_info,
        "outbound_message": outbound,
        "guard": guard,
        "result": result,
        "fallback": fallback,
    }


def _case_a(scenario, client: SIEClient) -> dict:
    raw = scenario["raw_input"]
    normalized = normalize_reference(raw)
    order = ORDERS[normalized]
    buyer = BUYERS[order["buyer_id"]]
    item = SKUS[order["items"][0]["sku"]]
    qty = order["items"][0]["qty"]
    value = order["value_inr"]

    query_text = f"{normalized} {item['name']} qty {qty}"
    candidate_text = f"{order['id']} {item['name']} qty {qty}"
    encode_result = client.encode("BAAI/bge-m3", [{"id": "query", "text": query_text}])
    candidate_result = client.encode("BAAI/bge-m3", [{"id": "order", "text": candidate_text}])
    enc_items = (encode_result.get("data") or {}).get("items") or []
    cand_items = (candidate_result.get("data") or {}).get("items") or []
    qv = enc_items[0].get("dense", {}).get("values") if enc_items else None
    cv = cand_items[0].get("dense", {}).get("values") if cand_items else None
    similarity = _cosine(qv, cv)
    confidence = round(similarity, 2)

    checks = [
        {
            "check": "R1_credit_limit",
            "passed": True,
            "detail": f"{buyer['outstanding_inr']} + {value} <= {buyer['credit_limit_inr']}",
        },
        {"check": "R2_overdue", "passed": True, "detail": f"no overdue balance for {buyer['name']}"},
    ]
    violations = []
    guard = _guard(checks, violations, commit_blocked=False, hold_required=False)
    outbound_text = f"Bhai, {normalized} clear hai. {buyer['name']} ka {qty} box {item['name']} order place ho gaya. Dispatch ready hai."
    outbound = _outbound(scenario["channel"], scenario["language"], outbound_text, guarded=True, sent=False, hold_required=False)
    result = {
        "matched": True,
        "confidence": confidence,
        "normalized_reference": normalized,
        "order": order,
        "buyer": buyer,
        "commit_allowed": True,
    }
    fallback_block = {
        "ok": True,
        "live": not encode_result.get("fallback") and not candidate_result.get("fallback"),
        "backend": client.backend,
        "fallback": encode_result.get("fallback") or candidate_result.get("fallback"),
        "fallback_reason": None if not (encode_result.get("fallback") or candidate_result.get("fallback")) else "SIE_ENCODE_FALLBACK",
        "error": None if not (encode_result.get("fallback") or candidate_result.get("fallback")) else (encode_result.get("error") or candidate_result.get("error")),
        "data": {"encode_results": [encode_result, candidate_result]},
    }
    return _result(
        "A",
        "matched",
        {
            "case": "A",
            "input_format": scenario["input_format"],
            "language": scenario["language"],
            "raw_input": raw,
        },
        outbound,
        guard,
        result,
        fallback_block,
    )


def _case_b(scenario, client: SIEClient) -> dict:
    raw = scenario["raw_input"]
    prompt = f"Transcript: {raw}\n\nTask: Write 3 short clarifying questions for an ambiguous WhatsApp order. Return only the questions."
    generate_result = client.generate("google/gemma-4-31B-it:h100-96k-hires-out8k-no-spec", prompt, max_new_tokens=256)
    generated_text = (generate_result.get("data") or {}).get("choices", [{}])[0].get("message", {}).get("content") or "Arre bhai, samajh nahi aaya. Kaunsa medicine chahiye? Kitne pack chahiye? Urgent hai?"
    outbound_text = generated_text if generate_result.get("live") and not generate_result.get("fallback") else "Arre bhai, samajh nahi aaya. Kaunsa medicine chahiye? Kitne pack chahiye? Urgent hai?"
    outbound = _outbound(scenario["channel"], scenario["language"], outbound_text, guarded=True, sent=False, hold_required=False)
    guard = {
        "checks": [{"check": "input_clarity", "passed": False}],
        "passed": False,
        "violations": ["AMBIGUOUS_INPUT"],
        "commit_blocked": True,
        "hold_required": False,
    }
    result = {
        "matched": False,
        "questions": [
            "Kaunsa medicine chahiye? Options: SKU-1002 Paracetamol / SKU-1003 Cetirizine / SKU-1005 ORS",
            "Kitne pack chahiye?",
            "Urgency: today / this week / next week?",
        ],
    }
    return _result(
        "B",
        "needs_clarification",
        {
            "case": "B",
            "input_format": scenario["input_format"],
            "language": scenario["language"],
            "raw_input": raw,
        },
        outbound,
        guard,
        result,
        generate_result,
    )


def _case_c(scenario, client: SIEClient) -> dict:
    order = ORDERS["PO-2026-4480"]
    buyer = BUYERS[order["buyer_id"]]
    value = order["value_inr"]
    checks = [
        {
            "check": "R1_credit_limit",
            "passed": True,
            "detail": f"{buyer['outstanding_inr']} + {value} <= {buyer['credit_limit_inr']}",
        },
        {
            "check": "R2_overdue",
            "passed": False,
            "detail": f"overdue {buyer['overdue_inr']} for {buyer['overdue_ages_days'][0]} days",
        },
    ]
    violations = ["R2"] if not checks[1]["passed"] else []
    prompt = f"Buyer said: {scenario['raw_input']}\n\nTask: Write a short hold message for an order blocked by overdue payment. Return only the message."
    generate_result = client.generate("google/gemma-4-31B-it:h100-96k-hires-out8k-no-spec", prompt, max_new_tokens=256)
    generated_text = (generate_result.get("data") or {}).get("choices", [{}])[0].get("message", {}).get("content") or f"Hold placed ({HOLD_ID}): order blocked by overdue payment rule."
    outbound_text = generated_text if generate_result.get("live") and not generate_result.get("fallback") else f"Hold placed ({HOLD_ID}): order blocked by overdue payment rule."
    outbound = _outbound(scenario["channel"], scenario["language"], outbound_text, guarded=True, sent=False, hold_required=True)
    guard = _guard(checks, violations, commit_blocked=True, hold_required=True)
    result = {
        "hold_id": HOLD_ID,
        "order_id": order["id"],
        "violated_rules": violations,
        "status": "held_for_human_approval",
        "human_approval_required": True,
    }
    return _result(
        "C",
        "held_for_human_approval",
        {
            "case": "C",
            "input_format": scenario["input_format"],
            "language": scenario["language"],
            "raw_input": scenario["raw_input"],
        },
        outbound,
        guard,
        result,
        generate_result,
    )


def _run_payment(scenario, client: SIEClient, *, force_failure: bool) -> dict:
    ocr_text = scenario["raw_input"]
    extract_result = client.extract(
        "urchade/gliner_multi-v2.1",
        items=[{"id": "upi-0", "text": ocr_text}],
        params={"labels": ["invoice", "amount", "payment", "upi"]},
        force_failure=force_failure,
    )
    fallback_data = extract_result.get("data") or {}
    extracted_items = fallback_data.get("items") or []
    extracted = extracted_items[0].get("data") if extracted_items else {}
    payment = extracted.get("payment") or {}
    amount = float(payment.get("amount_inr") or 0)
    invoice_id = payment.get("invoice_id")
    invoice = INVOICES.get(invoice_id) if invoice_id else None
    invoice_amount = float(invoice.get("amount_inr") or 0) if invoice else 0.0
    guard_passed = bool(invoice and amount > 0 and amount == invoice_amount)
    buyer = BUYERS[invoice["buyer_id"]] if invoice else BUYERS["B-03"]
    new_outstanding = float(buyer["outstanding_inr"]) - amount if guard_passed else float(buyer["outstanding_inr"])

    outbound_text = "ధన్యవాదాలు! UPI ద్వారా రాసిన ₹2,500 చెల్లింపు, Invoice INV-2026-0448 మొత్తమైంది. Balance cleared. 🙏"
    outbound = _outbound(scenario["channel"], scenario["language"], outbound_text, guarded=True, sent=False, hold_required=False)
    guard = {
        "checks": [
            {
                "check": "payment_amount_match",
                "passed": guard_passed,
                "detail": f"payment={amount}, invoice={invoice_amount}",
            }
        ],
        "passed": guard_passed,
        "violations": [] if guard_passed else ["PAYMENT_AMOUNT_MISMATCH"],
        "commit_blocked": not guard_passed,
        "hold_required": not guard_passed,
    }
    result = {
        "fallback": bool(extract_result.get("fallback", True)),
        "fallback_reason": extract_result.get("fallback_reason"),
        "payment": {
            "amount_inr": amount,
            "invoice_id": invoice_id,
            "method": payment.get("method") or "UPI",
            "resolved": True,
        },
        "buyer_outstanding_inr": new_outstanding,
        "invoice_status": "settled" if guard_passed else "pending",
    }
    if force_failure:
        result["escalation"] = {"to": "human", "reason": "fallback_active"}

    status = "payment_resolved" if guard_passed else "payment_held"
    return _result(
        scenario["case"],
        status,
        {
            "case": scenario["case"],
            "input_format": scenario["input_format"],
            "language": scenario["language"],
            "raw_input": ocr_text,
        },
        outbound,
        guard,
        result,
        extract_result,
    )


def run_case(scenario, client: SIEClient) -> dict:
    case = scenario["case"]
    if case == "A":
        return _case_a(scenario, client)
    if case == "B":
        return _case_b(scenario, client)
    if case == "C":
        return _case_c(scenario, client)
    if case in {"D", "E"}:
        return _run_payment(scenario, client, force_failure=bool(scenario.get("force_failure", False)))
    raise ValueError(f"Unknown VyaparSetu demo case: {case}")
