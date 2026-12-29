# AI Design — Prompting, Redaction, Validation & Caching

This document describes the implemented AI remediation pipeline in `backend/src/services/ai.js`, `backend/src/services/redact.js`, `backend/src/routes/findings.js`, and `frontend/src/components/FindingDrawer.jsx`.

## 1. Provider Integration & Configuration
AI calls are configured purely via environment variables in `backend/.env`:
- `AI_PROVIDER`: `gemini` (default) or `openrouter`
- `AI_API_KEY`: API key (if missing, throws `AiUnavailableError` immediately)
- `AI_MODEL`: Model identifier (if missing, throws `AiUnavailableError` immediately)

HTTP requests use Node.js built-in `fetch` with a 20-second `AbortController` timeout:
- **Gemini (`gemini`):** `POST https://generativelanguage.googleapis.com/v1beta/models/<model>:generateContent` with header `x-goog-api-key: <AI_API_KEY>` and `generationConfig: { responseMimeType: 'application/json' }`. Thought parts (`p.thought`) are filtered out before reading `p.text`.
- **OpenRouter (`openrouter`):** `POST https://openrouter.ai/api/v1/chat/completions` with `Authorization: Bearer <AI_API_KEY>` and `response_format: { type: 'json_object' }`.

## 2. Secret Redaction Before Every LLM Request
Before building any prompt, `buildContext(finding)` passes both `finding.description` and `finding.code_snippet` through `redactSecrets()` (`backend/src/services/redact.js`), which applies 11 regex patterns in order:
1. PEM private key blocks (`-----BEGIN ... PRIVATE KEY-----...-----END ... PRIVATE KEY-----`) -> `[REDACTED]`
2. JWT tokens (`eyJ...eyJ...`) -> `[REDACTED]`
3. `Bearer <token>` headers -> `Bearer [REDACTED]`
4. URL credentials (`scheme://user:pass@`) -> `$1[REDACTED]:[REDACTED]@`
5. Google API keys (`AIza...`) -> `[REDACTED]`
6. Google/Gemini-style `AQ.` tokens -> `[REDACTED]`
7. `sk-...` keys -> `[REDACTED]`
8. GitHub tokens (`gh[pous]_...`) -> `[REDACTED]`
9. Slack tokens (`xox[baprs]-...`) -> `[REDACTED]`
10. AWS access keys (`AKIA...`) -> `[REDACTED]`
11. Key/value assignments for `api_key`, `apikey`, `secret`, `password`, `passwd`, `pwd`, `token`, `access_token`, `auth_token`, `private_key` -> `$1[REDACTED]$3`

## 3. Prompts & Zod Schema Validation
- **Explanation (`POST /api/findings/:id/ai/explain`):**
  - Prompt asks for ONLY valid JSON with non-empty string keys: `explanation`, `why_dangerous`, `exploit_scenario`, `impact`.
  - Validated with `explainSchema` (`z.object({ explanation: z.string().min(1), why_dangerous: z.string().min(1), exploit_scenario: z.string().min(1), impact: z.string().min(1) })`).
- **Fix Suggestion (`POST /api/findings/:id/ai/fix`):**
  - Prompt asks for a minimal, secure code fix without modifying unrelated logic, returning ONLY valid JSON with non-empty string keys: `fixed_code`, `fix_rationale`.
  - Validated with `fixSchema` (`z.object({ fixed_code: z.string().min(1), fix_rationale: z.string().min(1) })`).
  - `original_code` is populated from the redacted `safeSnippet` rather than trusting the model to echo it.
- Raw responses are passed through `stripJsonFences()` before `JSON.parse()` and Zod parsing.

## 4. Retry & `503 AI_UNAVAILABLE` Fallback
- `callWithRetry()` attempts up to 2 calls (1 retry after a 600ms delay) on retryable failures: HTTP `429`, HTTP `5xx`, network/timeout errors, or invalid JSON/schema output.
- Non-retryable errors (missing config, unsupported provider, HTTP `400`/`401`/`403`/`404`) fail immediately without retrying.
- Routes catch `AiUnavailableError` and return HTTP `503` with `{ error: 'AI unavailable, retry', code: 'AI_UNAVAILABLE' }`.
- In the UI (`FindingDrawer.jsx`), Semgrep finding details and snippet remain visible on `AI_UNAVAILABLE`, alongside an inline **Retry** button.

## 5. PostgreSQL Caching & Read-Only Safety
- Results are persisted in `ai_insights` (one row per `finding_id` via `UNIQUE` constraint and `ON CONFLICT (finding_id) DO UPDATE`).
- Subsequent `POST .../ai/explain` or `POST .../ai/fix` requests return the cached DB row with `cached: true` without calling the LLM provider.
- Uploaded source archives are deleted after scanning; AI fixes are strictly read-only suggestions rendered side-by-side in `DiffView.jsx` with the disclaimer: `"AI-generated suggestion — requires human review before applying."`
