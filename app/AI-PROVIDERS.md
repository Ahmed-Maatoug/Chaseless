# AI / LLM providers in Chaseless (audit 2026-10-15, ~21:45 Tunis)

**Approved provider: Google Gemini only. With the default env no AI provider is called at all; once enabled (`LLM_PROVIDER=gemini` + key + `COPILOT_LLM_ENABLED=1` + client opt-in + **demo account only unless `LLM_PAID_TIER=1`**, see "Hard guard" below), Gemini is the only provider that is ever called.** No OpenAI path exists any more. Groq is behind its own flag, which is off. WebLLM runs on the device.
There is only **one** place in the code that makes an outbound AI call: `lib/llm.mjs:31` (`fetchImpl(`${cfg.base}/chat/completions`)`). Hosts are fixed: there is no base-URL override.
Audit method: grep across `lib/ app/ components/ scripts/ next.config.mjs` for `fetch(`, `import(`, SDK names, `api.openai`, `groq`, `generativelanguage`, `esm.run`, `unpkg`, `jsdelivr`, `cdnjs` and `skypack`. Every other `fetch(` is same-origin (`/api/...`) or the e2e test against localhost. No AI SDK is installed.

| Provider | Where (file:line) | What enables it | Default | Data sent | Per-client opt-in |
|---|---|---|---|---|---|
| **Gemini** (`generativelanguage.googleapis.com`, model `gemini-2.5-flash`) | preset `lib/llm.mjs:9`; call `lib/llm.mjs:31`; used only by the copilot via `copilotProvider` (`lib/llm.mjs:49`) from `askCopilot` (`lib/copilot.mjs:193`) → `askLlm` (`lib/copilot.mjs:211`) | `LLM_PROVIDER=gemini` + `GEMINI_API_KEY` (env only, never logged) + `COPILOT_LLM_ENABLED=1` + feature flag `copilot` | **OFF** (`LLM_PROVIDER` defaults to `none`) | The user's question (≤500 chars), the system prompt, and the read-only tool results for **that client only**: invoice numbers, debtor names, amounts, currencies, due dates, status, notes, scores and reasons. Internal IDs are stripped (`forModel`, `lib/copilot.mjs:234`). Tool data is wrapped in `<data>` and labelled as never instructions. Debtor email addresses are not included in any tool output (names only). | **Required:** `users.copilot_llm_opt_in=1` (toggle on /copilot, `POST /api/copilot/settings`). Without it, or without `COPILOT_LLM_ENABLED=1`, answers use the rules only and **zero** requests leave the server (tested). |
| **Groq** (`api.groq.com`) | preset `lib/llm.mjs:10`, gate `lib/llm.mjs:19` | `FLAG_GROQ=1` + `LLM_PROVIDER=groq` + `GROQ_API_KEY` + the same copilot switches | **OFF** (not approved; tested off without `FLAG_GROQ`) | Same as Gemini | Same as Gemini |
| **OpenAI** | removed (the presets and the former draft-rewrite call in `lib/core.mjs`) | n/a: `LLM_PROVIDER=openai` throws "Unknown LLM_PROVIDER" | n/a | none | n/a |
| **Draft writing** | `lib/core.mjs:318` (`draftFor`) | n/a | template only | none (no network) | n/a |
| **WebLLM privacy mode** (on device) | `components/copilot/use-webllm.ts:28` lazy `import('@mlc-ai/web-llm')` (npm, pinned **0.2.86**, bundled as a same-origin chunk); config `use-webllm.ts:11`; server side `localToolRun` `lib/copilot.mjs:175` via `app/api/copilot/route.ts:18` | flag `webllm` | **OFF** | Nothing to any AI host. The server returns tool data to the user's own browser, and the model runs locally (WebGPU). Weights and wasm are configured to load from **our origin** `/webllm/...`. **They are not shipped yet**, so privacy mode cannot work until they're placed in `public/webllm/`. | n/a (the user turns on privacy mode) |
| **Voice** (on device) | `components/copilot/use-voice.ts:12` | flag `voice` | **OFF** on code default | Nothing: `SpeechRecognition` is used only with `processLocally=true`, and the mic is hidden otherwise. TTS uses the browser's `speechSynthesis`. | n/a |


## Current production state (2026-10-16, 19:xx Tunis)

**`COPILOT_LLM_ENABLED=0` in Vercel production: no AI provider is called for anyone, including the demo account.** Reason: Gemini API Additional Terms: "You may use only Paid Services when making API Clients available to users in the European Economic Area, Switzerland, or the United Kingdom." Our key is unpaid. The banner reads "Sample data, AI off"; /copilot and /settings show the AI switch disabled ("needs a paid plan"); `POST /api/copilot/settings` refuses `llmOptIn: true` with 403 while AI is unavailable for the account.

## Hard guard: demo account only (added 2026-10-16)

**The LLM is only ever called for the seeded demo account** (the user whose email equals `DEMO_EMAIL`; fake seed data only), unless `LLM_PAID_TIER=1` is set. **`LLM_PAID_TIER` is not set today.** Real accounts always get the rules engine, even if they opted in and every other switch is on.

- Code: `llmAccountAllowed()` in `lib/llm.mjs`, checked inside `copilotLlmAllowed()` and again in `askCopilot()` (`lib/copilot.mjs`), so it also blocks an injected provider.
- No `DEMO_EMAIL` → nobody gets the LLM. Only the exact value `1` enables the paid tier; the opt-in and `COPILOT_LLM_ENABLED=1` are still required on top.
- Why: on unpaid quota, Google uses prompts and responses to improve its products and human reviewers may read them (Gemini API Additional Terms, "Unpaid Services"). Set `LLM_PAID_TIER=1` only once the Gemini key belongs to a Cloud project with active billing (paid terms: prompts are not used to improve products; DPA applies).
- Tests: `scripts/llm-guard.test.mjs` (real opted-in account never calls the provider, demo account does, no DEMO_EMAIL → none, `LLM_PAID_TIER=1` only with opt-in and server switch). Other LLM suites set `LLM_PAID_TIER=1` at the top because they use ordinary test accounts.

## Browser network policy
Production responses send `Content-Security-Policy` (`next.config.mjs:4-8`) with `connect-src 'self'` and no third-party hosts at all. The Gemini call happens server side, so the browser never needs `generativelanguage.googleapis.com`. Scripts, workers and wasm are `'self'` only. No CDN is loaded.

## Tests (scripts/qa5.test.mjs, copilot.test.mjs, batch2.test.mjs)
- Default env plus only Gemini configured: every outbound request goes to `generativelanguage.googleapis.com`. Copilot, scheduler, draft proposal/confirm and privacy mode were all exercised.
- No `fetch` at all without `COPILOT_LLM_ENABLED=1` **and** the client opt-in, or with only `OPENAI_API_KEY` set.
- OpenAI preset absent, and `api.openai.com` appears nowhere in the app code. Groq is null unless `FLAG_GROQ=1`.
- WebLLM: pinned in `package.json`, matching the installed version and the code constant. No esm.run, unpkg, jsdelivr, cdnjs or skypack in the code. The import is lazy and same-origin.
- CSP `connect-src` is exactly `'self'`.
