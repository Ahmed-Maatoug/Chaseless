import { db, requireUser } from '@/lib/server';
export default async function Page() {
  const u: any = await requireUser();
  const rows = db.prepare('SELECT * FROM outbox WHERE user_id=? ORDER BY id DESC').all(u.id);
  return (<><h1>Fake outbox</h1><p>Local only. Nothing here was delivered to anyone. On the hosted demo it lives in temporary storage and resets when the server restarts.</p>
    {rows.map((r: any) => <div className="card" key={r.id} style={{ marginBottom: 8 }}><b>{r.sent_at}</b> → {r.to_email}<br /><b>{r.subject}</b><pre>{r.body}</pre></div>)}
    {!rows.length && <p>Empty.</p>}</>);
}
