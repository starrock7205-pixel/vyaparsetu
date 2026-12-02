"""Small SIE Serverless client wrapper for the VyaparSetu demo.

The real SIE wire format is documented by Superlinked:
- POST /v1/encode/{model}
- POST /v1/score/{model}
- POST /v1/extract/{model}
- POST /v1/generate/{model}
- POST /v1/chat/completions

The demo uses a deterministic fallback when SIE is not configured, fails, or times out.
"""

import json
import os
import re
import time
import urllib.parse
import urllib.request

from env_loader import get_sie_api_key

RETRYABLE_STATUS = {429, 500, 502, 503, 504}


class SIEClient:
    def __init__(self, backend: str = "mock", api_key: str | None = None, timeout_s: float = 45.0):
        self.backend = backend or os.getenv("SIE_BACKEND", "mock")
        self.api_key = api_key or get_sie_api_key()
        self.timeout_s = timeout_s
        self.base_url = os.getenv("SIE_BASE_URL", "https://api.superlinked.com").rstrip("/")

    def status(self) -> dict:
        return {
            "backend": self.backend,
            "live_configured": self.backend == "sie" and bool(self.api_key),
            "api_key_present": bool(self.api_key),
        }

    def _fallback(self, operation: str, fallback_data: dict, *, force_failure: bool = False, error: dict | None = None) -> dict:
        return {
            "ok": True,
            "live": False,
            "backend": self.backend,
            "fallback": True,
            "fallback_reason": "SIE_TIMEOUT" if force_failure else f"SIE_{operation}_FALLBACK",
            "error": error,
            "data": fallback_data,
        }

    def _post(self, path: str, payload: dict, *, retries: int = 2) -> dict:
        url = f"{self.base_url}{path}"
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        last_error = None
        for attempt in range(retries + 1):
            request = urllib.request.Request(
                url,
                data=body,
                method="POST",
                headers={
                    "Content-Type": "application/json",
                    "Accept": "application/json",
                    "Authorization": f"Bearer {self.api_key}",
                    "User-Agent": "VyaparSetu-SIE-Prototype",
                },
            )
            try:
                with urllib.request.urlopen(request, timeout=self.timeout_s) as response:
                    raw = response.read().decode("utf-8")
                    return json.loads(raw)
            except urllib.error.HTTPError as exc:
                try:
                    exc.read()
                except Exception:
                    pass
                last_error = exc
                if exc.code in RETRYABLE_STATUS and attempt < retries:
                    time.sleep(2 ** attempt)
                    continue
                raise
            except Exception as exc:
                last_error = exc
                if attempt < retries:
                    time.sleep(2 ** attempt)
                    continue
                raise
        raise last_error

    def _respond(self, operation: str, fallback_data: dict, *, force_failure: bool, path: str, payload: dict) -> dict:
        if force_failure:
            return self._fallback(
                operation,
                fallback_data,
                force_failure=True,
                error={"code": "SIE_TIMEOUT", "message": "Forced deterministic fallback for VyaparSetu demo"},
            )
        if self.backend != "sie" or not self.api_key:
            return self._fallback(operation, fallback_data)
        try:
            data = self._post(path, payload)
            return {
                "ok": True,
                "live": True,
                "backend": self.backend,
                "fallback": False,
                "fallback_reason": None,
                "error": None,
                "data": data,
            }
        except Exception as exc:
            error = {"code": getattr(exc, "code", None) or "SIE_TIMEOUT", "message": str(exc)}
        try:
            if hasattr(exc, "read"):
                raw = exc.read().decode("utf-8")
                parsed = json.loads(raw)
                err = parsed.get("error") or parsed.get("detail") or parsed.get("data") or {}
                error = {
                    "code": err.get("code") or parsed.get("code") or getattr(exc, "code", None) or "SIE_TIMEOUT",
                    "message": err.get("message") or parsed.get("message") or str(exc),
                }
        except Exception:
            pass
        return self._fallback(operation, fallback_data, error=error)

    def encode(self, model: str, items: list, *, force_failure: bool = False, **kwargs) -> dict:
        fallback_data = {
            "model": model,
            "items": [
                {
                    "id": item.get("id") if isinstance(item, dict) else str(i),
                    "dense": {"dims": 8, "dtype": "float32", "values": [0.01] * 8},
                }
                for i, item in enumerate(items)
            ],
            "fallback": True,
        }
        payload = {"items": items}
        path = f"/v1/encode/{urllib.parse.quote(model, safe='')}"
        return self._respond("encode", fallback_data, force_failure=force_failure, path=path, payload=payload)

    def score(self, model: str, query: dict, items: list, *, force_failure: bool = False, **kwargs) -> dict:
        def tokens(value: str) -> set:
            return set(re.findall(r"[a-z0-9]+", str(value).lower()))

        query_text = str(query.get("text", "")) if isinstance(query, dict) else str(query)
        query_tokens = tokens(query_text)
        scored = []
        for item in items:
            text = str(item.get("text", "") if isinstance(item, dict) else item)
            item_tokens = tokens(text)
            inter = len(query_tokens & item_tokens)
            union = len(query_tokens | item_tokens)
            score = round(inter / union, 2) if union else 0.0
            scored.append({"item_id": item.get("id") if isinstance(item, dict) else str(item), "score": score, "rank": 0})
        scored.sort(key=lambda entry: entry["score"], reverse=True)
        for index, entry in enumerate(scored):
            entry["rank"] = index
        fallback_data = {"model": model, "scores": scored, "fallback": True}
        payload = {"query": query, "items": items}
        path = f"/v1/score/{urllib.parse.quote(model, safe='')}"
        return self._respond("score", fallback_data, force_failure=force_failure, path=path, payload=payload)

    def extract(
        self,
        model: str,
        items: list,
        *,
        labels: list | None = None,
        output_schema: dict | None = None,
        instruction: str | None = None,
        params: dict | None = None,
        force_failure: bool = False,
        **kwargs,
    ) -> dict:
        extracted = []
        for index, item in enumerate(items):
            text = str(item.get("text", "") if isinstance(item, dict) else item)
            data = {"text": text, "fallback": True}
            upper = text.upper()
            if "UPI" in upper and "₹" in text:
                amount_match = re.search(r"₹\s*([\d,]+)", text)
                amount = float(amount_match.group(1).replace(",", "")) if amount_match else 0.0
                invoice_match = re.search(r"\bINV-[\w-]*\b", text, re.IGNORECASE)
                data["payment"] = {
                    "amount_inr": amount,
                    "invoice_id": invoice_match.group(0).upper() if invoice_match else None,
                    "method": "UPI_GPAY" if "GPAY" in upper else "UPI",
                }
            elif re.search(r"\bPO[- ]?\d{4}\b", text, re.IGNORECASE):
                ref_match = re.search(r"\b(PO[- ]?\d{4})\b", text, re.IGNORECASE)
                data["order_reference"] = ref_match.group(1).upper()
            extracted.append({"id": item.get("id") if isinstance(item, dict) else str(index), "data": data})
        fallback_data = {"model": model, "items": extracted, "fallback": True}
        params_payload = params if params is not None else ({"labels": labels} if labels else None)
        payload = {"items": items}
        if params_payload:
            payload["params"] = params_payload
        path = f"/v1/extract/{urllib.parse.quote(model, safe='')}"
        result = self._respond("extract", fallback_data, force_failure=force_failure, path=path, payload=payload)
        if not result.get("fallback") and result.get("ok"):
            data = result.get("data") or {}
            live_items = data.get("items") or []
            normalized_items = []
            for index, entry in enumerate(live_items):
                entry_data = entry.get("data") if isinstance(entry, dict) else None
                if not (entry_data or {}).get("payment") and not (entry_data or {}).get("order_reference"):
                    entry_data = self._entities_to_data(entry if isinstance(entry, dict) else {}, index)
                normalized_items.append({
                    "id": entry.get("id") if isinstance(entry, dict) else str(index),
                    "data": entry_data,
                })
            result["data"] = {**data, "items": normalized_items}
        return result

    @staticmethod
    def _entities_to_data(entry: dict, index: int) -> dict:
        entities = entry.get("entities") or []
        joined = " ".join(str(entity.get("text") or "") for entity in entities)
        amount_match = re.search(r"₹\s*([\d,]+)", joined)
        invoice_match = re.search(r"\bINV-[\w-]*\b", joined, re.IGNORECASE)
        payment = {
            "amount_inr": float(amount_match.group(1).replace(",", "")) if amount_match else 0.0,
            "invoice_id": invoice_match.group(0).upper() if invoice_match else None,
            "method": "UPI_GPAY" if "GPAY" in joined.upper() else "UPI",
        }
        return {
            "text": joined,
            "payment": payment,
            "order_reference": None,
        }

    def generate(
        self,
        model: str,
        prompt: str,
        *,
        max_new_tokens: int = 256,
        force_failure: bool = False,
        **kwargs,
    ) -> dict:
        fallback_data = {"model": model, "text": f"[SIE fallback generate] {prompt}", "fallback": True}
        if model.startswith("google/") or model.startswith("deepseek"):
            path = "/v1/chat/completions"
            payload = {
                "model": model,
                "messages": [{"role": "user", "content": prompt}],
                "max_tokens": max_new_tokens,
                "stream": False,
            }
        else:
            path = f"/v1/generate/{urllib.parse.quote(model, safe='')}"
            payload = {"prompt": prompt, "max_new_tokens": max_new_tokens}
        return self._respond("generate", fallback_data, force_failure=force_failure, path=path, payload=payload)
