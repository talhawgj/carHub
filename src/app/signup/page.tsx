'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { AuthShell } from '@/components/ui/AuthShell';
import { useAuth } from '@/lib/authContext';
import { Car, Mail, Lock, User, Phone, CheckCircle2, ArrowRight } from 'lucide-react';

export default function SignupPage() {
  const [tab, setTab] = useState<'email' | 'phone'>('email');

  // Email form states
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'buyer' | 'seller'>('buyer');

  // Phone states
  const [phone, setPhone] = useState('');
  const [cnic, setCnic] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const { user, signUpWithEmail, signUp, verifyPhoneOtp } = useAuth();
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
      await signUpWithEmail(email, password, fullName, role);
      setSuccess(true);
      setTimeout(() => {
        router.push('/dashboard');
      }, 1500);
    } catch (err: any) {
      setError(err.message || 'Account registration failed');
    } finally {
      setLoading(false);
    }
  };

  const handlePhoneSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (!otpSent) {
        await signUp(phone, fullName, cnic.replace(/\D/g, ''));
        setOtpSent(true);
      } else {
        await verifyPhoneOtp(phone, otp);
        setSuccess(true);
        setTimeout(() => {
          router.push('/dashboard');
        }, 1500);
      }
    } catch (err: any) {
      setError(err.message || 'Phone verification failed');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4 py-12">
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
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#e8612c] to-amber-500 flex items-center justify-center text-white shadow-md">
                <Car className="w-6 h-6 stroke-[2.2]" />
              </div>
              <span className="text-2xl font-black text-slate-900 tracking-tight">CarMandi</span>
            </Link>
            <h1 className="text-xl font-black text-slate-900">Create Account</h1>
            <p className="text-xs text-slate-500">
              Join Pakistan&apos;s verified car bidding & marketplace community
            </p>
          </div>

          {/* Method Tabs */}
          <div className="flex well p-1">
            <button
              type="button"
              onClick={() => { setTab('email'); setError(''); }}
              className={`flex-1 py-2 rounded-lg text-xs font-bold transition ${
                tab === 'email' ? 'bg-white text-slate-900 shadow-[0_2px_0_#cdd7e8]' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              Email & Password
            </button>
            <button
              type="button"
              onClick={() => { setTab('phone'); setError(''); }}
              className={`flex-1 py-2 rounded-lg text-xs font-bold transition ${
                tab === 'phone' ? 'bg-white text-slate-900 shadow-[0_2px_0_#cdd7e8]' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              Phone SMS OTP
            </button>
          </div>

          {error && (
            <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs font-bold">
              {error}
            </div>
          )}

          {tab === 'email' ? (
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
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    minLength={6}
                    placeholder="At least 6 characters"
                    className="form-input !pl-10 font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">I primarily want to:</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setRole('buyer')}
                    className={`py-2 rounded-xl text-xs font-bold border transition ${
                      role === 'buyer'
                        ? 'border-orange-500 bg-orange-50/50 text-orange-600'
                        : 'border-slate-200 text-slate-600'
                    }`}
                  >
                    Buy & Bid on Cars
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole('seller')}
                    className={`py-2 rounded-xl text-xs font-bold border transition ${
                      role === 'seller'
                        ? 'border-orange-500 bg-orange-50/50 text-orange-600'
                        : 'border-slate-200 text-slate-600'
                    }`}
                  >
                    Sell My Vehicle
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
                    <span>Create Free Account</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          ) : (
            <form onSubmit={handlePhoneSignup} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Full Name</label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                  placeholder="Muhammad Ali"
                  className="form-input font-bold"
                />
              </div>

              {!otpSent ? (
                <>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">CNIC (13 digits)</label>
                    <input
                      type="text"
                      value={cnic}
                      onChange={(e) => setCnic(e.target.value)}
                      placeholder="35201-1234567-1"
                      className="form-input font-bold"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">Phone Number</label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      required
                      placeholder="+92 300 1234567"
                      className="form-input font-bold"
                    />
                  </div>
                </>
              ) : (
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">6-Digit Code</label>
                  <input
                    type="text"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    required
                    maxLength={6}
                    placeholder="123456"
                    className="form-input !text-center !text-lg !tracking-widest font-bold"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="btn-3d btn-3d-orange w-full"
              >
                {loading ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <span>{!otpSent ? 'Send Verification Code' : 'Verify & Complete'}</span>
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
