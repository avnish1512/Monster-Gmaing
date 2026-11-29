'use client';

import React from 'react';
import Link from 'next/link';
import { Shield, Globe, CheckCircle2, ArrowRight } from 'lucide-react';
import { AppStore } from '../../lib/store';
import { useHydrated, useLanguage } from '../../lib/use-store';

export default function TermsPage() {
  const hydrated = useHydrated();
  const lang = useLanguage();
  const activeLang = hydrated ? lang : 'en';

  const termsEn = [
    {
      title: '1. Service & Disclaimer',
      body: 'OO7 Gaming Kolhapur rents PlayStation 5 console units and accessories for personal entertainment during the specific hours booked. We are an independent rental business and are not affiliated with, endorsed by, or sponsored by Sony Interactive Entertainment Inc. or PlayStation.',
    },
    {
      title: '2. Eligibility & Identification',
      body: 'Renters must be 18 years of age or older and must submit a valid government photo ID (Aadhaar Card, Driving Licence, Passport, or verified College ID). Minors may play only under responsible adult supervision.',
    },
    {
      title: '3. Booking and Manual UPI Payment',
      body: 'All advance and UPI payments must be made directly using the exact QR code or UPI ID provided on the official payment page. A booking is confirmed only after our admin verifies the funds in our business bank account or official UPI app. Unpaid holds without proof are automatically cancelled after 30 minutes.',
    },
    {
      title: '4. Refundable Security Deposit',
      body: 'A refundable security deposit of ₹1,000 is collected with each booking. This deposit is promptly refunded via UPI or cash immediately upon return inspection, less any applicable late fees or damage assessments.',
    },
    {
      title: '5. Rental Period & Hourly Rates',
      body: 'The base rental period starts from 3 hours at ₹200 per hour, plus ₹100 per extra controller. The rental starts at the agreed delivery time and ends at the scheduled collection time. Any late return or unauthorized extension is billed at ₹200 per extra hour and deducted directly from the security deposit.',
    },
    {
      title: '6. Cancellation & Refunds',
      body: 'Cancellations made more than 6 hours prior to the scheduled delivery start time receive a 100% refund. Cancellations made within 6 hours of start time incur a 50% rental fee deduction. No-shows forfeit the rental fee (deposit is always returned in full).',
    },
    {
      title: '7. Care of Equipment',
      body: 'The renter agrees to handle the console and accessories with care, place the unit on a stable, well-ventilated flat surface away from direct liquids, food, dust, or pets, and strictly refrain from opening, modifying, or attempting any repairs.',
    },
    {
      title: '8. Loss and Damage Assessment',
      body: 'The renter is strictly responsible for any physical damage, water damage, drop damage, burnt ports, or missing accessories occurring during the rental period. Repair or replacement costs will be assessed and deducted from the deposit, with any remaining balance payable by the customer.',
    },
    {
      title: '9. Accounts and PlayStation Plus Games',
      body: 'All installed accounts and PlayStation Plus digital licenses are the exclusive property of OO7 Gaming. Customers must not change account passwords, purchase items from the PlayStation Store, sign out of existing accounts, or transfer account data.',
    },
    {
      title: '10. Personal, Non-Commercial Use',
      body: 'Rental equipment is for private personal home use only. Subletting, charging third parties for access, or commercial public tournament hosting is prohibited without prior written agreement.',
    },
    {
      title: '11. Electricity & Customer TV/Display Setup',
      body: 'The renter is responsible for providing a stable 230V power outlet and a compatible television or monitor with a functioning HDMI port. OO7 Gaming provides the PS5 console, power cord, HDMI 2.1 cable, and controllers, but does NOT supply television or monitor screens.',
    },
    {
      title: '12. 100% Free Doorstep Delivery & Handover',
      body: 'Delivery is 100% free across Kolhapur. Customers can share their live GPS / Google Maps location for fast dispatch. The booking holder must be physically present at the specified address to receive and sign off on the handover inspection.',
    },
    {
      title: '13. Privacy & Data Protection',
      body: "Under India's Digital Personal Data Protection (DPDP) Act 2023, customer identification photos and contact information are securely stored solely for rental risk management and are purged after successful return inspection.",
    },
    {
      title: '14. Limitation of Liability',
      body: "To the maximum extent permitted by applicable law, OO7 Gaming's liability for any rental dispute is strictly limited to the rental amount paid by the customer for that booking.",
    },
    {
      title: '15. Governing Law and Jurisdiction',
      body: 'These terms and conditions are governed by the laws of India, and any disputes shall be subject to the exclusive jurisdiction of the competent courts in Kolhapur, Maharashtra.',
    },
  ];

  const termsMr = [
    {
      title: '१. सेवा आणि अस्वीकरण (Service & Disclaimer)',
      body: 'OO7 Gaming कोल्हापूर ही वैयक्तिक मनोरंजनासाठी प्लेस्टेशन ५ कॉन्सोल भाड्याने देणारी स्वतंत्र सेवा आहे. आम्ही सोनी इंटरॅक्टिव्ह एंटरटेनमेंट किंवा प्लेस्टेशनशी कोणत्याही प्रकारे संलग्न किंवा भागीदार नाही.',
    },
    {
      title: '२. पात्रता आणि ओळखपत्र',
      body: 'बुकिंग करणाऱ्या व्यक्तीचे वय १८ किंवा त्याहून अधिक असणे आवश्यक आहे. वैध शासकीय ओळखपत्र (आधार कार्ड, ड्रायव्हिंग लायसन्स किंवा कॉलेज आयडी) सादर करणे बंधनकारक आहे. अल्पवयीन मुले केवळ मोठ्यांच्या देखरेखीखाली खेळू शकतात.',
    },
    {
      title: '३. बुकिंग आणि UPI पेमेंट नियम',
      body: 'सर्व पेमेंट्स थेट अधिकृत UPI QR कोड किंवा UPI आयडी द्वारे करावे लागतील. मालकाने बँकेत किंवा UPI ॲपमध्ये पैसे जमा झाल्याची खात्री केल्यावरच बुकिंग निश्चित (Confirm) केले जाईल. ३० मिनिटांत पेमेंट न झाल्यास बुकिंग रद्द होईल.',
    },
    {
      title: '४. अनामत रक्कम (Security Deposit)',
      body: 'प्रत्येक बुकिंगसाठी फक्त ₹१,००० अनामत रक्कम घेतली जाते. गेमिंग सत्र संपल्यावर कॉन्सोल आणि उपकरणांची जागेवर पाहणी करून ही रक्कम त्वरित UPI द्वारे परत दिली जाते.',
    },
    {
      title: '५. भाडे कालावधी आणि दर',
      body: 'किमान ३ तासांचे भाडे प्रति तास ₹२०० आणि प्रति अतिरिक्त कंट्रोलर ₹१०० आहे. नियोजित वेळेनंतर कॉन्सोल परत करण्यास उशीर झाल्यास दर तासाला ₹२०० अतिरिक्त शुल्क अनामत रकमेतून कापले जाईल.',
    },
    {
      title: '६. बुकिंग रद्द करण्याचे नियम (Cancellation Policy)',
      body: 'डिलिव्हरी वेळेच्या ६ तास आधी रद्द केल्यास १००% रक्कम परत मिळते. ६ तासांच्या आत रद्द केल्यास ५०% भाडे शुल्क आकारले जाते. ऐनवेळी हजर न राहिल्यास पूर्ण भाडे जप्त केले जाईल (अनामत रक्कम पूर्ण परत मिळेल).',
    },
    {
      title: '७. उपकरणांची काळजी',
      body: 'कॉन्सोल मोकळ्या, हवेशीर आणि सुरक्षित जागेवर ठेवावा. पाणी, अन्न किंवा द्रव्यांपासून दूर ठेवावा. कॉन्सोल उघडणे, सॉफ्टवेअर बदलणे किंवा दुरुस्ती करण्याचा प्रयत्न करणे सक्त मनाई आहे.',
    },
    {
      title: '८. नुकसान आणि हानी भरपाई',
      body: 'भाड्याच्या कालावधीत कॉन्सोल, कंट्रोलर किंवा केबल्सचे कोणतेही भौतिक नुकसान झाल्यास दुरुस्ती किंवा नवीन खरेदीचा खर्च ग्राहकाकडून वसूल केला जाईल.',
    },
    {
      title: '९. गेम्स आणि प्लेस्टेशन प्लस खाती',
      body: 'कॉन्सोलमधील सर्व खाती आणि प्लेस्टेशन प्लस गेम्स OO7 Gaming च्या मालकीची आहेत. पासवर्ड बदलणे, स्टोअरमधून काही खरेदी करणे किंवा वैयक्तिक खाती लॉगिन करणे निषिद्ध आहे.',
    },
    {
      title: '१०. वैयक्तिक वापर',
      body: 'कॉन्सोल केवळ घरगुती वैयक्तिक वापरासाठी आहे. व्यावसायिक स्पर्धा किंवा इतरांना सब-रेंटिंग करण्यास परवानगी नाही.',
    },
    {
      title: '११. वीज आणि ग्राहकाचा टीव्ही',
      body: 'ग्राहकाकडे योग्य वीज पुरवठा आणि HDMI पोर्ट असलेला स्वतःचा टीव्ही किंवा मॉनिटर असणे आवश्यक आहे. OO7 Gaming कॉन्सोल व केबल्स पुरवते, टीव्ही/स्क्रीन पुरवली जात नाही.',
    },
    {
      title: '१२. मोफत होम डिलिव्हरी व जीपीएस',
      body: 'संपूर्ण कोल्हापूर शहरात डिलिव्हरी १००% मोफत आहे. बुकिंग करताना तुम्ही थेट तुमचे लाईव्ह लोकेशन शेअर करू शकता. कॉन्सोल स्वीकारण्यासाठी ओळखपत्र धारकाने प्रत्यक्ष हजर असणे आवश्यक आहे.',
    },
    {
      title: '१३. गोपनीयता आणि डेटा सुरक्षा',
      body: 'भारतीय डिजिटल वैयक्तिक डेटा संरक्षण (DPDP) कायदा २०२३ नुसार ग्राहकांचे ओळखपत्र केवळ सुरक्षेसाठी तात्पुरते ठेवले जाते आणि सत्र संपल्यानंतर नष्ट केले जाते.',
    },
    {
      title: '१४. न्यायक्षेत्र आणि कायदे',
      body: 'या सर्व अटी व शर्ती भारतीय कायद्यानुसार चालतील आणि कोणत्याही वादासाठी कोल्हापूर न्यायालयाचे अधिकारक्षेत्र राहील.',
    },
  ];

  const currentTerms = activeLang === 'mr' ? termsMr : termsEn;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="glass-panel p-6 sm:p-8 mb-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-white/10">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-bold bg-[#2EE59D]/10 text-[#2EE59D] border border-[#2EE59D]/30 mb-2">
              <Shield className="w-3.5 h-3.5" />
              Terms of Service v1.0
            </span>
            <h1 className="font-heading text-2xl sm:text-4xl font-extrabold text-white">
              Terms &amp; Conditions
            </h1>
            <p className="text-xs text-[#8E97AD] mt-1">
              Last updated: September 2026 • Governing Kolhapur PS5 Console Rentals
            </p>
          </div>

          <button
            type="button"
            onClick={() => AppStore.setLanguage(activeLang === 'en' ? 'mr' : 'en')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-white/5 hover:bg-white/10 border border-white/15 text-white transition-colors"
          >
            <Globe className="w-4 h-4 text-[#22E5FF]" />
            <span>{activeLang === 'en' ? 'मराठी मध्ये वाचा' : 'Read in English'}</span>
          </button>
        </div>

        <div className="mt-6 p-4 rounded-xl bg-[#2F6BFF]/10 border border-[#2F6BFF]/30 text-xs text-gray-300 leading-relaxed">
          <strong className="text-white">Independent Entity Notice:</strong> OO7 Gaming Kolhapur
          operates solely as an independent electronics equipment rental service in Kolhapur,
          Maharashtra. We are not an authorized agent, gaming cafe, or subsidiary of Sony Interactive
          Entertainment Inc. All product names and trademarks are property of their respective owners.
        </div>
      </div>

      <div className="space-y-4 mb-12">
        {currentTerms.map((clause, idx) => (
          <div key={idx} className="glass-panel p-5 sm:p-6">
            <h2 className="text-base font-bold text-white mb-2 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#22E5FF] shrink-0" />
              <span>{clause.title}</span>
            </h2>
            <p className="text-xs sm:text-sm text-[#BAC3D6] leading-relaxed pl-6">{clause.body}</p>
          </div>
        ))}
      </div>

      <div className="glass-panel p-6 text-center">
        <h3 className="font-heading text-lg font-bold text-white mb-2">Ready to start gaming?</h3>
        <p className="text-xs text-[#8E97AD] mb-4 max-w-md mx-auto">
          By continuing with your booking, you confirm that you have read and agreed to the above
          terms.
        </p>
        <Link
          href="/book"
          className="inline-flex items-center justify-center px-6 py-3 rounded-xl text-xs font-extrabold text-[#06070B] bg-gradient-to-r from-[#FFB020] to-[#22E5FF] shadow-lg hover:scale-[1.02] transition-transform"
        >
          Proceed to Booking <ArrowRight className="w-4 h-4 ml-1.5" />
        </Link>
      </div>
    </div>
  );
}
