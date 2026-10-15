import { tryDemo } from '@/lib/demo-login';
import { publicDemoLogin } from '@/lib/preview';
import { redirect } from 'next/navigation';
export const metadata = { title: 'Try the demo · Chaseless' };
// Landing CTAs can link here. Without the public demo it falls back to /login (never a 404).
export default function Page() {
  if (!publicDemoLogin()) redirect('/login');
  return (<><h1>Try the Chaseless demo</h1>
    <p>You&apos;ll be signed in to a shared account with sample invoices. Nothing is ever emailed, checkout is off, and the data resets regularly.</p>
    <form action={tryDemo}><button>Open the demo</button></form>
    <p><a href="/login">I have an account</a></p></>);
}
