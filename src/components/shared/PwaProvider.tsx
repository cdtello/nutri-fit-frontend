"use client";

import { useEffect, useState } from "react";

type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

export default function PwaProvider() {
  const [installPrompt, setInstallPrompt] = useState<InstallPromptEvent | null>(
    null,
  );
  const [isIos, setIsIos] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [dismissed, setDismissed] = useState(true);

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      void navigator.serviceWorker.register("/sw.js");
    }

    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      Boolean((navigator as Navigator & { standalone?: boolean }).standalone);
    const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
    setIsIos(ios);
    setDismissed(
      standalone ||
        sessionStorage.getItem("nutrifit-install-dismissed") === "true",
    );

    const capturePrompt = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event as InstallPromptEvent);
      setDismissed(false);
    };
    const installed = () => setDismissed(true);
    window.addEventListener("beforeinstallprompt", capturePrompt);
    window.addEventListener("appinstalled", installed);
    return () => {
      window.removeEventListener("beforeinstallprompt", capturePrompt);
      window.removeEventListener("appinstalled", installed);
    };
  }, []);

  if (dismissed || (!installPrompt && !isIos)) return null;

  async function install() {
    if (!installPrompt) {
      setShowHelp(true);
      return;
    }
    await installPrompt.prompt();
    const choice = await installPrompt.userChoice;
    if (choice.outcome === "accepted") setDismissed(true);
    setInstallPrompt(null);
  }

  function dismiss() {
    sessionStorage.setItem("nutrifit-install-dismissed", "true");
    setDismissed(true);
  }

  return (
    <aside
      className="premium-panel relative z-40 mx-3 mt-3 max-w-md rounded-2xl p-4 text-white sm:mx-auto"
      aria-label="Instalar NutriFit"
    >
      <button
        type="button"
        onClick={dismiss}
        aria-label="Cerrar sugerencia de instalación"
        className="absolute right-2 top-2 grid h-8 w-8 place-items-center rounded-full text-slate-400 hover:bg-white/5 hover:text-white"
      >
        ✕
      </button>
      <div className="pr-8">
        <p className="font-black text-white">
          Instala NutriFit en tu teléfono
        </p>
        <p className="mt-1 text-xs leading-relaxed text-slate-400">
          Úsala desde tu pantalla de inicio como una app, sin descargarla desde
          una tienda.
        </p>
      </div>
      {showHelp && isIos ? (
        <div className="mt-3 rounded-xl border border-blue-400/20 bg-blue-500/10 p-3 text-sm text-blue-100">
          <strong>En Safari:</strong> toca Compartir{" "}
          <span aria-hidden="true">□↑</span> y luego{" "}
          <strong>“Añadir a pantalla de inicio”</strong>.
        </div>
      ) : (
        <button
          type="button"
          onClick={() => void install()}
          className="mt-3 w-full rounded-xl bg-blue-600 px-4 py-3 text-sm font-black text-white hover:bg-blue-700"
        >
          {isIos ? "Ver cómo instalar en iPhone" : "Instalar NutriFit"}
        </button>
      )}
    </aside>
  );
}
