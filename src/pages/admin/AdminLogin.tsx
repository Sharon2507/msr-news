
import { useState } from 'react';
import type { FormEvent } from 'react';

import {
  ShieldCheck,
  Settings,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldAlert,
} from 'lucide-react';

import { useApp } from '../../context';

export function AdminLoginPage() {
  const { adminLogin, navigate, showToast } = useApp();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password.trim()) {
      setError('Please enter your email and password.');
      return;
    }

    setLoading(true);

    const success = adminLogin(email, password);

    if (success) {
      showToast('Welcome to MSR NEWS Admin Panel!');
      navigate({ name: 'adminDashboard' });
      return;
    }

    setError('Invalid admin email or password.');
    setLoading(false);
  };

  return (
    <main className="relative min-h-screen w-full overflow-x-hidden bg-[#00132F]">

      {/* FIXED BACKGROUND */}
      <div
        className="fixed inset-0 z-0"
        style={{
          backgroundImage: "url('/images/admin-bg.png')",
          backgroundSize: '100% 100%',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
        }}
      />

      {/* RIGHT-SIDE LOGIN CONTENT */}
      <div className="pointer-events-none absolute inset-0 z-10">

        <section
          className="
            pointer-events-auto
            absolute
            right-4
            top-[56%]
            w-[480px]
            max-w-[calc(100vw-32px)]
            -translate-y-1/2
            sm:right-8
            lg:right-[4%]
          "
        >

          {/* LOGIN CARD */}
          <div className="rounded-[20px] border border-white/80 bg-white/95 px-7 py-3 shadow-[0_15px_50px_rgba(0,28,75,0.25)] backdrop-blur-md">

            {/* ADMIN ICON */}
            <div className="mb-2 flex items-center justify-center">
              <div className="relative flex h-[52px] w-[52px] items-center justify-center rounded-full bg-gradient-to-br from-[#EAF3FF] to-[#DCEAFF] text-[#082B70] shadow-inner">

                <ShieldCheck size={31} strokeWidth={2.1} />

                <div className="absolute -right-2 -top-1 flex h-7 w-7 items-center justify-center rounded-full border-[3px] border-white bg-[#D90012] text-white shadow-md">
                  <Settings size={14} strokeWidth={2.5} />
                </div>

              </div>
            </div>

            {/* HEADING */}
            <div className="mb-3 text-center">
              <h1 className="text-[25px] font-extrabold tracking-tight text-[#071F55]">
                Admin <span className="text-[#D90012]">Login</span>
              </h1>

              <div className="mx-auto mt-1.5 h-[3px] w-14 rounded-full bg-gradient-to-r from-[#0B347D] to-[#D90012]" />

              <p className="mt-2 text-[11px] text-slate-500">
                Sign in to access the MSR NEWS Admin Panel
              </p>
            </div>

            {/* LOGIN FORM */}
            <form onSubmit={handleLogin} className="space-y-3">

              {/* EMAIL */}
              <div>
                <label
                  htmlFor="admin-email"
                  className="mb-1.5 block text-xs font-semibold text-[#142B55]"
                >
                  Email Address
                </label>

                <div className="flex h-[44px] items-center rounded-xl border border-[#D5DFEF] bg-white px-3 transition-all focus-within:border-[#164A9B] focus-within:ring-2 focus-within:ring-blue-100">

                  <Mail
                    size={17}
                    className="shrink-0 text-[#092D75]"
                  />

                  <input
                    id="admin-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setError('');
                    }}
                    placeholder="Enter your email"
                    autoComplete="username"
                    className="h-full min-w-0 flex-1 bg-transparent px-3 text-[13px] text-slate-800 outline-none placeholder:text-slate-500"
                  />

                </div>
              </div>

              {/* PASSWORD */}
              <div>
                <label
                  htmlFor="admin-password"
                  className="mb-1.5 block text-xs font-semibold text-[#142B55]"
                >
                  Password
                </label>

                <div className="flex h-[44px] items-center rounded-xl border border-[#D5DFEF] bg-white px-3 transition-all focus-within:border-[#164A9B] focus-within:ring-2 focus-within:ring-blue-100">

                  <Lock
                    size={17}
                    className="shrink-0 text-[#092D75]"
                  />

                  <input
                    id="admin-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setError('');
                    }}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    className="h-full min-w-0 flex-1 bg-transparent px-3 text-[13px] text-slate-800 outline-none placeholder:text-slate-500"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="shrink-0 p-1 text-slate-500 transition hover:text-[#092D75]"
                    aria-label={
                      showPassword ? 'Hide password' : 'Show password'
                    }
                  >
                    {showPassword ? (
                      <EyeOff size={17} />
                    ) : (
                      <Eye size={17} />
                    )}
                  </button>

                </div>
              </div>

              {/* ERROR MESSAGE */}
              {error && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-2.5 text-xs text-red-700"
                >
                  <ShieldAlert size={16} className="mt-0.5 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {/* LOGIN BUTTON */}
              <button
                type="submit"
                disabled={loading}
                className="flex h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#E60000] to-[#B90000] text-sm font-bold text-white shadow-md shadow-red-700/20 transition-all duration-300 hover:-translate-y-0.5 hover:from-[#C90000] hover:to-[#980000] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? 'Signing in...' : 'Login'}
                <ArrowRight size={17} />
              </button>

            </form>

            {/* AUTHORIZED ACCESS */}
            <div className="mt-3 flex items-center gap-2">
              <div className="h-px flex-1 bg-[#D9E2F0]" />

              <p className="whitespace-nowrap text-[10px] font-medium text-slate-500">
                Only Authorized Personnel
              </p>

              <div className="h-px flex-1 bg-[#D9E2F0]" />
            </div>

            {/* BACK TO WEBSITE */}
            <button
              type="button"
              onClick={() => navigate({ name: 'home' })}
              className="mt-2.5 w-full text-center text-xs font-semibold text-[#153B79] transition hover:text-[#D90012]"
            >
              Back to Public Website
            </button>

          </div>

          {/* FOOTER */}
          <p className="mt-2 text-center text-[10px] font-medium text-white drop-shadow-md">
            © {new Date().getFullYear()} MSR NEWS 24x7. All Rights Reserved.
          </p>

        </section>
      </div>
    </main>
  );
}
