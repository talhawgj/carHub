'use client';

import { useState, useEffect, useRef } from 'react';
import { useScrollLock } from '@/hooks/useScrollLock';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '@/lib/authContext';
import Link from 'next/link';
import { 
  LayoutDashboard, 
  ClipboardCheck, 
  Gavel, 
  Users, 
  MessageSquare, 
  Car, 
  LogOut, 
  Menu, 
  X, 
  ExternalLink,
  ShieldAlert,
  ChevronRight,
  Palette
} from 'lucide-react';

export default function AdminLayout({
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
    if (!loading && (!user || !isAdmin)) {
      router.push('/admin-login');
    }
  }, [user, loading, isAdmin, router]);

  const handleLogout = async () => {
    try {
      await signOut();
      router.push('/admin-login');
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-dvh bg-slate-900 text-white">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-10 w-10 border-4 border-orange-500 border-t-transparent" />
          <p className="text-slate-400 text-xs font-bold mt-4">Verifying Admin Credentials...</p>
        </div>
      </div>
    );
  }

  if (!user || !isAdmin) {
    return null;
  }

  const navItems = [
    { href: '/admin', label: 'Platform Overview', icon: LayoutDashboard },
    { href: '/admin/inspections', label: 'Inspection Queue', icon: ClipboardCheck },
    { href: '/admin/auctions', label: 'Auction Management', icon: Gavel },
    { href: '/admin/users', label: 'User Management', icon: Users },
    { href: '/admin/inquiries', label: 'Contact Inquiries', icon: MessageSquare },
    { href: '/admin/branding', label: 'Branding & Theme', icon: Palette },
    { href: '/auctions', label: 'Live Marketplace', icon: Car, external: true },
  ];

  return (
    <div className="dashboard-shell flex h-dvh overflow-hidden font-sans text-slate-800">
      
      {/* Desktop Sidebar */}
      <aside
        className={`${
          sidebarOpen ? 'w-64' : 'w-20'
        } dashboard-sidebar text-white transition-all duration-300 flex flex-col z-30 hidden md:flex md:my-3 md:ml-3 rounded-3xl shadow-[0_6px_0_var(--edge-navy),0_24px_48px_rgba(0,0,0,.35)]`}
      >
        {/* Header */}
        <div className="h-16 flex items-center px-4 border-b border-white/10 justify-between">
          <Link href="/admin" className="flex items-center gap-3 overflow-hidden">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-orange-500 to-amber-500 flex items-center justify-center flex-shrink-0 text-white shadow-md">
              <ShieldAlert className="w-5 h-5 stroke-[2.2]" />
            </div>
            {sidebarOpen && (
              <div className="truncate">
                <h1 className="font-black text-sm tracking-tight text-white">CarMandi Admin</h1>
                <p className="text-[10px] text-orange-400 font-bold uppercase tracking-wider">
                  Command Center
                </p>
              </div>
            )}
          </Link>
        </div>

        {/* Navigation */}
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
                    ? 'bg-orange-500 text-white shadow-[0_3px_0_var(--edge-orange),0_8px_14px_rgb(var(--accent-rgb) / .3)] -translate-y-0.5'
                    : 'text-slate-400 hover:text-white hover:bg-white/10'
                }`}
                title={item.label}
              >
                <Icon className="w-4 h-4 flex-shrink-0" />
                {sidebarOpen && <span className="truncate">{item.label}</span>}
                {sidebarOpen && item.external && (
                  <ExternalLink className="w-3 h-3 ml-auto opacity-50" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="p-3 border-t border-white/10 space-y-2">
          {sidebarOpen && (
            <div className="px-3 py-2 bg-white/5 rounded-xl border border-white/5">
              <p className="text-[10px] text-slate-400 uppercase font-bold">Admin Account</p>
              <p className="text-xs font-bold text-white truncate">{user.email}</p>
            </div>
          )}

          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold text-rose-400 hover:bg-rose-500/10 transition"
          >
            <LogOut className="w-4 h-4 flex-shrink-0" />
            {sidebarOpen && <span>Sign Out</span>}
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        
        {/* Top Navbar */}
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
              Autofy Inspection & Auction Governance Portal
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="text-xs font-bold text-slate-600 hover:text-orange-600 flex items-center gap-1 well hover:bg-white px-3 py-1.5 transition"
            >
              <span>View Marketplace</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>

            <div className="h-4 w-px bg-slate-200" />

            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-orange-500 text-white flex items-center justify-center font-bold text-xs shadow-sm">
                {(user.name || user.email || 'A')[0].toUpperCase()}
              </div>
              <span className="text-xs font-bold text-slate-800 hidden sm:inline">
                {user.name || 'Administrator'}
              </span>
            </div>
          </div>
        </header>

        {/* Page Content Body */}
        <main ref={mainRef} className="dashboard-main flex-1 min-h-0 overflow-y-auto overscroll-contain p-4 pb-28 sm:p-8 md:pb-10 lg:p-10">
          {children}
        </main>

      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex md:hidden" onClick={() => setMobileOpen(false)}>
          <div className="w-72 bg-[var(--surface-2)] text-white h-dvh overflow-y-auto overscroll-contain p-4 flex flex-col justify-between gap-6" onClick={(e) => e.stopPropagation()}>
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-4">
                <span className="font-bold text-sm">CarMandi Admin</span>
                <button onClick={() => setMobileOpen(false)} className="p-1 text-slate-400">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <nav className="space-y-1.5">
                {navItems.filter(item => !item.external).map((item) => (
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
              </nav>
            </div>

            <button
              onClick={handleLogout}
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold text-rose-400 hover:bg-rose-500/10"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
