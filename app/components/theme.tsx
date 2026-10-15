'use client';
import { ThemeProvider as NT, useTheme } from 'next-themes';
import { Toaster } from 'sonner';
import { Moon, Sun } from 'lucide-react';
import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';
export function Providers({ children }: { children: React.ReactNode }) {
  return <NT attribute="class" defaultTheme="dark" enableSystem={false} disableTransitionOnChange>{children}<ThemedToaster /></NT>;
}
function ThemedToaster() {
  const { resolvedTheme } = useTheme();
  return <Toaster theme={(resolvedTheme as 'dark' | 'light') || 'dark'} position="bottom-right" closeButton richColors={false} toastOptions={{ className: 'font-sans' }} />;
}
export function ThemeToggle({ className }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme();
  const [m, setM] = useState(false); useEffect(() => setM(true), []);
  const dark = !m || resolvedTheme === 'dark';
  return (
    <button type="button" onClick={() => setTheme(dark ? 'light' : 'dark')} aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}
      className={cn('grid size-8 cursor-pointer place-items-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground', className)}>
      {dark ? <Sun aria-hidden className="size-4" /> : <Moon aria-hidden className="size-4" />}
    </button>
  );
}
