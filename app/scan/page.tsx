import type { Metadata, Viewport } from 'next';
import { Hind_Siliguri } from 'next/font/google';
import Scanner from './Scanner';

const font = Hind_Siliguri({ subsets: ['bengali', 'latin'], weight: ['400', '500', '600', '700'], display: 'swap' });

export const metadata: Metadata = {
  title: 'Madina Camera',
  description: 'Prescription photo to the shop computer',
  manifest: '/scan.webmanifest',
  icons: { apple: '/scan-192.png' },
  appleWebApp: { capable: true, title: 'Madina Camera' },
};
export const viewport: Viewport = { themeColor: '#052e27', width: 'device-width', initialScale: 1, viewportFit: 'cover' };
export default function Page() { return <Scanner className={font.className} />; }
