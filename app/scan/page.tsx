import type { Metadata } from 'next';
import Scanner from './Scanner';

export const metadata: Metadata = {
  title: 'Madina Camera',
  description: 'Prescription photo to the shop computer',
  manifest: '/scan.webmanifest',
  icons: { apple: '/scan-192.png' },
  appleWebApp: { capable: true, title: 'Madina Camera' },
};
export default function Page() { return <Scanner />; }
