import { FeatureCardProps } from '../../modules/home/types';

/**
 * Componente FeatureCard - Tarjeta para mostrar características de la aplicación
 * Se usa principalmente en la página principal para mostrar los beneficios de NutriFit
 */
export default function FeatureCard({ title, description }: FeatureCardProps) {
  return (
    <div className="premium-panel rounded-3xl p-7 transition hover:-translate-y-1 hover:border-blue-400/25">
      <div className="mb-5 grid size-11 place-items-center rounded-xl border border-blue-400/20 bg-blue-500/10 text-blue-300"><FeatureIcon title={title} /></div>
      <h3 className="mb-3 text-xl font-black text-white">{title}</h3>
      <p className="leading-relaxed text-slate-400">{description}</p>
    </div>
  );
}

function FeatureIcon({ title }: { title: string }) {
  const isNutrition = title.includes('Nutrición');
  const isTraining = title.includes('Entrenamiento');
  return <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{isNutrition ? <><path d="M12 7c-3-3-8-1-8 4 0 5 4 9 8 9s8-4 8-9c0-5-5-7-8-4Z" /><path d="M12 7c0-2 1-4 4-4" /></> : isTraining ? <><path d="M6 9v6M18 9v6M3 10v4M21 10v4M6 12h12" /></> : <><path d="M4 19V5M4 19h16m-13-4 4-4 3 2 5-6" /></>}</svg>;
}
