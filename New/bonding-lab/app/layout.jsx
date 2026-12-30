import './globals.css';

export const metadata = { title: 'Bonding Lab', description: 'Interactive chemical bonding animations' };
export const viewport = { width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }) {
  return <html lang="en"><body>{children}</body></html>;
}
