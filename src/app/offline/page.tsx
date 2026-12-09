import Link from 'next/link';

export default function OfflinePage() {
  return (
    <section className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-6 text-center">
      <span className="mb-5 text-6xl" role="img" aria-label="Sin conexión">
        📡
      </span>
      <h1 className="text-3xl font-bold text-gray-900">Estás sin conexión</h1>
      <p className="mt-3 text-gray-600">
        Revisa tu conexión y vuelve a intentarlo. Tus datos estarán disponibles
        cuando recuperes internet.
      </p>
      <Link
        href="/"
        className="mt-7 rounded-lg bg-blue-600 px-5 py-3 font-medium text-white transition-colors hover:bg-blue-700"
      >
        Reintentar
      </Link>
    </section>
  );
}
