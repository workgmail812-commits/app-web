'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { signUpUser } from '@/lib/services/authService';
import { useAuth } from '@/lib/context/AuthContext';
import { UserRole } from '@/types/user';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { MOCK_PAKISTAN_CITIES } from '@/lib/mockData';

export default function SignupPage() {
  const router = useRouter();
  const { refreshProfile } = useAuth();

  const [role, setRole] = useState<UserRole>('attendee');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [city, setCity] = useState('Lahore');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName || !email || !password) {
      setError('Please fill in all required fields.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const profile = await signUpUser(email, password, fullName, role, city);
      await refreshProfile();

      if (role === 'organizer') {
        router.push('/organizer/dashboard');
      } else {
        router.push('/home');
      }
    } catch (err: any) {
      console.error('Signup error:', err);
      if (err?.code === 'auth/email-already-in-use') {
        setError('This email address is already registered. Please log in.');
      } else if (err?.message) {
        setError(err.message);
      } else {
        setError('Registration failed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-container-margin-mobile md:px-container-margin-desktop py-12 relative overflow-hidden">
      {/* Glow effects */}
      <div className="absolute top-[-10%] left-[-10%] w-[50vw] h-[50vw] rounded-full bg-primary-container/15 blur-[120px] -z-10 pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40vw] h-[40vw] rounded-full bg-tertiary-fixed-dim/20 blur-[100px] -z-10 pointer-events-none" />

      <div className="w-full max-w-2xl bg-surface-container-lowest/90 backdrop-blur-xl p-8 sm:p-12 rounded-3xl border border-outline-variant/40 shadow-[0px_12px_32px_rgba(15,23,42,0.1)]">
        {/* Onboarding Header */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 mb-3 group">
            <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center text-on-primary shadow-sm">
              <span className="material-symbols-outlined text-xl fill-1">confirmation_number</span>
            </div>
            <span className="font-extrabold text-xl tracking-tight text-primary font-heading">
              TicketWala<span className="text-tertiary-container">PK</span>
            </span>
          </Link>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-on-surface font-heading">
            Create Your Account
          </h1>
          <p className="text-xs sm:text-sm text-on-surface-variant mt-1">
            Choose how you plan to use TicketWala Pakistan
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium flex items-center gap-2">
            <span className="material-symbols-outlined text-base shrink-0">error</span>
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSignup} className="flex flex-col gap-6">
          {/* Step 1: Role Selection Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Attendee Option */}
            <div
              onClick={() => setRole('attendee')}
              className={`cursor-pointer rounded-2xl p-5 border-2 transition-all relative flex flex-col justify-between ${
                role === 'attendee'
                  ? 'border-primary bg-primary/5 shadow-md shadow-primary/10'
                  : 'border-outline-variant/40 bg-surface-container-lowest hover:border-primary/40'
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <div className="w-12 h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                  <span className="material-symbols-outlined text-2xl fill-1">celebration</span>
                </div>
                {role === 'attendee' && (
                  <div className="w-6 h-6 rounded-full bg-primary text-on-primary flex items-center justify-center">
                    <span className="material-symbols-outlined text-sm">check</span>
                  </div>
                )}
              </div>
              <h3 className="font-bold text-sm text-on-surface">ATTENDEE</h3>
              <p className="text-xs text-on-surface-variant mt-1 leading-relaxed">
                Discover events across Pakistan, buy tickets, and access digital passes.
              </p>
            </div>

            {/* Organizer Option */}
            <div
              onClick={() => setRole('organizer')}
              className={`cursor-pointer rounded-2xl p-5 border-2 transition-all relative flex flex-col justify-between ${
                role === 'organizer'
                  ? 'border-primary bg-primary/5 shadow-md shadow-primary/10'
                  : 'border-outline-variant/40 bg-surface-container-lowest hover:border-primary/40'
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <div className="w-12 h-12 rounded-xl bg-tertiary-container/10 text-tertiary-container flex items-center justify-center">
                  <span className="material-symbols-outlined text-2xl fill-1">storefront</span>
                </div>
                {role === 'organizer' && (
                  <div className="w-6 h-6 rounded-full bg-primary text-on-primary flex items-center justify-center">
                    <span className="material-symbols-outlined text-sm">check</span>
                  </div>
                )}
              </div>
              <h3 className="font-bold text-sm text-on-surface">EVENT ORGANIZER</h3>
              <p className="text-xs text-on-surface-variant mt-1 leading-relaxed">
                Host concerts & expos, manage ticket inventory in PKR, and scan passes.
              </p>
            </div>
          </div>

          {/* Step 2: Form Inputs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-2">
            <Input
              label="Full Name"
              placeholder="e.g. Ali Ahmed"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
              leftIcon={<span className="material-symbols-outlined text-lg">person</span>}
            />

            <Input
              label="Email Address"
              type="email"
              placeholder="ali@example.pk"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              leftIcon={<span className="material-symbols-outlined text-lg">mail</span>}
            />

            <Input
              label="Password (min 6 chars)"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              leftIcon={<span className="material-symbols-outlined text-lg">lock</span>}
            />

            <Input
              label="Confirm Password"
              type="password"
              placeholder="••••••••"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              leftIcon={<span className="material-symbols-outlined text-lg">lock_reset</span>}
            />

            <div className="sm:col-span-2">
              <Select
                label="Primary Pakistani City"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                leftIcon={<span className="material-symbols-outlined text-lg">location_city</span>}
              >
                {MOCK_PAKISTAN_CITIES.filter(c => c !== 'All Cities').map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </Select>
            </div>
          </div>

          <Button
            type="submit"
            size="lg"
            isLoading={loading}
            className="w-full mt-2"
          >
            Create {role === 'organizer' ? 'Organizer' : 'Attendee'} Account
          </Button>
        </form>

        <div className="mt-8 pt-6 border-t border-surface-variant text-center">
          <p className="text-xs text-on-surface-variant">
            Already have an account?{' '}
            <Link href="/login" className="font-bold text-primary hover:underline">
              Log In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
