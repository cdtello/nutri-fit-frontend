'use client';

import Link from 'next/link';
import { HeroSectionProps } from '../../modules/home/types';

/**
 * Componente HeroSection - Sección hero reutilizable para páginas principales
 * Incluye título, subtítulo y botones de call-to-action
 * NOTA: Client Component para manejar interactividad (onClick)
 */
export default function HeroSection({ 
  title,
  subtitle,
  primaryCta,
  secondaryCta
}: HeroSectionProps) {
  return (
    <div className="relative overflow-hidden px-6 py-24 sm:py-32">
      <div className="absolute left-1/2 top-0 size-[34rem] -translate-x-1/2 rounded-full bg-blue-600/10 blur-3xl" />
      <div className="max-w-6xl mx-auto text-center">
        <div className="relative mb-10">
          <p className="premium-eyebrow mb-5">Entrena con precisión</p>
          <h1 className="mb-5 text-5xl font-black tracking-[-0.06em] text-white sm:text-7xl">
            {title}
          </h1>
          <p className="mx-auto max-w-2xl text-lg leading-relaxed text-slate-400 sm:text-xl">
            {subtitle}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
          <Link 
            href={primaryCta.href}
            className="rounded-xl bg-blue-600 px-8 py-4 text-lg font-black text-white shadow-xl shadow-blue-950/30 hover:-translate-y-0.5 hover:bg-blue-500"
          >
            {primaryCta.icon && <span className="mr-2">{primaryCta.icon}</span>}
            {primaryCta.text}
          </Link>
          
          {secondaryCta && (
            secondaryCta.href ? (
              <Link 
                href={secondaryCta.href}
                className="rounded-xl border border-white/10 bg-white/5 px-8 py-4 text-lg font-bold text-slate-200 hover:-translate-y-0.5 hover:bg-white/10"
              >
                {secondaryCta.icon && <span className="mr-2">{secondaryCta.icon}</span>}
                {secondaryCta.text}
              </Link>
            ) : (
              <button 
                onClick={secondaryCta.onClick}
                className="rounded-xl border border-white/10 bg-white/5 px-8 py-4 text-lg font-bold text-slate-200 hover:-translate-y-0.5 hover:bg-white/10"
              >
                {secondaryCta.icon && <span className="mr-2">{secondaryCta.icon}</span>}
                {secondaryCta.text}
              </button>
            )
          )}
        </div>
      </div>
    </div>
  );
}
