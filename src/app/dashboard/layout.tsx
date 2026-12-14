'use client';

import { useState, useEffect, useRef } from 'react';
import { useScrollLock } from '@/hooks/useScrollLock';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '@/lib/authContext';
import Link from 'next/link';
import { 
  LayoutDashboard, 
  Car, 
  Gavel, 
  ShieldCheck, 
  Heart, 
  PlusCircle, 
  LogOut, 
  Menu, 
  X, 
  ExternalLink,
  ShieldAlert,
  ChevronRight,
  Sparkles,
  CreditCard,
  Settings
} from 'lucide-react';
import NotificationsBadge from '@/components/NotificationsBadge';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, loading, isAdmin, signOut } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const mainRef = useRef<HTMLElement>(null);

  useScrollLock(mobileOpen);

  // The content area is its own scroller, so the browser won't reset it on navigation.
  useEffect(() => {
    mainRef.current?.scrollTo({ top: 0 });
  }, [pathname]);

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  const handleLogout = async () => {
    try {
      await signOut();
      router.push('/login');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-dvh bg-slate-900 text-white">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-10 w-10 border-4 border-orange-500 border-t-transparent" />
          <p className="text-slate-400 text-xs font-bold mt-4">Loading Dashboard...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  const navItems = [
    { href: '/dashboard', label: 'Overview', icon: LayoutDashboard },
    { href: '/dashboard/garage', label: 'My Listings', icon: Car },
    { href: '/dashboard/bids', label: 'My Bids', icon: Gavel },
    { href: '/dashboard/inspections', label: 'My Inspections', icon: ShieldCheck },
    { href: '/dashboard/payments', label: 'Payments', icon: CreditCard },
    { href: '/dashboard/settings', label: 'Settings', icon: Settings },
    { href: '/wishlist', label: 'Saved Wishlist', icon: Heart },
  ];

  return (
    <div className="dashboard-shell flex h-dvh overflow-hidden font-sans text-slate-800">
      
      {/* Desktop Sidebar */}
      <aside
        className={`${
          sidebarOpen ? 'w-64' : 'w-20'
        } dashboard-sidebar text-white transition-all duration-300 flex flex-col z-30 hidden md:flex md:my-3 md:ml-3 rounded-3xl shadow-[0_6px_0_#04141a,0_24px_48px_rgba(0,0,0,.35)]`}
      >
        {/* Brand header */}
        <div className="h-16 flex items-center px-4 border-b border-white/10 justify-between">
          <Link href="/" className="flex items-center gap-3 overflow-hidden">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-orange-500 to-amber-500 flex items-center justify-center flex-shrink-0 text-white shadow-md">
              <Car className="w-5 h-5 stroke-[2.2]" />
            </div>
            {sidebarOpen && (
              <div className="truncate">
                <h1 className="font-black text-sm tracking-tight text-white">CarMandi</h1>
                <p className="text-[10px] text-orange-400 font-bold uppercase tracking-wider">
                  User Workspace
                </p>
              </div>
            )}
          </Link>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 p-3 space-y-1.5 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all ${
                  active
                    ? 'bg-orange-500 text-white shadow-[0_3px_0_#2f8f6e,0_8px_14px_rgba(134,224,188,.3)] -translate-y-0.5'
                    : 'text-[#b8ccc9] hover:text-white hover:bg-white/10'
                }`}
                title={item.label}
              >
                <Icon className="w-4 h-4 flex-shrink-0" />
                {sidebarOpen && <span className="truncate">{item.label}</span>}
              </Link>
            );
          })}

          {isAdmin && (
            <Link
              href="/admin"
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold text-red-300 bg-red-500/15 hover:bg-red-500/25 border border-red-500/20 transition-all mt-4"
              title="Admin Portal"
            >
              <ShieldAlert className="w-4 h-4 text-red-400 flex-shrink-0" />
              {sidebarOpen && <span>Admin Command</span>}
            </Link>
          )}
        </nav>

        {/* Sell Car Quick Action */}
        <div className="p-3">
          <Link
            href="/sell-your-car"
            className={`btn-3d btn-3d-orange w-full ${!sidebarOpen ? '!px-0' : ''}`}
          >
            <PlusCircle className="w-4 h-4" />
            {sidebarOpen && <span>+ List New Car</span>}
          </Link>
        </div>

        {/* Footer info & Logout */}
        <div className="p-3 border-t border-white/10 space-y-2">
          {sidebarOpen && (
            <div className="px-3 py-2 bg-white/5 rounded-xl border border-white/5">
              <p className="text-[10px] text-slate-400 uppercase font-bold">Signed in as</p>
              <p className="text-xs font-bold text-white truncate">{user.name || user.email}</p>
            </div>
          )}

          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-bold text-rose-300 hover:bg-rose-500/10 transition"
          >
            <LogOut className="w-4 h-4 flex-shrink-0" />
            {sidebarOpen && <span>Sign Out</span>}
          </button>
        </div>
      </aside>

      {/* Main Container */}
      <div className="flex-1 flex flex-col overflow-hidden">
        
        {/* Top Header */}
        <header className="slab !rounded-2xl mx-3 mt-3 h-16 px-3 sm:px-5 lg:px-6 flex items-center justify-between z-20">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="hidden md:flex p-2 text-slate-500 hover:text-slate-900 rounded-lg hover:bg-slate-100"
              aria-label="Toggle Sidebar"
            >
              <Menu className="w-5 h-5" />
            </button>

            <button
              onClick={() => setMobileOpen(true)}
              className="md:hidden p-2 text-slate-500 hover:text-slate-900 rounded-lg hover:bg-slate-100"
              aria-label="Open Mobile Menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            <span className="text-xs font-bold text-slate-500 hidden sm:inline">
              Welcome back, <strong className="text-slate-800">{user.name}</strong>
            </span>
          </div>

          <div className="flex items-center gap-3">
            <NotificationsBadge />

            <Link
              href="/"
              className="text-xs font-bold text-slate-600 hover:text-orange-600 flex items-center gap-1 well hover:bg-white px-3 py-1.5 transition"
              aria-label="Marketplace"
            >
              <span className="hidden sm:inline">Marketplace</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>

            <div className="h-4 w-px bg-slate-200 hidden sm:block" />

            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#0d2c33] to-blue-700 text-white flex items-center justify-center font-bold text-xs shadow-sm">
                {(user.name || 'U')[0].toUpperCase()}
              </div>
              <span className="text-xs font-bold text-slate-800 hidden sm:inline">
                {user.name}
              </span>
            </div>
          </div>
        </header>

        {/* Content Viewport */}
        <main ref={mainRef} className="dashboard-main flex-1 min-h-0 overflow-y-auto overscroll-contain p-4 pb-28 sm:p-8 md:pb-10 lg:p-10">
          {children}
        </main>

      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex md:hidden" onClick={() => setMobileOpen(false)}>
          <div className="w-72 bg-[#0d2c33] text-white h-dvh overflow-y-auto overscroll-contain p-4 flex flex-col justify-between gap-6" onClick={(e) => e.stopPropagation()}>
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-4">
                <span className="font-bold text-sm">CarMandi Workspace</span>
                <button onClick={() => setMobileOpen(false)} className="p-1 text-slate-400">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <nav className="space-y-1.5">
                {navItems.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold text-[#b8ccc9] hover:bg-white/10"
                  >
                    <item.icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </Link>
                ))}
                {isAdmin && (
                  <Link
                    href="/admin"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold text-red-300 bg-red-500/20"
                  >
                    <ShieldAlert className="w-4 h-4 text-red-400" />
                    <span>Admin Control</span>
                  </Link>
                )}
              </nav>
            </div>

            <div className="space-y-2">
              <Link
                href="/sell-your-car"
                onClick={() => setMobileOpen(false)}
                className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-orange-600 text-white font-bold text-xs"
              >
                <PlusCircle className="w-4 h-4" />
                <span>+ List New Car</span>
              </Link>
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold text-rose-400 hover:bg-rose-500/10"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        </div>
      )}


      {/* Mobile bottom tab bar */}
      <nav
        aria-label="Dashboard"
        className="md:hidden fixed bottom-[max(0.75rem,env(safe-area-inset-bottom))] inset-x-3 z-40 slab !rounded-2xl !shadow-[0_5px_0_#cdd7e8,0_16px_32px_rgba(0,0,0,.25)] flex justify-around p-1.5"
      >
        {[navItems[0], navItems[1], navItems[2], navItems[3]].map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? 'page' : undefined}
              className={`flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl text-[10px] font-bold transition ${
                active ? 'bg-orange-500 text-white shadow-[0_3px_0_#2f8f6e] -translate-y-1' : 'text-slate-500'
              }`}
            >
              <item.icon className="w-5 h-5" />
              <span>{item.label.split(' ')[0] === 'My' ? item.label.split(' ')[1] : item.label.split(' ')[0]}</span>
            </Link>
          );
        })}
        <button
          onClick={() => setMobileOpen(true)}
          className="flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl text-[10px] font-bold text-slate-500"
          aria-label="More"
        >
          <Menu className="w-5 h-5" />
          <span>More</span>
        </button>
      </nav>
    </div>
  );
}
