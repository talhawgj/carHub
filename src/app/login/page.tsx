'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { AuthShell } from '@/components/ui/AuthShell';
import { useAuth } from '@/lib/authContext';
import { Car, Mail, Lock, ArrowRight, Eye, EyeOff, Sparkles } from 'lucide-react';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { user, signIn, resendConfirmation } = useAuth();
  const [needsConfirm, setNeedsConfirm] = useState(false);
  const [info, setInfo] = useState('');
  const router = useRouter();

  useEffect(() => {
    if (user) {
      router.push('/dashboard');
    }
  }, [user, router]);

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfo('');
    setNeedsConfirm(false);
    setLoading(true);

    try {
      await signIn(email, password);
      router.push('/dashboard');
    } catch (err: any) {
      if (/not confirmed/i.test(err?.message || '')) {
        setNeedsConfirm(true);
        setError('Please confirm your email first — check your inbox for the confirmation link.');
      } else {
        setError(err.message || 'Invalid email or password');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setError('');
    try {
      await resendConfirmation(email);
      setInfo('Confirmation email sent. Check your inbox (and spam).');
    } catch (err: any) {
      setError(err.message || 'Could not resend confirmation email');
    }
  };

  const fillDemoAccount = () => {
    setEmail('buyer@example.com');
    setPassword('Password@123');
  };

  return (
    <AuthShell>
          
          {/* Brand header */}
          <div className="text-center space-y-2">
            <Link href="/" className="inline-flex items-center gap-2">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[var(--mint)] to-amber-500 flex items-center justify-center text-white shadow-md">
                <Car className="w-6 h-6 stroke-[2.2]" />
              </div>
              <span className="text-2xl font-black text-slate-900 tracking-tight">CarMandi</span>
            </Link>
            <h1 className="text-xl font-black text-slate-900">Welcome Back</h1>
            <p className="text-xs text-slate-500">Sign in to participate in auctions and manage your garage</p>
          </div>

          {error && (
            <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs font-bold">
              {error}
              {needsConfirm && (
                <button type="button" onClick={handleResend} className="block mt-2 underline">
                  Resend confirmation email
                </button>
              )}
            </div>
          )}
          {info && (
            <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-700 text-xs font-bold">
              {info}
            </div>
          )}

          {(
            <form onSubmit={handleEmailSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    placeholder="user@example.com"
                    className="form-input !pl-10 font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    placeholder="••••••••••••"
                    className="form-input !pl-10 !pr-10 font-bold"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-3d btn-3d-orange w-full"
              >
                {loading ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <span>Sign In</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          )}

          {/* Demo account quick fill */}
          {process.env.NODE_ENV !== 'production' && (
          <div className="text-center pt-2">
            <button
              type="button"
              onClick={fillDemoAccount}
              className="inline-flex items-center gap-1.5 text-[11px] font-bold text-orange-600 hover:text-orange-700"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Autofill Sample User Account</span>
            </button>
          </div>
          )}

          <div className="text-center pt-2 border-t border-slate-100 text-xs text-slate-500 space-y-1">
            <p>
              Don&apos;t have an account?{' '}
              <Link href="/signup" className="font-bold text-orange-600 hover:underline">
                Create Account
              </Link>
            </p>
            <p>
              Platform Administrator?{' '}
              <Link href="/admin-login" className="font-bold text-slate-800 hover:underline">
                Admin Sign In
              </Link>
            </p>
          </div>

    </AuthShell>
  );
}
