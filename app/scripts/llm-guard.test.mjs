// Hard guard: the LLM is only ever called for the seeded demo account unless LLM_PAID_TIER=1.
import { test } from 'node:test'; import assert from 'node:assert/strict';
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
delete process.env.LLM_PAID_TIER;
const C = await import('../lib/core.mjs'); const L = await import('../lib/llm.mjs'); const K = await import('../lib/copilot.mjs');
const file = () => path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'guard-')), 'db.sqlite');
const withEnv = async (vars, fn) => { const old = {}; for (const k in vars) { old[k] = process.env[k]; if (vars[k] === undefined) delete process.env[k]; else process.env[k] = vars[k]; } try { return await fn(); } finally { for (const k in old) { if (old[k] === undefined) delete process.env[k]; else process.env[k] = old[k]; } } };
const spy = () => { const s = { calls: 0 }; s.provider = { name: 'spy', chat: async () => { s.calls++; return { message: { content: 'LLM answer' }, usage: {} }; } }; return s; };
function setup() {
  const db = C.openDb(file());
  const demo = C.createUser(db, 'demo@chaseless.example', 'long-demo-password-1');
  const real = C.createUser(db, 'real@client.example', 'long-real-password-1');
  for (const u of [demo, real]) L.setCopilotLlmOptIn(db, u, true);
  return { db, demo, real };
}
const ENV = { DEMO_EMAIL: 'Demo@Chaseless.example', COPILOT_LLM_ENABLED: '1', LLM_PROVIDER: 'gemini', GEMINI_API_KEY: 'test-key', LLM_PAID_TIER: undefined };

test('guard: real opted-in account never reaches the LLM (gate and injected provider); uses rules', () => withEnv(ENV, async () => {
  const { db, real } = setup(); const s = spy();
  assert.equal(L.llmAccountAllowed(db, real), false); assert.equal(L.copilotLlmAllowed(db, real), false); assert.equal(L.copilotProvider(db, real), null);
  const r = await K.askCopilot(db, real, 'who owes me money?', { provider: s.provider });
  assert.equal(s.calls, 0); assert.equal(r.engine, 'rules');
}));
test('guard: seeded demo account (DEMO_EMAIL, case-insensitive) may use the LLM', () => withEnv(ENV, async () => {
  const { db, demo } = setup(); const s = spy();
  assert.equal(L.llmAccountAllowed(db, demo), true); assert.equal(L.copilotLlmAllowed(db, demo), true);
  await K.askCopilot(db, demo, 'who owes me money?', { provider: s.provider });
  assert.equal(s.calls, 1);
}));
test('guard: no DEMO_EMAIL set -> nobody gets the LLM', () => withEnv({ ...ENV, DEMO_EMAIL: undefined }, async () => {
  const { db, demo, real } = setup(); const s = spy();
  assert.equal(L.llmAccountAllowed(db, demo), false); assert.equal(L.llmAccountAllowed(db, real), false);
  await K.askCopilot(db, demo, 'who owes me money?', { provider: s.provider }); assert.equal(s.calls, 0);
}));
test('guard: LLM_PAID_TIER=1 lets opted-in real accounts use the LLM; other values do not', async () => {
  await withEnv({ ...ENV, LLM_PAID_TIER: 'true' }, () => { const { db, real } = setup(); assert.equal(L.llmAccountAllowed(db, real), false); });
  await withEnv({ ...ENV, LLM_PAID_TIER: '1' }, async () => {
    const { db, real } = setup(); const s = spy();
    assert.equal(L.copilotLlmAllowed(db, real), true);
    await K.askCopilot(db, real, 'who owes me money?', { provider: s.provider }); assert.equal(s.calls, 1);
  });
});
test('guard: paid tier still respects the opt-in and the server switch', () => withEnv({ ...ENV, LLM_PAID_TIER: '1' }, () => {
  const { db, real } = setup(); L.setCopilotLlmOptIn(db, real, false); assert.equal(L.copilotLlmAllowed(db, real), false);
  L.setCopilotLlmOptIn(db, real, true); process.env.COPILOT_LLM_ENABLED = '0'; assert.equal(L.copilotLlmAllowed(db, real), false);
}));
test('COPILOT_LLM_ENABLED=0: even the demo account gets rules, no provider call, no resting line', () => withEnv({ ...ENV, COPILOT_LLM_ENABLED: '0' }, async () => {
  const { db, demo } = setup(); let fetched = 0; const realFetch = globalThis.fetch; globalThis.fetch = async () => { fetched++; throw new Error('no network'); };
  try {
    assert.equal(L.copilotProvider(db, demo), null);
    const r = await K.askCopilot(db, demo, 'who owes me money?');
    assert.equal(r.engine, 'rules'); assert.ok(!r.resting); assert.ok(!/resting/i.test(r.reply)); assert.equal(fetched, 0);
  } finally { globalThis.fetch = realFetch; }
}));
