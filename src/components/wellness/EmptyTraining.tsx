import Link from 'next/link';
import { PremiumCard, PremiumIcon } from '../ui';

export default function EmptyTraining() {
  return (
    <PremiumCard className="p-10 text-center">
      <div className="mx-auto grid size-16 place-items-center rounded-2xl bg-blue-950 text-blue-200"><PremiumIcon name="dumbbell" className="size-9" /></div>
      <h2 className="mt-4 text-2xl font-black">Configura tu actividad física</h2>
      <Link href="/nutrition" className="premium-button premium-button--primary mt-6">Configurar actividad</Link>
    </PremiumCard>
  );
}
