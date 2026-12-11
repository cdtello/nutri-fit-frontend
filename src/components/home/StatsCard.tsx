import { StatsCardProps } from '../../modules/home/types';
import { ColorVariant } from '../../types';

/**
 * Componente StatsCard - Tarjeta para mostrar estadísticas numéricas
 * Se usa principalmente en la página principal para mostrar métricas importantes
 */
export default function StatsCard({ value, label, color }: StatsCardProps) {
  // Función para obtener las clases de color
  const getColorClasses = (colorName: ColorVariant) => {
    const colorMap: Record<ColorVariant, string> = {
      blue: 'border-blue-400/20',
      green: 'border-emerald-400/20',
      purple: 'border-violet-400/20',
      orange: 'border-amber-400/20',
      gray: 'border-slate-400/20'
    };
    
    return colorMap[colorName] || colorMap.blue;
  };

  return (
    <div className={`premium-panel ${getColorClasses(color)} rounded-2xl border p-6 text-center`}>
      <div className="mb-2 text-3xl font-black tabular-nums text-white">{value}</div>
      <div className="text-sm font-semibold text-slate-500">{label}</div>
    </div>
  );
}
