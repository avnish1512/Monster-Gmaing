import type { Metadata } from 'next';
import { Sora, Inter } from 'next/font/google';
import './globals.css';
import Navbar from '../components/navbar';
import Footer from '../components/footer';

const sora = Sora({
  subsets: ['latin'],
  variable: '--font-heading',
  weight: ['400', '600', '700', '800'],
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-body',
  weight: ['300', '400', '500', '600', '700'],
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'OO7 Gaming Kolhapur | PS5 Hourly Console Rentals (₹200/hr) • Free Delivery',
  description:
    'Rent an authentic PlayStation 5 console by the hour (minimum 3 hours @ ₹200/hr) in Kolhapur. 100% Free doorstep delivery, ₹1,000 refundable deposit, and pre-loaded PlayStation Plus Extra/Deluxe blockbusters.',
  keywords: [
    'OO7 Gaming Kolhapur',
    'PS5 on rent Kolhapur',
    'PS5 hourly rent Kolhapur',
    'PlayStation 5 rental Kolhapur',
    'Rent gaming console Kolhapur',
    'PS5 free delivery Kolhapur',
    'PS Plus games Kolhapur',
  ],
  authors: [{ name: 'OO7 Gaming Kolhapur' }],
  openGraph: {
    title: 'OO7 Gaming Kolhapur | PS5 Console Rentals @ ₹200/hr',
    description:
      'Hourly PS5 rentals delivered to your doorstep in Kolhapur for free. Just ₹200/hour, ₹1,000 deposit, and top PS Plus games pre-installed.',
    type: 'website',
    locale: 'en_IN',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${sora.variable} ${inter.variable} dark`}>
      <body className="min-h-screen flex flex-col bg-[#07090F] text-[#EAF0FF] antialiased selection:bg-[#2F6BFF]/30 selection:text-[#22E5FF]">
        <Navbar />
        <main className="flex-1 pt-20">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
