import { db, limited } from '@/lib/server';
import { optOut } from '@/lib/core.mjs';
async function confirm(fd: FormData) {
  'use server';
  if (await limited('optout')) return;
  optOut(db, String(fd.get('t')));
}
export default async function Page(props: any) {
  const params = await props.params;
  const inv: any = db.prepare('SELECT i.debtor_email, u.brand, (SELECT 1 FROM optouts o WHERE o.user_id=i.user_id AND o.debtor_email=i.debtor_email) done FROM invoices i JOIN users u ON u.id=i.user_id WHERE i.optout_token=?').get(params.token);
  if (!inv) return <p>Link not recognised.</p>;
  if (inv.done) return <p className="ok">You've been opted out. {inv.brand} will not send you automated reminders.</p>;
  return (<><h1>Stop reminders from {inv.brand}</h1>
    <form action={confirm}><input type="hidden" name="t" value={params.token} /><button>Opt out {inv.debtor_email}</button></form></>);
}
