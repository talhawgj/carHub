import Link from 'next/link';
import { Shield, Wrench, Car, Armchair, Settings, FileText, Camera, ArrowRight, CheckCircle, Clock, Star } from 'lucide-react';

const FEATURES = [
  { icon: Wrench, title: 'Engine & Transmission', desc: 'Detailed diagnostics of engine health, fluid levels, and transmission shifting.' },
  { icon: Car, title: 'Exterior & Paint', desc: 'Thorough check for accidents, touchups, dents, and paint thickness measurement.' },
  { icon: Armchair, title: 'Interior & Electronics', desc: 'Verification of AC, dashboard electronics, seats, and full cabin condition.' },
  { icon: Settings, title: 'Suspension & Brakes', desc: 'Underbody inspection for rust, suspension wear, and brake pad life.' },
  { icon: FileText, title: 'Document Verification', desc: 'Verification of registration, chassis number, and ownership history.' },
  { icon: Camera, title: '30+ HD Photos', desc: 'Professional photography for your auction listing that attracts more buyers.' },
];

const STEPS = [
  { step: '01', title: 'Book an Appointment', desc: 'After entering your car details, choose a date and time that works for you.' },
  { step: '02', title: 'Inspector Visits', desc: 'Our certified inspector visits your location to evaluate the car. Takes ~45 minutes.' },
  { step: '03', title: 'Digital Report Generated', desc: 'A detailed report with a score out of 200 is generated and attached to your listing.' },
  { step: '04', title: 'Auction Goes Live', desc: 'Once the report is ready, your car goes live on CarMandi for thousands of buyers to see.' },
];

const TRUST_STATS = [
  { value: '12,000+', label: 'Cars Inspected' },
  { value: '200', label: 'Checkpoint System' },
  { value: '4.9/5', label: 'Seller Rating' },
  { value: '48h', label: 'Avg Time to Auction' },
];

export default function CarInspectionLandingPage() {
  return (
    <div className="min-h-screen">

      {/* Hero */}
      <section className="hero-shell relative -mt-[76px] pt-32 sm:pt-40 pb-16 sm:pb-24 px-4 text-white rounded-b-[40px] overflow-hidden">
        <div aria-hidden className="iso-grid absolute inset-0 opacity-70" />
        <div className="relative max-w-3xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-[var(--mint)]/20 text-[color:var(--mint)] text-xs font-bold px-4 py-1.5 rounded-full mb-6 uppercase tracking-widest">
            <Shield className="w-3.5 h-3.5" />
            Autofy Certified
          </div>
          <h1 className="font-black text-4xl md:text-6xl leading-tight mb-6">
            200-Point <br />
            <span className="text-[color:var(--mint)]">Digital Inspection</span>
          </h1>
          <p className="text-lg text-white/80 leading-relaxed mb-10 max-w-2xl mx-auto">
            Every car on CarMandi goes through our rigorous Autofy inspection process.
            A certified inspector visits your doorstep, evaluates your car, and generates a
            detailed digital report that boosts buyer trust and sale price.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/sell-your-car"
              className="btn-3d btn-3d-orange btn-3d-lg"
            >
              List Car & Book Inspection
              <ArrowRight className="w-5 h-5" />
            </Link>
            <Link
              href="/auctions"
              className="btn-3d btn-3d-white btn-3d-lg"
            >
              Browse Inspected Cars
            </Link>
          </div>
        </div>

        {/* Trust Stats */}
        <div className="relative max-w-4xl mx-auto mt-16 grid grid-cols-2 md:grid-cols-4 gap-4">
          {TRUST_STATS.map(stat => (
            <div key={stat.label} className="glass text-center rounded-2xl p-4">
              <p className="text-2xl font-black text-[color:var(--mint)]">{stat.value}</p>
              <p className="text-xs text-white/70 mt-1">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* What We Check */}
      <section className="py-20 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-black text-[#f0f5f0]">What We Check</h2>
            <p className="text-gray-500 text-lg mt-3">A comprehensive evaluation across every system of your vehicle</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map(feature => {
              const Icon = feature.icon;
              return (
                <div key={feature.title} className="slab p-8 border-gray-100">
                  <div className="w-14 h-14 rounded-2xl bg-[var(--surface)] flex items-center justify-center mb-5 shadow-[0_4px_0_var(--edge-navy)]">
                    <Icon className="w-7 h-7 text-orange-400" />
                  </div>
                  <h3 className="font-bold text-xl text-gray-900 mb-3">{feature.title}</h3>
                  <p className="text-gray-500 leading-relaxed">{feature.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="bg-[var(--surface-2)]/70 iso-grid-light border-y border-[rgba(135,148,139,.25)] py-20 px-4">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-black text-[#f0f5f0]">How It Works</h2>
            <p className="text-gray-500 text-lg mt-3">From listing to live auction in as little as 48 hours</p>
          </div>

          <div className="space-y-4">
            {STEPS.map((s, i) => (
              <div key={s.step} className="slab flex gap-6 items-start p-6">
                <div className="flex-shrink-0 w-14 h-14 rounded-2xl bg-[var(--surface)] flex items-center justify-center shadow-[0_4px_0_var(--edge-navy)]">
                  <span className="font-display font-extrabold text-2xl text-orange-400">{s.step}</span>
                </div>
                <div>
                  <h3 className="font-bold text-lg text-gray-900 mb-1">{s.title}</h3>
                  <p className="text-gray-500 leading-relaxed">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-12 text-center">
            <Link
              href="/sell-your-car"
              className="btn-3d inline-flex items-center gap-2 !font-bold !px-8 !py-4 !text-lg"
            >
              Get Started
              <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Certification Banner */}
      <section className="py-16 px-4">
        <div className="max-w-5xl mx-auto bg-gradient-to-r from-[var(--surface)] to-[#2f8fa3] rounded-3xl p-10 text-white text-center shadow-[0_8px_0_var(--edge-navy),0_28px_48px_rgba(0,0,0,.3)]">
          <div className="flex justify-center mb-4">
            <Shield className="w-14 h-14 text-white/80" />
          </div>
          <h2 className="text-3xl font-black mb-3">Autofy Certified = Sold Faster</h2>
          <p className="text-white/80 text-lg max-w-2xl mx-auto mb-8">
            Autofy-certified cars sell up to 3x faster and command up to 20% higher prices
            compared to uncertified listings. Buyers trust what they can verify.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            {['No hidden problems', 'Verified by experts', 'Digital report included', 'Photo documentation'].map(item => (
              <div key={item} className="flex items-center gap-2 bg-white/15 rounded-full px-4 py-2 text-sm font-semibold">
                <CheckCircle className="w-4 h-4 text-white" />
                {item}
              </div>
            ))}
          </div>
        </div>
      </section>

    </div>
  );
}
