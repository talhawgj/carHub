'use client';

import Link from 'next/link';
import { Car, ShieldCheck, Gavel, Scale, Heart, Phone, Mail, MapPin } from 'lucide-react';

const footerNav = {
  Auctions: [
    { href: '/auctions', label: 'All Live Auctions' },
    { href: '/auctions?sortBy=ending_soon', label: 'Ending Soonest' },
    { href: '/sell-your-car', label: 'List Your Vehicle' },
    { href: '/car-inspection', label: 'Autofy 200-Pt Inspection' },
  ],
  Marketplace: [
    { href: '/cars', label: 'Browse Classifieds' },
    { href: '/cars?condition=new', label: 'New Vehicles' },
    { href: '/cars?condition=used', label: 'Certified Used' },
    { href: '/compare', label: 'Vehicle Comparison' },
    { href: '/wishlist', label: 'Saved Vehicles' },
  ],
  Account: [
    { href: '/login', label: 'Buyer & Seller Sign In' },
    { href: '/signup', label: 'Create Account' },
    { href: '/dashboard', label: 'My Garage & Dashboard' },
    { href: '/admin-login', label: 'Admin Portal' },
  ],
};

export default function Footer() {
  return (
    <footer className="relative bg-[#092228] text-slate-400 mt-8 pt-16 pb-12 text-xs rounded-t-[32px] shadow-[0_-6px_0_#04141a,0_-24px_48px_rgba(0,0,0,.3)] border-t border-[rgba(135,148,139,.25)] overflow-hidden">
      <div aria-hidden className="iso-grid absolute inset-0 opacity-60 pointer-events-none" />
      <div className="container relative mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-white/10">
          
          {/* Brand Info (2 cols) */}
          <div className="lg:col-span-2 space-y-4">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-orange-500 to-amber-500 flex items-center justify-center text-white shadow-[0_3px_0_#2f8f6e]">
                <Car className="w-5 h-5 stroke-[2.2]" />
              </div>
              <span className="font-display text-xl font-extrabold text-white tracking-tight">CarMandi</span>
            </Link>

            <p className="text-slate-400 max-w-sm leading-relaxed">
              Pakistan&apos;s premier digital car auction marketplace. Live 14-day transparent bidding, certified Autofy 200+ point inspection reports, and secure handover.
            </p>

            <div className="flex items-center gap-3 pt-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 font-bold border border-emerald-500/20 text-[11px]">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Autofy Verified Partner</span>
              </span>
            </div>
          </div>

          {/* Links Columns */}
          {Object.entries(footerNav).map(([category, links]) => (
            <div key={category} className="space-y-3">
              <h4 className="text-xs font-black uppercase tracking-wider text-white">
                {category}
              </h4>
              <ul className="space-y-2">
                {links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="hover:text-orange-400 transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px]">
          <p>© {new Date().getFullYear()} CarMandi. All rights reserved.</p>

          <div className="flex items-center gap-6">
            <Link href="/contact" className="hover:text-white transition">
              Help & Contact
            </Link>
            <Link href="/contact" className="hover:text-white transition">
              Terms of Auction
            </Link>
            <Link href="/contact" className="hover:text-white transition">
              Privacy Policy
            </Link>
          </div>
        </div>

      </div>
    </footer>
  );
}
