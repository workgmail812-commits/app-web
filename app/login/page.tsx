'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { signIn } from '@/lib/services/authService';
import { useAuth } from '@/lib/context/AuthContext';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

export default function LoginPage() {
  const router = useRouter();
  const { refreshProfile } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please provide both email and password.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const profile = await signIn(email, password);
      await refreshProfile();

      if (profile.role === 'admin') {
        router.push('/admin/dashboard');
      } else if (profile.role === 'organizer') {
        router.push('/organizer/dashboard');
      } else {
        router.push('/home');
      }
    } catch (err: any) {
      console.error('Login error:', err);
      if (err?.code === 'auth/invalid-credential' || err?.code === 'auth/user-not-found' || err?.code === 'auth/wrong-password') {
        setError('Invalid email or password. Please try again.');
      } else if (err?.message) {
        setError(err.message);
      } else {
        setError('Login failed. Please check your network and credentials.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex flex-col items-center justify-center px-container-margin-mobile md:px-container-margin-desktop py-12 relative overflow-hidden">
      {/* Decorative Brand Glows */}
      <div className="absolute top-[-10%] left-[-10%] w-[45vw] h-[45vw] rounded-full bg-primary-container/15 blur-[120px] -z-10 pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40vw] h-[40vw] rounded-full bg-tertiary-fixed-dim/20 blur-[100px] -z-10 pointer-events-none" />

      <div className="w-full max-w-md bg-surface-container-lowest/90 backdrop-blur-xl p-8 sm:p-10 rounded-3xl border border-outline-variant/40 shadow-[0px_12px_32px_rgba(15,23,42,0.1)]">
        {/* Header */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 mb-4 group">
            <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-on-primary shadow-sm group-hover:scale-105 transition-transform">
              <span className="material-symbols-outlined text-2xl fill-1">confirmation_number</span>
            </div>
            <span className="font-extrabold text-xl tracking-tight text-primary font-heading">
              TicketWala<span className="text-tertiary-container">PK</span>
            </span>
          </Link>

          <h1 className="text-2xl font-extrabold text-on-surface font-heading">Welcome Back</h1>
          <p className="text-xs text-on-surface-variant mt-1">
            Log in to manage your tickets and discovered events
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium flex items-center gap-2">
            <span className="material-symbols-outlined text-base shrink-0">error</span>
            <span>{error}</span>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleLogin} className="flex flex-col gap-4">
          <Input
            label="Email Address"
            type="email"
            placeholder="name@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            leftIcon={<span className="material-symbols-outlined text-lg">mail</span>}
          />

          <Input
            label="Password"
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            leftIcon={<span className="material-symbols-outlined text-lg">lock</span>}
          />

          <div className="flex items-center justify-between text-xs mt-1">
            <label className="flex items-center gap-2 text-on-surface-variant cursor-pointer">
              <input type="checkbox" className="rounded border-outline-variant text-primary focus:ring-primary/20" />
              <span>Remember me</span>
            </label>
            <a href="#" className="font-semibold text-primary hover:underline">
              Forgot password?
            </a>
          </div>

          <Button
            type="submit"
            size="lg"
            isLoading={loading}
            className="w-full mt-2"
          >
            Sign In
          </Button>
        </form>

        {/* Footer Link */}
        <div className="mt-8 pt-6 border-t border-surface-variant text-center">
          <p className="text-xs text-on-surface-variant">
            Don’t have an account?{' '}
            <Link href="/signup" className="font-bold text-primary hover:underline">
              Sign Up
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
