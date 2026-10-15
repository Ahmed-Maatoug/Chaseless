// Background sender for held reminders. FAKE OUTBOX ONLY. Interval via SENDER_INTERVAL_MIN (default 15). `--once` runs a single pass.
import { openDb, dispatchAllHeld } from '../lib/core.mjs';
const db = openDb();
const pass = () => { try { const r = dispatchAllHeld(db); console.log(new Date().toISOString(), 'sender pass', JSON.stringify(r)); } catch (e) { console.error(new Date().toISOString(), 'sender error', e.message); } };
pass();
if (!process.argv.includes('--once')) setInterval(pass, Number(process.env.SENDER_INTERVAL_MIN || 15) * 60e3);
