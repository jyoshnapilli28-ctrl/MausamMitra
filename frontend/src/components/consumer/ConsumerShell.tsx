import type { ReactNode } from 'react';
import { ConsumerHeader } from './ConsumerHeader';
import { ConsumerFooter } from './ConsumerFooter';
import '@/styles/consumer.css';

interface ConsumerShellProps {
  children: ReactNode;
}

export function ConsumerShell({
  children,
}: ConsumerShellProps) {
  return (
    <div className="mausam-consumer flex min-h-screen flex-col">

      <a
        href="#consumer-main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-3 focus:font-semibold focus:text-slate-900"
      >
        Skip to main content
      </a>

      <ConsumerHeader />

      <main
        id="consumer-main"
        tabIndex={-1}
        className="flex-1"
      >
        {children}
      </main>

      <ConsumerFooter />

    </div>
  );
}
