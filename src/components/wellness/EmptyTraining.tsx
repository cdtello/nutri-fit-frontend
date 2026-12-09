import Link from 'next/link';

export default function EmptyTraining() {
  return (
    <section className="rounded-3xl bg-white p-10 text-center">
      <div className="text-6xl">🏋️</div>
      <h2 className="mt-4 text-2xl font-black">Configura tu actividad física</h2>
      <Link href="/nutrition" className="mt-6 inline-flex rounded-xl bg-blue-600 px-5 py-3 font-bold text-white">Configurar actividad</Link>
    </section>
  );
}
