# VyaparSetu — SIE Serverless Capability Notes (Step 3)

Source checked from Superlinked docs: SIE (Superlinked Inference Engine).

## Key SIE Serverless capabilities relevant to VyaparSetu

| Capability | SIE endpoint / SDK method | What it does for VyaparSetu |
|---|---|---|
| Encode | `POST /v1/encode/{model}` / `client.encode()` | Text/image/audio/document embeddings; supports dense, sparse, multivector; query instructions; output dtypes. |
| Score / rerank | `POST /v1/score/{model}` / `client.score()` | Cross-encoder reranking of query vs candidate orders/documents; returns sorted scores. Useful for messy-reference matching confidence. |
| Extract | `POST /v1/extract/{model}` / `client.extract()` | Entities, relations, classifications, vision objects, structured extraction via labels / JSON schema; OCR/vision support. Useful for WhatsApp voice/text, photo/UPI notes, order refs. |
| Generate | `POST /v1/generate/{model}` / `client.generate()`; chat-shaped via OpenAI-compatible `/v1/chat/completions` / tool calling | Text generation for replies, clarifications, hold explanations; tool calling for agentic flows. |

Other SIE surfaces seen in docs: OpenAI-compatible `/v1/embeddings`, `/v1/audio/transcriptions`, `/v1/chat/completions`, `/v1/completions`, `/v1/responses`, `/v1/rerank`; plus `GET /v1/models`.

## VyaparSetu wiring plan from Step 3

- Use **encode** for semantic matching / embeddings when the full stack is ready.
- Use **score** for reranking candidate order references / documents.
- Use **extract** for structured extraction from messy text, voice transcripts, and photo/UPI notes.
- Use **generate** for guarded outbound replies, clarifications, and hold messages.

## Deterministic fallback / timeout behaviour to preserve

- Prototype default backend: `mock` (works without `SIE_API_KEY`).
- Optional real backend: `SIE_BACKEND=sie`, using `SIE_API_KEY` and optionally `SIE_BASE_URL`.
- Default SIE Serverless base URL: `https://api.superlinked.com`.
- Python SDK: `pip install sie-sdk`; needs Python 3.12+.
- On SIE failure / timeout, VyaparSetu should keep the deterministic fallback path, preserve structured JSON, outbound guard result, and escalate to human.
- Demo Case E forces a deterministic fallback with reason `SIE_TIMEOUT`.

## SIE Serverless operational notes

- Key setup: `SIE_API_KEY="sk-sie-..."`; US region keys only for now; first call can be slow; new keys may return `503 KEY_STATE_UNAVAILABLE`.
- Retries: respect `Retry-After`; retryable codes include `PROVISIONING`, `MODEL_LOADING`, `QUEUE_FULL`, `RESOURCE_EXHAUSTED`, `GATEWAY_TIMEOUT`; terminal failure `MODEL_LOAD_FAILED` should not be retried.
