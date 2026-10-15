import { chromium } from 'playwright-core';
const B = process.env.BASE || 'http://localhost:3312', O = '/workspace/startup/design/v3/ui-';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
async function login(theme) {
  const c = await b.newContext({ viewport: { width: 1440, height: 960 }, reducedMotion: 'reduce' });
  await c.addInitScript(t => localStorage.setItem('theme', t), theme);
  const p = await c.newPage(); await p.goto(B + '/login');
  await p.fill('input[name=email]', 'demo@example.com'); await p.fill('input[name=password]', process.env.DEMO_PASSWORD);
  await Promise.all([p.waitForURL(/dashboard/, { timeout: 15000 }), p.click('button:has-text("Log in")')]);
  await p.waitForTimeout(1200); return { c, p };
}
const shot = async (p, url, f, full = true) => { await p.goto(B + url, { waitUntil: 'networkidle' }); await p.waitForTimeout(800); await p.screenshot({ path: O + f, fullPage: full }); };
let { c, p } = await login('dark');
// Copy DB only: mark two invoices so the wins feed has real entries.
for (const [inv, label] of [['INV-1004', 'Mark paid'], ['INV-1003', 'Mark replied']]) {
  const t = p.getByRole('button', { name: `Actions: ${inv}` }); try { await t.click(); await p.getByRole('menuitem', { name: new RegExp(`^${label}: ${inv}`) }).click({ timeout: 2000 }); await p.waitForTimeout(1200); } catch { await p.keyboard.press('Escape'); }
}
await shot(p, '/dashboard', 'forecast-dark.png');
await p.keyboard.press('Control+j'); await p.waitForTimeout(600);
await p.fill('#copilot-input', 'What should I chase today?'); await p.keyboard.press('Enter'); await p.waitForTimeout(1500);
await p.screenshot({ path: O + 'copilot-chat-orb.png' }); await p.keyboard.press('Escape');
await shot(p, '/clients', 'clients-dark.png');
await shot(p, '/clients/' + encodeURIComponent('Echo Media'), 'client-page-dark.png');
await shot(p, '/wins', 'wins-streak-dark.png');
await shot(p, '/digest', 'digest-dark.png');
await shot(p, '/onboarding', 'onboarding-dark.png');
await c.close();
({ c, p } = await login('light'));
await shot(p, '/dashboard', 'forecast-light.png');
await shot(p, '/clients/' + encodeURIComponent('Echo Media'), 'client-page-light.png');
await shot(p, '/wins', 'wins-streak-light.png');
await shot(p, '/onboarding?step=1', 'onboarding-light.png');
await c.close(); await b.close();
