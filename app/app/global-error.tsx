'use client';
export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (<html lang="en"><body style={{ fontFamily: 'system-ui, sans-serif', display: 'grid', minHeight: '100dvh', placeItems: 'center', textAlign: 'center', margin: 0, background: '#fafafa', color: '#09090b' }}>
    <main><p style={{ fontFamily: 'monospace', fontSize: 14, color: '#52525b' }}>Chaseless</p><h1 style={{ fontSize: 28, margin: '8px 0' }}>Something went wrong</h1>
      <p style={{ color: '#52525b' }}>Nothing was sent. Please try again.</p>
      <p><button type="button" onClick={reset} style={{ font: 'inherit', textDecoration: 'underline', background: 'none', border: 0, cursor: 'pointer', color: '#1d4ed8' }}>Try again</button> · <a href="/" style={{ color: '#1d4ed8' }}>Home</a></p></main></body></html>);
}
