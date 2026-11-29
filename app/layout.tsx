import type { Metadata, Viewport } from 'next';
import { Syne, Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import Navbar from '../components/navbar';
import Footer from '../components/footer';

const syne = Syne({
  subsets: ['latin'],
  variable: '--font-heading',
  weight: ['600', '700', '800'],
  display: 'swap',
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-sans',
  weight: ['400', '500', '600', '700', '800'],
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  weight: ['500', '700'],
  display: 'swap',
});

export const viewport: Viewport = {
  themeColor: '#06070B',
  width: 'device-width',
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://oo7gaming.vercel.app'),
  title: {
    default: 'OO7 Gaming Kolhapur | PS5 Hourly Doorstep Rentals (₹200/hr)',
    template: '%s | OO7 Gaming Kolhapur',
  },
  description:
    'Rent a PlayStation 5 console by the hour (minimum 3 hours @ ₹200/hr) in Kolhapur. 100% Free doorstep delivery & setup, ₹1,000 refundable deposit, and pre-loaded PlayStation Plus Extra blockbusters.',
  keywords: [
    'OO7 Gaming Kolhapur',
    'PS5 on rent Kolhapur',
    'PS5 hourly rent Kolhapur',
    'PlayStation 5 rental Kolhapur',
    'Rent gaming console Kolhapur',
    'PS5 free delivery Kolhapur',
    'Rajarampuri PS5 rental',
  ],
  authors: [{ name: 'OO7 Gaming Kolhapur' }],
  openGraph: {
    title: 'OO7 Gaming Kolhapur | PS5 Console Rentals @ ₹200/hr',
    description:
      'Hourly PS5 rentals delivered free to your doorstep across Kolhapur. Flat ₹200/hour, ₹1,000 refundable deposit, and top PS Plus titles pre-installed.',
    type: 'website',
    locale: 'en_IN',
    siteName: 'OO7 Gaming Kolhapur',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'OO7 Gaming Kolhapur | PS5 Hourly Rentals @ ₹200/hr',
    description:
      'Free doorstep PS5 delivery in Kolhapur. Book 3 to 24 hours online with live slot availability.',
  },
};

const localBusinessSchema = {
  '@context': 'https://schema.org',
  '@type': 'LocalBusiness',
  name: 'OO7 Gaming Kolhapur',
  description:
    'Independent hourly PlayStation 5 console doorstep rental service in Kolhapur, Maharashtra. Not affiliated with Sony Interactive Entertainment.',
  telephone: '+917249527509',
  priceRange: '₹200/hr',
  address: {
    '@type': 'PostalAddress',
    addressLocality: 'Kolhapur',
    addressRegion: 'Maharashtra',
    addressCountry: 'IN',
  },
  areaServed: [
    'Rajarampuri',
    'Tarabai Park',
    'Shahupuri',
    'Kasba Bawada',
    'Vidyanagar',
    'Rankala',
    'Kolhapur',
  ],
  openingHoursSpecification: [
    {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: [
        'Monday',
        'Tuesday',
        'Wednesday',
        'Thursday',
        'Friday',
        'Saturday',
        'Sunday',
      ],
      opens: '10:00',
      closes: '20:00',
    },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${syne.variable} ${plusJakarta.variable} ${jetbrainsMono.variable} dark`}
    >
      <body
        suppressHydrationWarning
        className="min-h-screen flex flex-col bg-[#06070B] text-[#F2F5FC] antialiased selection:bg-[#22E5FF]/25 selection:text-[#22E5FF]"
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessSchema) }}
        />
        <Navbar />
        <main className="flex-1 pt-20">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
