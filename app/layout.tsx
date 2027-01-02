import type { Metadata, Viewport } from "next";
import { Anek_Bangla, Bebas_Neue, Geist, Geist_Mono } from "next/font/google";
import Script from "next/script";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const bangla = Anek_Bangla({
  variable: "--font-bangla",
  subsets: ["bengali"],
});

const bebas = Bebas_Neue({
  variable: "--font-bebas",
  weight: "400",
  subsets: ["latin"],
});

export const viewport: Viewport = {
  themeColor: [{ media: "(prefers-color-scheme: light)", color: "#f3f4f8" }, { media: "(prefers-color-scheme: dark)", color: "#090a10" }],
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export const metadata: Metadata = {
  title: "Madina Medicine Corner",
  description: "Professional Pharmacy POS System",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Madina POS",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} ${bangla.variable} ${bebas.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        {/* before the first paint, so dark mode never flashes white */}
        <script dangerouslySetInnerHTML={{ __html: "try{document.documentElement.dataset.theme=localStorage.getItem('madina_v8_theme')||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light')}catch(e){}" }} />
        {children}
        <Script id="service-worker" strategy="afterInteractive">
          {`
            // This script can run after the page's load event, so it must not wait for that event.
            if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(function () {});
          `}
        </Script>
      </body>
    </html>
  );
}
