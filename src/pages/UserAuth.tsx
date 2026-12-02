
import React, { useState } from 'react';
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  LogIn,
  ArrowLeft,
} from 'lucide-react';

import { useApp } from '../context';
import { loadUsers, saveSession } from '../storage';

import {
  AuthShell,
  Field,
  FieldError,
  inputCls,
  authText,
} from './AuthShared';

export function UserLoginPage() {
  const { navigate, showToast, lang } = useApp();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState('');

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    setError('');

    const entered = identifier.trim();
    const normalized = entered.toLowerCase();

    if (!entered || !password) {
      setError('Please complete all fields.');
      return;
    }

    const users = loadUsers() || [];

    const user = users.find(
      (item: any) =>
        item.email?.trim().toLowerCase() === normalized ||
        item.mobile?.trim() === entered
    );

    if (!user) {
      setError('Account not found. Please register first.');
      return;
    }

    if (user.password !== password) {
      setError('Incorrect password.');
      return;
    }

    saveSession({
      type: 'user',
      id: user.id,
    });

    showToast?.(
      `${lang === 'te' ? 'స్వాగతం' : 'Welcome'}, ${user.fullName || 'User'}!`
    );

    navigate({ name: 'home' });
  };

  const googleDemo = () => {
    showToast?.(
      lang === 'te'
        ? 'Google సైన్ ఇన్ డెమో మాత్రమే.'
        : 'Google sign-in is a demo button.'
    );
  };

  const forgotPassword = () => {
    showToast?.(
      lang === 'te'
        ? 'పాస్‌వర్డ్ రీసెట్ సదుపాయం త్వరలో అందుబాటులో ఉంటుంది.'
        : 'Password reset is not available yet. Please contact MSR NEWS support.'
    );
  };

  return (
    <>
      {/* SMALL BACK TO HOME BUTTON - OUTSIDE LOGIN CARD */}
      <button
        type="button"
        onClick={() => navigate({ name: 'home' })}
        className="fixed left-3 top-3 z-[100] inline-flex items-center gap-1 rounded-full bg-white/90 px-2 py-1 text-[10px] font-medium text-[#193768] shadow-sm transition hover:bg-[#193768] hover:text-white"
      >
        <ArrowLeft size={11} />
        Back to Home
      </button>

      <AuthShell
        title="User Login"
        subtitle="Login to your MSR NEWS Account"
        onGoogleClick={googleDemo}
      >
        <form onSubmit={submit} className="w-full space-y-3">
          {/* EMAIL / MOBILE */}
          <Field label="Email or Mobile Number">
            <div className="relative w-full">
              <Mail
                size={15}
                strokeWidth={1.8}
                className="pointer-events-none absolute left-2 top-1/2 z-10 -translate-y-1/2 text-gray-400"
              />
              <input
                type="text"
                value={identifier}
                onChange={(e) => {
                  setIdentifier(e.target.value);
                  setError('');
                }}
                placeholder={authText(lang, 'Enter registered email or mobile')}
                className={`${inputCls} box-border !h-[46px] !w-full !rounded-lg !py-2 !pl-[50px] !pr-4 text-sm`}
                autoComplete="username"
                required
              />
            </div>
          </Field>

          {/* PASSWORD */}
          <Field label="Password">
            <div className="relative w-full">
              <Lock
                size={15}
                strokeWidth={1.8}
                className="pointer-events-none absolute left-2 top-1/2 z-10 -translate-y-1/2 text-gray-400"
              />
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError('');
                }}
                placeholder={authText(lang, 'Enter your password')}
                className={`${inputCls} box-border !h-[46px] !w-full !rounded-lg !py-2 !pl-[50px] !pr-12 text-sm`}
                autoComplete="current-password"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((value) => !value)}
                className="absolute right-3 top-1/2 z-10 -translate-y-1/2 text-gray-500 transition hover:text-[#193768]"
                aria-label={authText(lang, showPassword ? 'Hide password' : 'Show password')}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </Field>

          {/* REMEMBER ME + FORGOT PASSWORD */}
          <div className="flex items-center justify-between gap-2 py-1">
            <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-[#193768]">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="h-4 w-4 cursor-pointer accent-[#193768]"
              />
              {authText(lang, 'Remember me')}
            </label>

            <button
              type="button"
              onClick={forgotPassword}
              className="text-xs font-semibold text-[#193768] transition hover:text-red-600 hover:underline"
            >
              {authText(lang, 'Forgot Password?')}
            </button>
          </div>

          <FieldError>{error}</FieldError>

          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-[#e31e26] to-[#ff6548] py-3 font-bold text-white shadow-md shadow-red-200/50 transition hover:-translate-y-0.5 hover:shadow-lg active:scale-[0.98]"
          >
            <LogIn size={17} />
            {authText(lang, 'Login')}
          </button>
        </form>

        <p className="mt-5 text-center text-sm font-medium text-[#193768]">
          {authText(lang, "Don't have an account?")}{' '}
          <button
            type="button"
            onClick={() => navigate({ name: 'userRegister' })}
            className="font-bold text-[#193768] hover:text-red-600 hover:underline"
          >
            {authText(lang, 'Register')}
          </button>
        </p>
      </AuthShell>
    </>
  );
}

export default UserLoginPage;
