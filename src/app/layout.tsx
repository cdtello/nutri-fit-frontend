import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Header, Footer, PwaProvider } from "../components/shared";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "NutriFit - Tu plataforma de bienestar integral",
  description:
    "Plataforma integral para un estilo de vida saludable con nutrición personalizada, entrenamientos efectivos y seguimiento completo.",
  keywords: "nutrición, fitness, salud, bienestar, entrenamiento, dieta",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: "/nutrifit-icon.svg",
    apple: "/icons/apple-touch-icon.png",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "NutriFit",
  },
};

export const viewport: Viewport = {
  themeColor: "#070b14",
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {/* Navigation Header */}
        <Header />
        <PwaProvider />

        {/* Main Content */}
        <main className="min-h-screen">{children}</main>

        {/* Footer */}
        <Footer />
      </body>
    </html>
  );
}
