import type { ReactNode } from 'react';
import Link from 'next/link';
import { PremiumCard } from '../ui';

export default function AuthCard({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer: { text: string; label: string; href: string };
}) {
  return (
    <section className="premium-shell min-h-[75vh] px-3 py-8 sm:px-6 sm:py-16">
      <PremiumCard className="mx-auto max-w-md p-5 sm:p-8">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-5 grid size-14 place-items-center rounded-2xl border border-blue-400/20 bg-blue-500/10 text-blue-300"><svg aria-hidden="true" viewBox="0 0 24 24" className="size-7" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M4 13h4l2-6 4 11 2-5h4" strokeLinecap="round" strokeLinejoin="round" /></svg></div>
          <p className="premium-eyebrow">NutriFit performance</p>
          <h1 className="mt-2 text-3xl font-black tracking-tight text-white">{title}</h1>
          <p className="mt-2 text-slate-400">{subtitle}</p>
        </div>
        {children}
        <p className="mt-6 text-center text-sm text-slate-400">
          {footer.text}{' '}
          <Link className="font-bold text-blue-300 hover:text-blue-200" href={footer.href}>
            {footer.label}
          </Link>
        </p>
      </PremiumCard>
    </section>
  );
}
