// Forced-error check for the branded error page: /error-test?boom=1 throws on the server. Not linked, not indexed.
export const metadata = { title: 'Error test — Chaseless', robots: { index: false } };
export const dynamic = 'force-dynamic';
export default async function Page({ searchParams }: { searchParams: Promise<{ boom?: string }> }) {
  if ((await searchParams).boom === '1') throw new Error('Forced error test');
  return <main id="main" className="px-6 py-16 text-center"><p>Error test page. Add ?boom=1 to trigger the error page.</p></main>;
}
