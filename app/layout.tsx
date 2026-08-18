import type { Metadata, Viewport } from 'next';
import './globals.css';
import { AuthProvider } from '@/lib/context/AuthContext';
import { DesktopHeader } from '@/components/common/DesktopHeader';
import { MobileBottomNav } from '@/components/common/MobileBottomNav';

export const metadata: Metadata = {
  title: 'TicketWala Pakistan — Discover & Book Live Events in Pakistan',
  description:
    'Experience Pakistan\'s premier event discovery and ticketing platform. Discover concerts, food festivals, tech summits, and live theatre across Lahore, Karachi, Islamabad, Rawalpindi, and more.',
  keywords: [
    'Pakistan events',
    'Lahore concerts',
    'Karachi Eat tickets',
    'Islamabad tech summits',
    'TicketWala Pakistan',
    'Buy tickets Pakistan',
    'Pakistani event tickets',
  ],
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="light">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen flex flex-col bg-background text-on-background antialiased selection:bg-primary-container selection:text-on-primary-container">
        <AuthProvider>
          <DesktopHeader />
          <main className="flex-1 w-full pb-20 md:pb-12">{children}</main>
          <MobileBottomNav />
        </AuthProvider>
      </body>
    </html>
  );
}
