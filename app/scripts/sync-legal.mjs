// Copies ../legal/*.md (source of truth, owned by Ops) into content/legal so they ship with the app on Vercel.
import fs from 'node:fs'; import path from 'node:path';
const src = path.resolve(process.cwd(), '..', 'legal'); const dst = path.resolve(process.cwd(), 'content', 'legal');
if (!fs.existsSync(src)) { console.log('sync-legal: no ../legal, keeping content/legal as is'); process.exit(0); }
fs.mkdirSync(dst, { recursive: true });
const files = fs.readdirSync(src).filter((f) => f.endsWith('.md') && f !== 'company-formation.md' && f !== 'LAWYER-REVIEW.md');
for (const f of files) fs.copyFileSync(path.join(src, f), path.join(dst, f));
console.log('sync-legal:', files.join(', '));
