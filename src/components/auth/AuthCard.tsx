import type { ReactNode } from 'react';
import Link from 'next/link';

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
    <section className="min-h-[75vh] bg-slate-50 px-6 py-16">
      <div className="mx-auto max-w-md rounded-3xl border border-slate-200 bg-white p-8 shadow-xl shadow-slate-200/50">
        <div className="mb-8 text-center">
          <div className="mb-4 text-4xl">🥗</div>
          <h1 className="text-3xl font-bold text-slate-900">{title}</h1>
          <p className="mt-2 text-slate-600">{subtitle}</p>
        </div>
        {children}
        <p className="mt-6 text-center text-sm text-slate-600">
          {footer.text}{' '}
          <Link className="font-semibold text-blue-600 hover:text-blue-700" href={footer.href}>
            {footer.label}
          </Link>
        </p>
      </div>
    </section>
  );
}
