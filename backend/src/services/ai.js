import { z } from 'zod';
import { redactSecrets } from './redact.js';

const explainSchema = z.object({
  explanation: z.string().min(1),
  why_dangerous: z.string().min(1),
  exploit_scenario: z.string().min(1),
  impact: z.string().min(1),
});

const fixSchema = z.object({
  fixed_code: z.string().min(1),
  fix_rationale: z.string().min(1),
});

export class AiUnavailableError extends Error {
  constructor(message = 'AI unavailable', statusCode = 503) {
    super(message);
    this.name = 'AiUnavailableError';
    this.statusCode = statusCode;
  }
}

function stripJsonFences(text) {
  return text.trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
}

async function callProvider(prompt) {
  const provider = (process.env.AI_PROVIDER || 'gemini').toLowerCase();
  const apiKey = process.env.AI_API_KEY;
  const model = process.env.AI_MODEL;
  if (!apiKey || !model) {
    throw new AiUnavailableError('AI configuration missing');
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 20000);
  try {
    let url;
    let headers;
    let body;
    if (provider === 'gemini') {
      url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
      headers = { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey };
      body = {
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: 'application/json' },
      };
    } else if (provider === 'openrouter') {
      url = 'https://openrouter.ai/api/v1/chat/completions';
      headers = { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` };
      body = {
        model,
        messages: [{ role: 'user', content: prompt }],
        response_format: { type: 'json_object' },
      };
    } else {
      throw new AiUnavailableError('Unsupported AI provider');
    }

    const res = await fetch(url, { method: 'POST', headers, body: JSON.stringify(body), signal: controller.signal });
    if (!res.ok) {
      const err = new AiUnavailableError(`AI HTTP ${res.status}`, 502);
      err.retryable = res.status === 429 || res.status >= 500;
      throw err;
    }

    const data = await res.json();
    const rawText =
      provider === 'gemini'
        ? (data?.candidates?.[0]?.content?.parts || [])
            .filter((p) => !p.thought && typeof p.text === 'string')
            .map((p) => p.text)
            .join('\n')
        : data?.choices?.[0]?.message?.content || '';
    return { rawText, model };
  } catch (err) {
    if (err instanceof AiUnavailableError) throw err;
    const wrapped = new AiUnavailableError('AI request failed', 502);
    wrapped.retryable = true;
    throw wrapped;
  } finally {
    clearTimeout(timer);
  }
}

async function callWithRetry(prompt, schema) {
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const { rawText, model } = await callProvider(prompt);
      const parsed = schema.parse(JSON.parse(stripJsonFences(rawText)));
      return { ...parsed, model_used: model };
    } catch (err) {
      const canRetry = attempt === 0 && (!(err instanceof AiUnavailableError) || err.retryable);
      if (!canRetry) {
        throw err instanceof AiUnavailableError
          ? err
          : new AiUnavailableError('Invalid AI JSON response', 422);
      }
      await new Promise((r) => setTimeout(r, 600));
    }
  }
}

function buildContext(finding) {
  const safeMessage = redactSecrets(finding.description);
  const safeSnippet = redactSecrets(finding.code_snippet);
  return {
    safeSnippet,
    context: `Rule: ${finding.rule_id}\nMessage: ${safeMessage}\nFile: ${finding.file_path}:${finding.line_number}\nSnippet:\n${safeSnippet}`,
  };
}

export async function generateExplanation(finding) {
  const { context } = buildContext(finding);
  const prompt = `You are a senior application security engineer. Return ONLY valid JSON with keys "explanation", "why_dangerous", "exploit_scenario", "impact" (all non-empty strings).\n\n${context}`;
  return callWithRetry(prompt, explainSchema);
}

export async function generateFix(finding) {
  const { safeSnippet, context } = buildContext(finding);
  const prompt = `You are a senior application security engineer. Suggest a minimal, secure code fix for the snippet without modifying unrelated logic. Return ONLY valid JSON with keys "fixed_code" and "fix_rationale" (both non-empty strings).\n\n${context}`;
  const result = await callWithRetry(prompt, fixSchema);
  return { ...result, original_code: safeSnippet };
}
