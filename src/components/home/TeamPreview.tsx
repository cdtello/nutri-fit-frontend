import Link from 'next/link';
import Image from 'next/image';
import { TeamPreviewProps } from '../../modules/home/types';

/**
 * Componente TeamPreview - Sección para mostrar el equipo de expertos
 * Se puede usar en homepage, about, landing pages, etc.
 */
export default function TeamPreview({ 
  title = "Nuestro Equipo de Expertos",
  description = "Contamos con nutricionistas certificados, entrenadores personales y especialistas en bienestar para acompañarte en tu journey hacia una vida más saludable.",
  teamMembers = [
    "https://ui-avatars.com/api/?name=Carlos+Tello&size=150&background=6366f1&color=ffffff&rounded=true",
    "https://ui-avatars.com/api/?name=Maria+Gonzalez&size=150&background=10b981&color=ffffff&rounded=true", 
    "https://ui-avatars.com/api/?name=Juan+Perez&size=150&background=3b82f6&color=ffffff&rounded=true"
  ],
  additionalCount = 3,
  ctaText = "Conocer al equipo completo",
  ctaHref = "/users",
  backgroundColor = ""
}: TeamPreviewProps) {
  return (
    <div className={`border-y border-white/[0.05] px-6 py-20 ${backgroundColor}`}>
      <div className="max-w-6xl mx-auto text-center">
        <h2 className="mb-4 text-3xl font-black tracking-tight text-white sm:text-4xl">
          {title}
        </h2>
        <p className="mx-auto mb-8 max-w-2xl leading-relaxed text-slate-400">
          {description}
        </p>
        
        <div className="flex justify-center gap-4 mb-8">
          <div className="flex -space-x-4">
            {teamMembers.map((memberPhoto, index) => (
              <Image 
                key={index}
                src={memberPhoto}
                alt={`Team member ${index + 1}`}
                width={48}
                height={48}
                className="h-12 w-12 rounded-full border-4 border-[#101722] shadow-md"
                loading="lazy"
              />
            ))}
            {additionalCount > 0 && (
              <div className="flex h-12 w-12 items-center justify-center rounded-full border-4 border-[#101722] bg-[#1a2636] text-sm font-semibold text-slate-300 shadow-md">
                +{additionalCount}
              </div>
            )}
          </div>
        </div>
        
        <Link 
          href={ctaHref}
          className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-6 py-3 font-bold text-white hover:bg-white/10"
        >
          {ctaText}
          <span>→</span>
        </Link>
      </div>
    </div>
  );
}
