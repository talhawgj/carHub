'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/lib/authContext';
import NotificationsBadge from './NotificationsBadge';
import { 
  Car, 
  Gavel, 
  Scale, 
  Heart, 
  ShieldCheck, 
  PlusCircle, 
  User as UserIcon, 
  LogOut, 
  Menu, 
  X, 
  LayoutDashboard,
  ShieldAlert
} from 'lucide-react';

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const { user, isAdmin, signOut } = useAuth();

  const navLinks = [
    { href: '/auctions', label: 'Live Auctions', icon: Gavel, badge: 'Live' },
    { href: '/cars', label: 'Browse Cars', icon: Car },
    { href: '/compare', label: 'Compare', icon: Scale },
    { href: '/car-inspection', label: 'Autofy Inspection', icon: ShieldCheck },
    { href: '/wishlist', label: 'Saved', icon: Heart },
  ];

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname.startsWith(href);
  };

  return (
    <div className="sticky top-3 z-50 px-3 sm:px-6 mb-3">
    <header className="site-header mx-auto max-w-[1680px] rounded-2xl">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Brand Logo */}
          <Link href="/" className="flex items-center gap-3 group whitespace-nowrap shrink-0">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#86e0bc] to-amber-500 flex items-center justify-center text-white shadow-[0_3px_0_#2f8f6e,0_8px_16px_rgba(134,224,188,.35)] group-hover:-translate-y-0.5 transition-transform">
              <Car className="w-6 h-6 stroke-[2.2]" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-display text-xl font-extrabold text-[#f0f5f0] tracking-tight">CarMandi</span>
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-orange-100 text-orange-700 border border-orange-200 uppercase tracking-widest">
                  Live
                </span>
              </div>
              <p className="text-[11px] font-medium text-slate-500 -mt-0.5 tracking-wide hidden xl:block">
                Verified Auctions & Classifieds
              </p>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-0.5 lg:gap-1">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const active = isActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? 'page' : undefined}
                  className={`site-nav-link flex items-center gap-1.5 whitespace-nowrap px-3 py-2 rounded-lg text-sm font-semibold transition-all duration-150 ${
                    active
                      ? 'well text-[#f0f5f0]'
                      : 'hover:bg-slate-900/5'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${active ? 'text-orange-500' : 'text-slate-400'}`} />
                  <span>{link.label}</span>
                  {link.badge && (
                    <span className="ml-1 px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-orange-500 text-white animate-pulse">
                      {link.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Right Action Buttons */}
          <div className="hidden md:flex items-center gap-2 whitespace-nowrap">
            {user ? (
              <div className="flex items-center gap-2">
                <NotificationsBadge />

                {/* Role-Based Links */}
                {isAdmin && (
                  <Link
                    href="/admin"
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100 text-xs font-bold transition"
                  >
                    <ShieldAlert className="w-3.5 h-3.5 text-rose-500" />
                    <span>Admin</span>
                  </Link>
                )}

                <Link
                  href="/dashboard"
                  className="btn-3d btn-3d-white !py-1.5 !px-3 !text-xs"
                >
                  <LayoutDashboard className="w-3.5 h-3.5 text-orange-500" />
                  <span className="max-w-[120px] truncate">{user.name || 'Dashboard'}</span>
                </Link>

                <button
                  onClick={() => signOut()}
                  title="Sign Out"
                  aria-label="Sign Out"
                  className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-900/5 transition"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  href="/login"
                  className="site-auth-link px-3.5 py-2 text-sm font-semibold transition"
                >
                  Sign In
                </Link>
                <Link
                  href="/signup"
                  className="btn-3d btn-3d-white !py-2 !px-4"
                >
                  Sign Up
                </Link>
              </div>
            )}

            {/* Sell Car CTA */}
            <Link
              href="/sell-your-car"
              className="btn-3d btn-3d-orange !py-2 !px-4"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Sell Car</span>
            </Link>
          </div>

          {/* Mobile Hamburger Button */}
          <div className="flex md:hidden items-center gap-2">
            {user && <NotificationsBadge />}
            <button
              onClick={() => setOpen(!open)}
              className="p-2 text-slate-600 hover:text-slate-900 rounded-lg focus:outline-none"
              aria-label="Toggle Navigation Menu"
            >
              {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Drawer */}
      {open && (
        <div className="md:hidden border-t border-slate-200 px-4 pt-3 pb-6 space-y-3 animate-fade-in-up">
          <nav className="space-y-1">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const active = isActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className={`flex items-center justify-between px-3.5 py-2.5 rounded-lg text-sm font-semibold ${
                    active ? 'well text-[#f0f5f0] font-bold' : 'text-slate-700 hover:bg-slate-900/5'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon className="w-4 h-4 text-slate-400" />
                    <span>{link.label}</span>
                  </div>
                  {link.badge && (
                    <span className="px-1.5 py-0.5 text-[10px] font-bold bg-orange-500 text-white rounded-full">
                      {link.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="pt-3 border-t border-slate-200 space-y-2">
            {user ? (
              <>
                <Link
                  href="/dashboard"
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-2 px-3.5 py-2.5 rounded-lg text-sm font-bold text-slate-800 bg-slate-900/5 hover:bg-slate-900/10"
                >
                  <LayoutDashboard className="w-4 h-4 text-orange-500" />
                  <span>My Dashboard & Garage</span>
                </Link>
                {isAdmin && (
                  <Link
                    href="/admin"
                    onClick={() => setOpen(false)}
                    className="flex items-center gap-2 px-3.5 py-2.5 rounded-lg text-sm font-bold text-rose-700 bg-rose-50 hover:bg-rose-100"
                  >
                    <ShieldAlert className="w-4 h-4" />
                    <span>Admin Control Center</span>
                  </Link>
                )}
                <button
                  onClick={() => {
                    signOut();
                    setOpen(false);
                  }}
                  className="w-full flex items-center gap-2 px-3.5 py-2.5 rounded-lg text-sm font-semibold text-rose-600 hover:bg-rose-50 text-left"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Sign Out</span>
                </button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link
                  href="/login"
                  onClick={() => setOpen(false)}
                  className="btn-3d btn-3d-white !py-2.5"
                >
                  Sign In
                </Link>
                <Link
                  href="/signup"
                  onClick={() => setOpen(false)}
                  className="btn-3d !py-2.5"
                >
                  Sign Up
                </Link>
              </div>
            )}

            <Link
              href="/sell-your-car"
              onClick={() => setOpen(false)}
              className="btn-3d btn-3d-orange w-full"
            >
              <PlusCircle className="w-4 h-4" />
              <span>List Your Car for Auction</span>
            </Link>
          </div>
        </div>
      )}
    </header>
    </div>
  );
}
