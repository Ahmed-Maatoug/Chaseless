import Link from 'next/link';
export default function NotFound() {
  return (<main id="main" className="grid min-h-dvh place-items-center px-6 text-center">
    <div><p className="font-mono text-sm text-muted-foreground">404</p><h1 className="mt-2 text-3xl font-semibold tracking-tight">Page not found</h1>
      <p className="mt-6"><Link href="/" className="text-link underline underline-offset-4">Back to the home page</Link></p></div></main>);
}
