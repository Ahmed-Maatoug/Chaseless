// Link + button crawler. Usage: node scripts/crawl.mjs <baseUrl> [--buttons] [--json out.json]
// Logs in with DEMO_EMAIL/DEMO_PASSWORD env (or CRAWL_SECRET_FILE: line1 email, line2 password). Never prints them.
import { chromium } from 'playwright-core'; import fs from 'node:fs';
const U = process.argv[2].replace(/\/$/, ''); const doButtons = process.argv.includes('--buttons');
const jsonOut = process.argv.includes('--json') ? process.argv[process.argv.indexOf('--json') + 1] : null;
let email = process.env.DEMO_EMAIL, pw = process.env.DEMO_PASSWORD;
if (process.env.CRAWL_SECRET_FILE) [email, pw] = fs.readFileSync(process.env.CRAWL_SECRET_FILE, 'utf8').trim().split('\n');
const SKIP_BTN = /log ?out|delete|erase|remove account|sign out/i;
const issues = []; const seen = new Map();
const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
async function crawl(label, ctx) {
  const p = await ctx.newPage(); const queue = ['/']; const visited = new Set();
  p.on('response', (r) => { const u = new URL(r.url()); if (u.origin === new URL(U).origin && r.status() >= 400 && !(r.status() === 401 && label === 'out') && r.status() !== 403) issues.push({ who: label, kind: `HTTP ${r.status()}`, url: u.pathname + u.search, from: new URL(p.url()).pathname }); });
  while (queue.length) {
    const path = queue.shift(); if (visited.has(path)) continue; visited.add(path);
    if (/\/logout|\/api\//.test(path)) continue;
    const r = await p.goto(U + path, { waitUntil: 'networkidle' }).catch((e) => null);
    const st = r ? r.status() : 0; seen.set(`${label} ${path}`, st);
    if (st >= 400 || st === 0) { issues.push({ who: label, kind: `page ${st}`, url: path }); continue; }
    const links = await p.$$eval('a[href]', (as) => as.map((a) => a.getAttribute('href')));
    for (const h of links) { if (!h || h.startsWith('mailto:') || h.startsWith('tel:')) continue; let u; try { u = new URL(h, U + path); } catch { continue; }
      if (u.origin !== new URL(U).origin) continue; if (h.startsWith('#')) { const id = h.slice(1); if (id && !(await p.$(`[id="${id}"]`))) issues.push({ who: label, kind: 'dead anchor', url: path + h }); continue; }
      const k = u.pathname + u.search; if (!visited.has(k) && !queue.includes(k)) queue.push(k); }
    // Disabled controls must say why (title, aria-describedby or a nearby note), never a silent dead click.
    for (const d of await p.$$eval('button[disabled]:not([hidden]), button[aria-disabled=true]', (bs) => bs.filter((b) => b.offsetParent && !b.title && !b.getAttribute('aria-describedby') && !b.closest('[data-disabled-explained]')).map((b) => (b.innerText || b.getAttribute('aria-label') || '?').trim().slice(0, 40))))
      issues.push({ who: label, kind: 'unexplained disabled button', url: path, button: d });
    if (doButtons) {
      const n = await p.locator('button:visible:not([disabled]):not([aria-disabled=true])').count();
      for (let i = 0; i < n; i++) {
        await p.goto(U + path, { waitUntil: 'networkidle' }).catch(() => {});
        const btn = p.locator('button:visible:not([disabled]):not([aria-disabled=true])').nth(i);
        const txt = ((await btn.innerText().catch(() => '')) || (await btn.getAttribute('aria-label').catch(() => '')) || '').trim().replace(/\s+/g, ' ').slice(0, 40);
        if (!txt || SKIP_BTN.test(txt)) continue;
        if ((await btn.getAttribute('type')) === 'submit' && await btn.evaluate((e) => { const f = e.closest('form'); return !!f && [...f.querySelectorAll('[required]')].some((x) => !x.value); })) continue; // needs input
        const before = await p.evaluate(() => document.body.innerHTML.length + '|' + location.href + '|' + (document.activeElement?.outerHTML || '').slice(0, 80));
        let reqs = 0; const on = (r) => { if (r.url().startsWith(U)) reqs++; }; p.on('request', on);
        await btn.click({ timeout: 3000 }).catch(() => {}); await p.waitForTimeout(700); p.off('request', on);
        const after = await p.evaluate(() => document.body.innerHTML.length + '|' + location.href + '|' + (document.activeElement?.outerHTML || '').slice(0, 80));
        const dialog = await p.locator('[role=dialog],[role=menu],[role=listbox],[data-sonner-toast]').count();
        if (before === after && !reqs && !dialog) issues.push({ who: label, kind: 'no-op button', url: path, button: txt });
      }
    }
  }
  await p.close(); return visited.size;
}
const out = await b.newContext(); const nOut = await crawl('out', out);
const inn = await b.newContext(); const lp = await inn.newPage(); await lp.goto(U + '/login'); await lp.fill('input[name=email]', email); await lp.fill('input[name=password]', pw); await lp.press('input[name=password]', 'Enter'); await lp.waitForURL(/dashboard|onboarding/, { timeout: 30000 }).catch(() => {});
const loggedIn = !/login/.test(lp.url()); await lp.close();
const nIn = loggedIn ? await crawl('in', inn) : 0; if (!loggedIn) issues.push({ who: 'in', kind: 'login failed', url: '/login' });
await b.close();
const uniq = [...new Map(issues.map((i) => [JSON.stringify(i), i])).values()];
console.log(JSON.stringify({ pagesOut: nOut, pagesIn: nIn, issues: uniq }, null, 1));
if (jsonOut) fs.writeFileSync(jsonOut, JSON.stringify({ pages: Object.fromEntries(seen), issues: uniq }, null, 1));
process.exit(uniq.length ? 1 : 0);
