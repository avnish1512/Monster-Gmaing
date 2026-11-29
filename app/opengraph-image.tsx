import { ImageResponse } from 'next/og';

export const alt = 'OO7 Gaming Kolhapur — PS5 Hourly Doorstep Rentals at ₹200/hr';
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '64px',
          background: 'linear-gradient(135deg, #06070B 0%, #0C1222 55%, #06070B 100%)',
          color: '#F2F5FC',
          fontFamily: 'sans-serif',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '16px',
          }}
        >
          <div
            style={{
              padding: '8px 18px',
              borderRadius: '999px',
              border: '1px solid rgba(34,229,255,0.45)',
              backgroundColor: 'rgba(34,229,255,0.12)',
              color: '#22E5FF',
              fontSize: '20px',
              fontWeight: 700,
              letterSpacing: '2px',
            }}
          >
            KOLHAPUR DOORSTEP DELIVERY
          </div>
          <div
            style={{
              padding: '8px 18px',
              borderRadius: '999px',
              border: '1px solid rgba(255,176,32,0.45)',
              backgroundColor: 'rgba(255,176,32,0.12)',
              color: '#FFB020',
              fontSize: '20px',
              fontWeight: 700,
            }}
          >
            ₹200 / HOUR
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <div
            style={{
              fontSize: '76px',
              fontWeight: 800,
              lineHeight: 1.05,
              letterSpacing: '-2px',
              color: '#FFFFFF',
            }}
          >
            OO7 Gaming Kolhapur
          </div>
          <div
            style={{
              fontSize: '30px',
              color: '#BAC3D6',
              maxWidth: '900px',
              lineHeight: 1.35,
            }}
          >
            Next-gen PS5 rentals delivered free to your doorstep. Pre-loaded PS Plus blockbusters, ₹1,000 refundable deposit, instant UPI booking.
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderTop: '1px solid rgba(255,255,255,0.12)',
            paddingTop: '24px',
            fontSize: '22px',
            color: '#8E97AD',
          }}
        >
          <span>100% Free Delivery • Rajarampuri to Rankala</span>
          <span style={{ color: '#2EE59D', fontWeight: 700 }}>Book Online in 60s</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
