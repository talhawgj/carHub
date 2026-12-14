'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { AuthShell } from '@/components/ui/AuthShell';
import { useAuth } from '@/lib/authContext';
import { PasswordInput } from '@/components/ui/PasswordInput';
import { Car, Mail, Lock, User, CheckCircle2, ArrowRight } from 'lucide-react';

export default function SignupPage() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [awaitingConfirm, setAwaitingConfirm] = useState(false);

  const { user, signUpWithEmail, resendConfirmation } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (user) {
      router.push('/dashboard');
    }
  }, [user, router]);

  const handleEmailSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const signedIn = await signUpWithEmail(email, password, fullName);
      if (signedIn) {
        setSuccess(true);
        setTimeout(() => router.push('/dashboard'), 1500);
      } else {
        setAwaitingConfirm(true);
      }
    } catch (err: any) {
      setError(err.message || 'Account registration failed');
    } finally {
      setLoading(false);
    }
  };

  if (awaitingConfirm) {
    return (
      <div className="min-h-dvh flex items-center justify-center bg-slate-50 px-4 py-12">
        <div className="w-full max-w-md bg-white rounded-3xl p-8 border border-slate-200 text-center shadow-xl space-y-4">
          <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
            <Mail className="w-7 h-7" />
          </div>
          <h2 className="text-xl font-black text-slate-900">Check your email</h2>
          <p className="text-xs text-slate-500">
            We sent a confirmation link to <strong>{email}</strong>. Confirm it, then sign in.
          </p>
          <button
            type="button"
            onClick={() => resendConfirmation(email).catch((err) => setError(err.message))}
            className="text-xs font-bold text-orange-600 hover:underline"
          >
            Resend email
          </button>
          <div>
            <Link href="/login" className="btn-3d btn-3d-orange w-full">Go to Sign In</Link>
          </div>
        </div>
      </div>
    );
  }

  if (success) {
    return (
      <div className="min-h-dvh flex items-center justify-center bg-slate-50 px-4 py-12">
        <div className="w-full max-w-md bg-white rounded-3xl p-8 border border-slate-200 text-center shadow-xl space-y-4">
          <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8 stroke-[2.5]" />
          </div>
          <h2 className="text-xl font-black text-slate-900">Account Created Successfully!</h2>
          <p className="text-xs text-slate-500">Redirecting to your dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <AuthShell>
          
          {/* Header */}
          <div className="text-center space-y-2">
            <Link href="/" className="inline-flex items-center gap-2">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[var(--mint)] to-amber-500 flex items-center justify-center text-white shadow-md">
                <Car className="w-6 h-6 stroke-[2.2]" />
              </div>
              <span className="text-2xl font-black text-slate-900 tracking-tight">CarMandi</span>
            </Link>
            <h1 className="text-xl font-black text-slate-900">Create Account</h1>
            <p className="text-xs text-slate-500">
              Join Pakistan&apos;s verified car bidding & marketplace community
            </p>
          </div>

          {error && (
            <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs font-bold">
              {error}
            </div>
          )}

          {(
            <form onSubmit={handleEmailSignup} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Full Name</label>
                <div className="relative">
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                    placeholder="Muhammad Ali"
                    className="form-input !pl-10 font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    placeholder="ali@example.com"
                    className="form-input !pl-10 font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 z-10" />
                  <PasswordInput
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    minLength={6}
                    placeholder="At least 6 characters"
                    className="form-input !pl-10 font-bold"
                  />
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
                    <span>Create Free Account</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          )}

          <div className="text-center pt-2 border-t border-slate-100 text-xs text-slate-500">
            Already have an account?{' '}
            <Link href="/login" className="font-bold text-orange-600 hover:underline">
              Sign In
            </Link>
          </div>

    </AuthShell>
  );
}
