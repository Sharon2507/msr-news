
import React, { useState } from 'react';
import {
  User,
  Mail,
  Phone,
  Lock,
  Eye,
  EyeOff,
  UserPlus,
  CheckCircle2,
} from 'lucide-react';

import { useApp } from '../context';
import { loadUsers, saveUsers, genId } from '../storage';
import { isValidEmail, isValidMobile } from '../utils';

import {
  AuthShell,
  Field,
  FieldError,
  inputCls,
  authText,
} from './AuthShared';

const DEMO_EMAIL_OTP = '123456';
const DEMO_MOBILE_OTP = '654321';

type Step = 1 | 2 | 3;

export function UserRegisterPage() {
  const { navigate, showToast, lang } = useApp();

  const [step, setStep] = useState<Step>(1);

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    mobile: '',
    emailOtp: '',
    mobileOtp: '',
    password: '',
    confirmPassword: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [emailVerified, setEmailVerified] = useState(false);
  const [mobileVerified, setMobileVerified] = useState(false);

  const [loading, setLoading] = useState(false);

  const msg = (value: string) => authText(lang, value);

  const set = (key: string, value: string) => {
    setForm((old) => ({ ...old, [key]: value }));

    setErrors((old) => ({
      ...old,
      [key]: '',
    }));
  };

  // --------------------------------------------------
  // STEP 1: PERSONAL DETAILS VALIDATION
  // --------------------------------------------------

  const submitDetails = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const nextErrors: Record<string, string> = {};

    const fullName = form.fullName.trim();
    const email = form.email.trim().toLowerCase();
    const mobile = form.mobile.trim();

    if (!fullName) {
      nextErrors.full_Name = msg('Full name is required.');
    } else if (fullName.length < 3) {
      nextErrors.fullName = msg(
        'Name must contain at least 3 characters.'
      );
    }

    if (!email) {
      nextErrors.email = msg('Email is required.');
    } else if (!isValidEmail(email)) {
      nextErrors.email = msg('Enter a valid email address.');
    }

    if (!mobile) {
      nextErrors.mobile = msg('Mobile number is required.');
    } else if (!isValidMobile(mobile)) {
      nextErrors.mobile = msg('Enter a valid mobile number.');
    }

    const users = loadUsers() || [];

    if (
      email &&
      users.some(
        (user: any) => user.email?.toLowerCase() === email
      )
    ) {
      nextErrors.email = msg('This email is already registered.');
    }

    if (
      mobile &&
      users.some((user: any) => user.mobile === mobile)
    ) {
      nextErrors.mobile = msg('This mobile number is already registered.');
    }

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setForm((old) => ({
      ...old,
      fullName,
      email,
      mobile,
    }));

    setEmailVerified(false);
    setMobileVerified(false);

    setStep(2);
  };

  // --------------------------------------------------
  // STEP 2: AUTOMATIC EMAIL OTP VERIFICATION
  // --------------------------------------------------

  const handleEmailOtp = (value: string) => {
    const otp = value.replace(/\D/g, '').slice(0, 6);

    setForm((old) => ({
      ...old,
      emailOtp: otp,
    }));

    setErrors((old) => ({
      ...old,
      emailOtp: '',
    }));

    setEmailVerified(otp === DEMO_EMAIL_OTP);
  };

  // --------------------------------------------------
  // STEP 2: AUTOMATIC MOBILE OTP VERIFICATION
  // --------------------------------------------------

  const handleMobileOtp = (value: string) => {
    const otp = value.replace(/\D/g, '').slice(0, 6);

    setForm((old) => ({
      ...old,
      mobileOtp: otp,
    }));

    setErrors((old) => ({
      ...old,
      mobileOtp: '',
    }));

    setMobileVerified(otp === DEMO_MOBILE_OTP);
  };

  // --------------------------------------------------
  // STEP 2: CONTINUE AFTER BOTH VERIFICATIONS
  // --------------------------------------------------

  const continueToPassword = () => {
    if (!emailVerified || !mobileVerified) {
      return;
    }

    setErrors({});
    setStep(3);
  };

  // --------------------------------------------------
  // STEP 3: CREATE ACCOUNT
  // --------------------------------------------------

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const nextErrors: Record<string, string> = {};

    if (!emailVerified || !mobileVerified) {
      setStep(2);
      return;
    }

    if (!form.password) {
      nextErrors.password = msg('Password is required.');
    } else if (form.password.length < 8) {
      nextErrors.password = msg(
        'Password must contain at least 8 characters.'
      );
    }

    if (!form.confirmPassword) {
      nextErrors.confirmPassword = msg(
        'Please confirm your password.'
      );
    } else if (form.confirmPassword !== form.password) {
      nextErrors.confirmPassword = msg('Passwords do not match.');
    }

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setLoading(true);

    try {
      const users = loadUsers() || [];

      // Check duplicates again before saving.
      const emailExists = users.some(
        (user: any) =>
          user.email?.toLowerCase() === form.email.toLowerCase()
      );

      const mobileExists = users.some(
        (user: any) => user.mobile === form.mobile
      );

      if (emailExists || mobileExists) {
        setErrors({
          general: msg(
            'This email or mobile number is already registered.'
          ),
        });

        setStep(1);
        return;
      }

      const newUser = {
        id: genId('usr'),
        fullName: form.fullName.trim(),
        email: form.email.trim().toLowerCase(),
        mobile: form.mobile.trim(),
        password: form.password,
        preferredLanguage: lang,
        createdAt: new Date().toISOString(),
      };

      saveUsers([...users, newUser]);

      showToast?.(
        lang === 'te'
          ? 'ఖాతా విజయవంతంగా సృష్టించబడింది.'
          : lang === 'hi'
            ? 'खाता सफलतापूर्वक बनाया गया।'
            : 'Account created successfully.'
      );

      navigate({ name: 'login' });
    } catch (error) {
      console.error('User registration error:', error);

      showToast?.(
        lang === 'te'
          ? 'ఖాతా సృష్టించడంలో సమస్య ఏర్పడింది.'
          : lang === 'hi'
            ? 'खाता बनाने में समस्या हुई।'
            : 'Registration failed. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  // --------------------------------------------------
  // UI
  // --------------------------------------------------

  return (
    <AuthShell
      title="Create Account"
      subtitle="Join MSR NEWS and stay updated"
      showGoogle={false}
    >
      {/* STEP INDICATOR */}

      <div className="mb-6 flex items-center justify-center gap-3">
        {[
          { number: 1, label: 'Details' },
          { number: 2, label: 'Verify' },
          { number: 3, label: 'Password' },
        ].map((item) => (
          <React.Fragment key={item.number}>
            <div className="flex flex-col items-center gap-1">
              <div
                className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold ${
                  step >= item.number
                    ? 'bg-red-600 text-white'
                    : 'bg-gray-200 text-gray-500'
                }`}
              >
                {step > item.number ? (
                  <CheckCircle2 size={18} />
                ) : (
                  item.number
                )}
              </div>

              <span
                className={`text-[11px] font-medium ${
                  step >= item.number
                    ? 'text-red-600'
                    : 'text-gray-400'
                }`}
              >
                {item.label}
              </span>
            </div>

            {item.number !== 3 && (
              <div
                className={`mb-5 h-0.5 w-9 ${
                  step > item.number
                    ? 'bg-red-600'
                    : 'bg-gray-200'
                }`}
              />
            )}
          </React.Fragment>
        ))}
      </div>

      {/* STEP 1: PERSONAL DETAILS */}

      {step === 1 && (
        <form onSubmit={submitDetails} className="space-y-4">

          <Field label="Full Name" error={errors.fullName}>
            <div className="relative">
              <User
                size={17}
                className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="text"
                value={form.fullName}
                onChange={(e) => set('fullName', e.target.value)}
                placeholder={msg('Enter your name')}
                className={`${inputCls} pl-10`}
                autoComplete="name"
                required
              />
            </div>
          </Field>

          <Field label="Email" error={errors.email}>
            <div className="relative">
              <Mail
                size={17}
                className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="email"
                value={form.email}
                onChange={(e) => set('email', e.target.value)}
                placeholder={msg('Enter your email')}
                className={`${inputCls} pl-10`}
                autoComplete="email"
                required
              />
            </div>
          </Field>

          <Field label="Mobile Number" error={errors.mobile}>
            <div className="relative">
              <Phone
                size={17}
                className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="tel"
                inputMode="numeric"
                maxLength={10}
                value={form.mobile}
                onChange={(e) =>
                  set(
                    'mobile',
                    e.target.value.replace(/\D/g, '').slice(0, 10)
                  )
                }
                placeholder={msg('10-digit number')}
                className={`${inputCls} pl-10`}
                autoComplete="tel"
                required
              />
            </div>
          </Field>

          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-red-600 py-3.5 font-bold text-white shadow-lg shadow-red-200 transition duration-200 hover:bg-red-700"
          >
            Continue to OTP Verification
          </button>
        </form>
      )}

      {/* STEP 2: EMAIL AND MOBILE OTP */}

      {step === 2 && (
        <div className="space-y-4">

          {/* EMAIL OTP */}

          <div className="rounded-xl border border-gray-200 p-4">
            <div className="mb-3 flex items-center gap-2">
              <Mail size={17} className="text-gray-500" />

              <div>
                <h3 className="text-sm font-bold text-[#00132F]">
                  Email Verification
                </h3>

                <p className="break-all text-xs text-gray-500">
                  {form.email}
                </p>
              </div>
            </div>

            <div className="mb-3 rounded-lg bg-blue-50 p-3 text-xs text-blue-800">
              Demo Email OTP: <strong>{DEMO_EMAIL_OTP}</strong>
            </div>

            <Field label="Enter Email OTP" error={errors.emailOtp}>
              <div className="relative">
                <input
                  id="email-otp"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={form.emailOtp}
                  onChange={(e) => handleEmailOtp(e.target.value)}
                  placeholder="Enter 6-digit email OTP"
                  className={`${inputCls} pr-12 ${
                    emailVerified
                      ? 'border-green-500 bg-green-50'
                      : ''
                  }`}
                  disabled={emailVerified}
                  autoComplete="one-time-code"
                />

                {emailVerified && (
                  <CheckCircle2
                    size={21}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-green-600"
                  />
                )}
              </div>
            </Field>

            {emailVerified && (
              <p className="mt-2 text-xs font-semibold text-green-600">
                Email verified successfully.
              </p>
            )}
          </div>

          {/* MOBILE OTP */}

          <div className="rounded-xl border border-gray-200 p-4">
            <div className="mb-3 flex items-center gap-2">
              <Phone size={17} className="text-gray-500" />

              <div>
                <h3 className="text-sm font-bold text-[#00132F]">
                  Mobile Verification
                </h3>

                <p className="text-xs text-gray-500">
                  {form.mobile}
                </p>
              </div>
            </div>

            <div className="mb-3 rounded-lg bg-blue-50 p-3 text-xs text-blue-800">
              Demo Mobile OTP: <strong>{DEMO_MOBILE_OTP}</strong>
            </div>

            <Field label="Enter Mobile OTP" error={errors.mobileOtp}>
              <div className="relative">
                <input
                  id="mobile-otp"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={form.mobileOtp}
                  onChange={(e) => handleMobileOtp(e.target.value)}
                  placeholder="Enter 6-digit mobile OTP"
                  className={`${inputCls} pr-12 ${
                    mobileVerified
                      ? 'border-green-500 bg-green-50'
                      : ''
                  }`}
                  disabled={mobileVerified}
                  autoComplete="one-time-code"
                />

                {mobileVerified && (
                  <CheckCircle2
                    size={21}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-green-600"
                  />
                )}
              </div>
            </Field>

            {mobileVerified && (
              <p className="mt-2 text-xs font-semibold text-green-600">
                Mobile number verified successfully.
              </p>
            )}
          </div>

          {/* STATUS */}

          <div className="rounded-lg bg-gray-50 p-3">
            <p className="mb-2 text-xs font-semibold text-gray-700">
              Verification Status
            </p>

            <div className="flex justify-between text-sm">
              <span>Email OTP</span>

              <span
                className={
                  emailVerified
                    ? 'font-semibold text-green-600'
                    : 'text-orange-600'
                }
              >
                {emailVerified ? 'Verified ✓' : 'Pending'}
              </span>
            </div>

            <div className="mt-2 flex justify-between text-sm">
              <span>Mobile OTP</span>

              <span
                className={
                  mobileVerified
                    ? 'font-semibold text-green-600'
                    : 'text-orange-600'
                }
              >
                {mobileVerified ? 'Verified ✓' : 'Pending'}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={continueToPassword}
            disabled={!emailVerified || !mobileVerified}
            className="w-full rounded-xl bg-red-600 py-3.5 font-bold text-white shadow-lg shadow-red-200 transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Continue to Password
          </button>

          <button
            type="button"
            onClick={() => {
              setStep(1);
              setEmailVerified(false);
              setMobileVerified(false);

              setForm((old) => ({
                ...old,
                emailOtp: '',
                mobileOtp: '',
              }));

              setErrors({});
            }}
            className="w-full py-2 text-sm font-semibold text-gray-500 hover:text-red-600"
          >
            ← Back to Personal Details
          </button>
        </div>
      )}

      {/* STEP 3: PASSWORD SETUP */}

      {step === 3 && (
        <form onSubmit={submit} className="space-y-4">

          <div className="rounded-lg border border-green-200 bg-green-50 p-3">
            <p className="text-sm font-semibold text-green-700">
              Both contact details verified ✓
            </p>

            <p className="mt-1 break-all text-xs text-green-700">
              {form.email}
            </p>

            <p className="mt-1 text-xs text-green-700">
              {form.mobile}
            </p>
          </div>

          {/* PASSWORD */}

          <Field label="Password" error={errors.password}>
            <div className="relative">
              <Lock
                size={17}
                className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type={showPassword ? 'text' : 'password'}
                value={form.password}
                onChange={(e) => set('password', e.target.value)}
                placeholder={msg('Create password')}
                className={`${inputCls} pl-10 pr-12`}
                autoComplete="new-password"
                required
              />

              <button
                type="button"
                onClick={() => setShowPassword((value) => !value)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-red-600"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? (
                  <EyeOff size={17} />
                ) : (
                  <Eye size={17} />
                )}
              </button>
            </div>

            <p className="mt-1 text-xs text-gray-500">
              Password must contain at least 8 characters.
            </p>
          </Field>

          {/* CONFIRM PASSWORD */}

          <Field
            label="Confirm Password"
            error={errors.confirmPassword}
          >
            <div className="relative">
              <Lock
                size={17}
                className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type={showConfirmPassword ? 'text' : 'password'}
                value={form.confirmPassword}
                onChange={(e) =>
                  set('confirmPassword', e.target.value)
                }
                placeholder={msg('Confirm password')}
                className={`${inputCls} pl-10 pr-12`}
                autoComplete="new-password"
                required
              />

              <button
                type="button"
                onClick={() =>
                  setShowConfirmPassword((value) => !value)
                }
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-red-600"
                aria-label={
                  showConfirmPassword
                    ? 'Hide confirm password'
                    : 'Show confirm password'
                }
              >
                {showConfirmPassword ? (
                  <EyeOff size={17} />
                ) : (
                  <Eye size={17} />
                )}
              </button>
            </div>
          </Field>

          {errors.general && (
            <FieldError>{errors.general}</FieldError>
          )}

          {/* CREATE ACCOUNT */}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-red-600 py-3.5 font-bold text-white shadow-lg shadow-red-200 transition duration-200 hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <UserPlus size={18} />

            {loading
              ? msg('Creating Account...')
              : msg('Create Account')}
          </button>

          <button
            type="button"
            onClick={() => setStep(2)}
            className="w-full py-2 text-sm font-semibold text-gray-500 hover:text-red-600"
          >
            ← Back to OTP Verification
          </button>
        </form>
      )}

      {/* LOGIN LINK */}

      <p className="mt-6 text-center text-sm text-gray-500">
        {msg('Already have an account?')}{' '}

        <button
          type="button"
          onClick={() => navigate({ name: 'login' })}
          className="font-semibold text-red-600 hover:underline"
        >
          {msg('Sign In')}
        </button>
      </p>
    </AuthShell>
  );
}

export default UserRegisterPage;
