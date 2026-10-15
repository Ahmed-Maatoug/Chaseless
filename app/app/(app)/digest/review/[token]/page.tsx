import { db, currentUser } from '@/lib/server';
import { redeemDigestLink } from '@/lib/insights.mjs';
import { isEnabled } from '@/lib/flags.mjs';
import { notFound, redirect } from 'next/navigation';
export const dynamic = 'force-dynamic';
// Digest "review" link: requires the same client's session, 72h, single use. Only ever opens the batch review screen.
const MSG: Record<string, string> = {
  invalid: 'This link is not valid.',
  expired: 'This review link has expired (links last 72 hours). Open Approvals from the app instead.',
  used: 'This review link was already used. Open Approvals from the app instead.',
  wrong_account: 'This link belongs to a different account. Log out and sign in as the account that received the email.',
};
export default async function Page(props: any) {
  if (!isEnabled('digest', db)) notFound();
  const { token } = await props.params;
  const u: any = await currentUser();
  const r: any = redeemDigestLink(db, token, u?.id ?? null);
  if (r.ok) redirect(r.href);
  if (r.reason === 'login') redirect('/login?from=digest');
  return (<div className="legacy"><h1>Review link unavailable</h1><p role="alert">{MSG[r.reason] || MSG.invalid}</p><p><a href="/login">Go to the app</a></p></div>);
}
