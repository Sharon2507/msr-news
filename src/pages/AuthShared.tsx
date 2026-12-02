
import React from 'react';
import { useApp } from '../context';

// ============================================
// AUTH INPUT AND BUTTON STYLES
// ============================================

export const inputCls =
  'w-full rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm text-gray-800 placeholder:text-gray-400 shadow-sm outline-none transition-all duration-300 focus:border-red-500 focus:ring-4 focus:ring-red-500/10';

export const submitBtn =
  'w-full rounded-xl bg-gradient-to-r from-[#e31e26] to-[#ff6548] py-2 text-sm font-bold text-white shadow-lg shadow-red-200/50 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60';

// ============================================
// ENGLISH TO TELUGU TRANSLATIONS
// ============================================

const translations: Record<string, string> = {
  'Login': 'లాగిన్',
  'User Login': 'వినియోగదారు లాగిన్',
  'Welcome Back!': 'తిరిగి స్వాగతం!',
  'Register': 'నమోదు',
  'Sign In': 'సైన్ ఇన్',
  'Sign Up': 'సైన్ అప్',

  'Email': 'ఈమెయిల్',
  'Email Address': 'ఈమెయిల్ చిరునామా',
  'Mobile Number': 'మొబైల్ నంబర్',
  'Email or Mobile Number': 'ఈమెయిల్ లేదా మొబైల్ నంబర్',
  'Email / Mobile Number': 'ఈమెయిల్ / మొబైల్ నంబర్',

  'Password': 'పాస్‌వర్డ్',
  'Confirm Password': 'పాస్‌వర్డ్ నిర్ధారించండి',
  'Full Name': 'పూర్తి పేరు',

  'Enter your name': 'మీ పేరు నమోదు చేయండి',
  'Enter your email': 'మీ ఈమెయిల్ నమోదు చేయండి',
  'Enter your password': 'మీ పాస్‌వర్డ్ నమోదు చేయండి',
  'Create password': 'పాస్‌వర్డ్ సృష్టించండి',
  'Confirm password': 'పాస్‌వర్డ్ నిర్ధారించండి',

  'Forgot Password?': 'పాస్‌వర్డ్ మర్చిపోయారా?',
  'Continue with Google': 'Google తో కొనసాగించండి',
  'Or continue with': 'లేదా దీనితో కొనసాగించండి',

  'Already have an account?': 'మీకు ఇప్పటికే ఖాతా ఉందా?',
  "Don't have an account?": 'మీకు ఖాతా లేదా?',
  "Don't have a reporter account?": 'మీకు రిపోర్టర్ ఖాతా లేదా?',

  'Create Account': 'ఖాతా సృష్టించండి',
  'Welcome Back': 'తిరిగి స్వాగతం',
  'Create Your Account': 'మీ ఖాతాను సృష్టించండి',
  'Join MSR NEWS and stay updated': 'MSR NEWS లో చేరి తాజా వార్తలను తెలుసుకోండి',
  'Login to your MSR NEWS Account': 'మీ MSR NEWS ఖాతాలోకి లాగిన్ అవ్వండి',
  'Login to your MSR NEWS Reporter Account': 'మీ MSR NEWS రిపోర్టర్ ఖాతాలోకి లాగిన్ అవ్వండి',
  'Sign in to your MSR NEWS account': 'మీ MSR NEWS ఖాతాలోకి సైన్ ఇన్ చేయండి',

  'Please complete all fields.': 'దయచేసి అన్ని వివరాలను నమోదు చేయండి.',
  'Full name is required.': 'పూర్తి పేరు నమోదు చేయండి.',
  'Email is required.': 'ఈమెయిల్ నమోదు చేయండి.',
  'Mobile number is required.': 'మొబైల్ నంబర్ నమోదు చేయండి.',
  'Password is required.': 'పాస్‌వర్డ్ నమోదు చేయండి.',
  'Please confirm your password.': 'దయచేసి పాస్‌వర్డ్ నిర్ధారించండి.',
  'Reporter ID is required.': 'రిపోర్టర్ ఐడి నమోదు చేయండి.',
  'Address is required.': 'చిరునామా నమోదు చేయండి.',

  'Enter a valid email address.': 'సరైన ఈమెయిల్ చిరునామా నమోదు చేయండి.',
  'Enter a valid mobile number.': 'సరైన మొబైల్ నంబర్ నమోదు చేయండి.',
  'Password must contain at least 8 characters.': 'పాస్‌వర్డ్‌లో కనీసం 8 అక్షరాలు ఉండాలి.',
  'Password must contain at least 6 characters.': 'పాస్‌వర్డ్‌లో కనీసం 6 అక్షరాలు ఉండాలి.',
  'Passwords do not match.': 'పాస్‌వర్డ్‌లు సరిపోలడం లేదు.',

  'This email is already registered.': 'ఈ ఈమెయిల్ ఇప్పటికే నమోదు చేయబడింది.',
  'This mobile number is already registered.': 'ఈ మొబైల్ నంబర్ ఇప్పటికే నమోదు చేయబడింది.',
  'This Reporter ID is already registered.': 'ఈ రిపోర్టర్ ఐడి ఇప్పటికే నమోదు చేయబడింది.',

  'Account not found. Please register first.': 'ఖాతా కనుగొనబడలేదు. దయచేసి ముందుగా నమోదు చేసుకోండి.',
  'Incorrect password.': 'తప్పు పాస్‌వర్డ్.',
  'Account created successfully.': 'ఖాతా విజయవంతంగా సృష్టించబడింది.',
  'Registration successful! Please login.': 'నమోదు విజయవంతమైంది! దయచేసి లాగిన్ చేయండి.',
  'Registration failed. Please try again.': 'నమోదు విఫలమైంది. మళ్లీ ప్రయత్నించండి.',
  'Creating Account...': 'ఖాతా సృష్టించబడుతోంది...',

  'Enter registered email or mobile': 'నమోదు చేసిన ఈమెయిల్ లేదా మొబైల్ నమోదు చేయండి',
  '10-digit number': '10 అంకెల నంబర్',

  'Reporter Login': 'రిపోర్టర్ లాగిన్',
  'Reporter Registration': 'రిపోర్టర్ నమోదు',
  'Reporter Sign In': 'రిపోర్టర్ సైన్ ఇన్',
  'Sign in to your MSR NEWS reporter account': 'మీ MSR NEWS రిపోర్టర్ ఖాతాలోకి సైన్ ఇన్ చేయండి',
  'Join MSR NEWS as a reporter (demo)': 'రిపోర్టర్‌గా MSR NEWS లో చేరండి (డెమో)',
  'Reporter ID': 'రిపోర్టర్ ఐడి',
  'Reporter ID Number': 'రిపోర్టర్ ఐడి నంబర్',
  'Enter your Reporter ID': 'మీ రిపోర్టర్ ఐడి నమోదు చేయండి',

  'Address': 'చిరునామా',
  'District': 'జిల్లా',
  'Details': 'వివరాలు',
  'ID Document': 'గుర్తింపు పత్రం',
  'Photo': 'ఫోటో',
  'Face Check': 'ముఖ ధృవీకరణ',
  'OTP': 'ఓటీపీ',

  'Continue': 'కొనసాగించండి',
  'Back': 'వెనుకకు',
  'Submit': 'సమర్పించండి',
  'Verify OTP': 'ఓటీపీ ధృవీకరించండి',

  'Upload ID Document': 'గుర్తింపు పత్రాన్ని అప్‌లోడ్ చేయండి',
  'Upload Photo': 'ఫోటో అప్‌లోడ్ చేయండి',
  'Open Camera': 'కెమెరా తెరవండి',
  'Capture Photo': 'ఫోటో తీయండి',
  'Retake': 'మళ్లీ తీయండి',
  'Cancel': 'రద్దు చేయండి',

  'Registration Submitted': 'నమోదు సమర్పించబడింది',
  'Thank you for registering!': 'నమోదు చేసుకున్నందుకు ధన్యవాదాలు!',
  'Your reporter application has been received.': 'మీ రిపోర్టర్ దరఖాస్తు అందింది.',

  'Verification Status': 'ధృవీకరణ స్థితి',
  'Pending Verification': 'ధృవీకరణ పెండింగ్‌లో ఉంది',
  'Under Review': 'పరిశీలనలో ఉంది',
  'Approved': 'ఆమోదించబడింది',
  'Rejected': 'తిరస్కరించబడింది',

  'Show password': 'పాస్‌వర్డ్ చూపించండి',
  'Hide password': 'పాస్‌వర్డ్ దాచండి',

  'Enter full name': 'పూర్తి పేరు నమోదు చేయండి',
  'Street, city': 'వీధి, నగరం',

  'Register as Reporter': 'రిపోర్టర్‌గా నమోదు చేసుకోండి',
  'Already a reporter?': 'మీరు ఇప్పటికే రిపోర్టరా?',

  'Your documents are under review. Dashboard access will be available after approval.':
    'మీ పత్రాలు పరిశీలనలో ఉన్నాయి. ఆమోదం పొందిన తర్వాత డాష్‌బోర్డ్ అందుబాటులో ఉంటుంది.',

  'Your account is pending verification. Dashboard access will be available after approval.':
    'మీ ఖాతా ధృవీకరణ కోసం వేచి ఉంది. ఆమోదం పొందిన తర్వాత డాష్‌బోర్డ్ అందుబాటులో ఉంటుంది.',

  'Your reporter application was rejected. Please contact the MSR NEWS desk.':
    'మీ రిపోర్టర్ దరఖాస్తు తిరస్కరించబడింది. దయచేసి MSR NEWS కార్యాలయాన్ని సంప్రదించండి.',

  'Reporter account not found. Please register first.':
    'రిపోర్టర్ ఖాతా కనుగొనబడలేదు. దయచేసి ముందుగా నమోదు చేసుకోండి.',

  'Reporter ID does not match.': 'రిపోర్టర్ ఐడి సరిపోలడం లేదు.',
  'Incorrect OTP. Demo OTP is 123456.': 'ఓటీపీ తప్పు. డెమో ఓటీపీ 123456.',
  'Please enter a 6-digit OTP.': 'దయచేసి 6 అంకెల ఓటీపీ నమోదు చేయండి.',

  'Please upload an ID document.': 'దయచేసి గుర్తింపు పత్రాన్ని అప్‌లోడ్ చేయండి.',
  'Please capture or upload a photograph.': 'దయచేసి ఫోటో తీయండి లేదా అప్‌లోడ్ చేయండి.',
  'Complete the simulated face verification first.': 'ముందుగా డెమో ముఖ ధృవీకరణ పూర్తి చేయండి.',

  'Camera is not available. Please upload a photo instead.': 'కెమెరా అందుబాటులో లేదు. దయచేసి ఫోటో అప్‌లోడ్ చేయండి.',
  'Please select an image or PDF file.': 'దయచేసి చిత్రం లేదా PDF ఫైల్ ఎంచుకోండి.',
  'Please select an image file.': 'దయచేసి చిత్రం ఫైల్ ఎంచుకోండి.',
  'Unable to read the selected document.': 'ఎంచుకున్న పత్రాన్ని చదవలేకపోయాము.',
  'Unable to read the selected photo.': 'ఎంచుకున్న ఫోటోను చదవలేకపోయాము.',

  'Demo only: identity documents are not checked by a verification service.':
    'ఇది డెమో మాత్రమే: గుర్తింపు పత్రాలు ధృవీకరణ సేవ ద్వారా తనిఖీ చేయబడవు.',

  'Camera capture is a local demo. Your photo is not sent to a server.':
    'కెమెరా ఫోటో డెమో మాత్రమే. మీ ఫోటో సర్వర్‌కు పంపబడదు.',

  'This is simulated face verification only. It does not perform biometric identity matching.':
    'ఇది డెమో ముఖ ధృవీకరణ మాత్రమే. బయోమెట్రిక్ గుర్తింపు తనిఖీ చేయబడదు.',

  'Face Verification': 'ముఖ ధృవీకరణ',
  'Face Verification Passed (Demo)': 'ముఖ ధృవీకరణ విజయవంతమైంది (డెమో)',
  'Run Face Verification': 'ముఖ ధృవీకరణ ప్రారంభించండి',
  'Checking...': 'తనిఖీ జరుగుతోంది...',

  'Demo OTP:': 'డెమో ఓటీపీ:',
  'No real SMS is sent.': 'నిజమైన SMS పంపబడదు.',
  'Enter 6-digit OTP': '6 అంకెల ఓటీపీ నమోదు చేయండి',
  'Verify OTP & Submit Registration': 'ఓటీపీ ధృవీకరించి నమోదు సమర్పించండి',

  'Your account status is Pending Verification. You can check the demo status below.':
    'మీ ఖాతా ధృవీకరణ కోసం వేచి ఉంది. కింద డెమో స్థితిని చూడవచ్చు.',

  'View Verification Status': 'ధృవీకరణ స్థితిని చూడండి',

  'Your reporter account is approved in this demo.':
    'ఈ డెమోలో మీ రిపోర్టర్ ఖాతా ఆమోదించబడింది.',

  'Your application is waiting for review. The status button below simulates the review workflow.':
    'మీ దరఖాస్తు పరిశీలన కోసం వేచి ఉంది. కింది బటన్ డెమో ప్రక్రియను చూపిస్తుంది.',

  'Simulate Next Verification Step': 'తదుపరి ధృవీకరణ దశను చూపించండి',
  'Open Reporter Dashboard': 'రిపోర్టర్ డాష్‌బోర్డ్ తెరవండి',
  'Back to Home': 'హోమ్‌కు తిరిగి వెళ్లండి',

  'Demo face verification completed.': 'డెమో ముఖ ధృవీకరణ పూర్తయింది.',
  'Reporter registration submitted successfully.': 'రిపోర్టర్ నమోదు విజయవంతంగా సమర్పించబడింది.',
  'Run the simulated face check to continue.': 'కొనసాగించడానికి డెమో ముఖ తనిఖీని ప్రారంభించండి.',
  'PDF document selected successfully.': 'PDF పత్రం విజయవంతంగా ఎంచుకోబడింది.',
  'Image or PDF': 'చిత్రం లేదా PDF',
  'Enter 123456': '123456 నమోదు చేయండి',
};

// ============================================
// TRANSLATION FUNCTION
// ============================================

export const authText = (lang: string, value: string) => {
  if (lang === 'te') {
    return translations[value] || value;
  }

  return value;
};

// ============================================
// FIELD COMPONENT
// ============================================

interface FieldProps {
  label: string;
  error?: string;
  children: React.ReactNode;
}

export function Field({ label, error, children }: FieldProps) {
  const { lang } = useApp();

  return (
    <div className="space-y-1">
      <label className="block pl-1 text-base font-bold text-slate-700">
        {authText(lang, label)}
      </label>

      {children}

      {error && (
        <p className="pl-2 text-[11px] font-medium text-red-600">
          {authText(lang, error)}
        </p>
      )}
    </div>
  );
}

// ============================================
// GENERAL ERROR COMPONENT
// ============================================

export function FieldError({
  children,
}: {
  children?: React.ReactNode;
}) {
  const { lang } = useApp();

  if (!children) return null;

  return (
    <p className="text-xs font-medium text-red-600">
      {typeof children === 'string'
        ? authText(lang, children)
        : children}
    </p>
  );
}

// ============================================
// GOOGLE BUTTON
// ============================================

export function GoogleButton({
  onClick,
}: {
  onClick?: () => void;
}) {
  const { lang } = useApp();

  return (
    <button
      type="button"
      onClick={onClick}
      className="mt-3 flex w-full items-center justify-center gap-3 rounded-lg border border-gray-300 bg-white py-3 text-sm font-semibold text-gray-700 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-blue-300 hover:bg-blue-50 hover:shadow-md active:scale-[0.98]"
    >
      <svg
        viewBox="0 0 48 48"
        className="h-5 w-5"
        aria-hidden="true"
      >
        <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
        <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.25 5.48-4.72 7.18l7.23 5.6c4.22-3.9 7.53-9.65 7.53-17.25z" />
        <path fill="#FBBC05" d="M10.53 28.59A14.4 14.4 0 0 1 9.75 24c0-1.59.27-3.13.76-4.59l-7.98-6.19A23.9 23.9 0 0 0 0 24c0 3.87.93 7.52 2.56 10.78l7.97-6.19z" />
        <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.9-5.8l-7.23-5.6c-2.01 1.35-4.6 2.15-8.67 2.15-6.26 0-11.57-4.22-13.46-9.91l-7.98 6.19C6.51 43.62 14.62 48 24 48z" />
      </svg>

      {authText(lang, 'Continue with Google')}
    </button>
  );
}

// ============================================
// AUTH SHELL PROPS
// ============================================

interface AuthShellProps {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  onGoogleClick?: () => void;
  showGoogle?: boolean;
}

// ============================================
// SHARED AUTHENTICATION LAYOUT
// ============================================

export function AuthShell({
  title,
  subtitle,
  children,
  onGoogleClick,
  showGoogle = true,
}: AuthShellProps) {
  const { lang, setLang } = useApp();

  const isLoginPage =
    title === 'User Login' || title === 'Reporter Login';

  const displayTitle = isLoginPage ? 'Welcome Back!' : title;

  const displaySubtitle =
    title === 'User Login'
      ? 'Login to your MSR NEWS Account'
      : title === 'Reporter Login'
        ? 'Login to your MSR NEWS Reporter Account'
        : subtitle;

  return (
    <div className="auth-page relative flex min-h-[100svh] w-full items-center justify-center overflow-hidden px-4 py-3 md:justify-end md:px-12 lg:px-20">

      <div className="relative z-10 w-full max-w-[420px] md:mr-4 lg:mr-8">

        {/* AUTH CARD */}
        <div className="auth-shared-card flex h-[570px] max-h-[calc(100svh-24px)] min-h-0 w-full flex-col overflow-hidden rounded-[24px] border border-white/80 bg-gradient-to-t from-[#dbeafe] via-[#f8fbff] to-white shadow-[0_25px_65px_rgba(0,20,55,0.25)]">

          {/* CONTENT AREA */}
          <div className="flex min-h-0 flex-1 flex-col px-5 pt-2 pb-0">

            {/* LANGUAGE SELECTOR */}
            <div className="mb-2 flex shrink-0 justify-end">
              <div className="inline-flex items-center gap-0.5 rounded-full border border-slate-200 bg-slate-50 p-0.5 shadow-sm">

                <button
                  type="button"
                  onClick={() => setLang('en')}
                  className={`rounded-full px-3 py-1 text-[11px] font-bold transition-all duration-200 ${
                    lang === 'en'
                      ? 'bg-[#193768] text-white shadow-sm'
                      : 'text-[#193768] hover:bg-slate-200'
                  }`}
                >
                  ENG
                </button>

                <button
                  type="button"
                  onClick={() => setLang('te')}
                  className={`rounded-full px-3 py-1 text-[11px] font-bold transition-all duration-200 ${
                    lang === 'te'
                      ? 'bg-[#193768] text-white shadow-sm'
                      : 'text-[#193768] hover:bg-slate-200'
                  }`}
                >
                  తెలుగు
                </button>

              </div>
            </div>

            {/* HEADING */}
            <div className="mb-3 shrink-0 text-center">
              <h1 className="text-2xl font-extrabold tracking-tight text-[#193768]">
                {authText(lang, displayTitle)}
              </h1>

              <p className="mt-1 text-xs leading-relaxed text-slate-500">
                {authText(lang, displaySubtitle)}
              </p>
            </div>

            {/* SCROLLABLE FORM CONTENT */}
            <div className="auth-login-content min-h-0 w-full flex-1 overflow-x-hidden overflow-y-auto overscroll-y-contain pr-2">
              {children}
            </div>

            {/* FIXED GOOGLE SECTION */}
            {showGoogle && (
              <div className="shrink-0 bg-transparent pt-1">
                <div className="my-2 flex items-center gap-3">
                  <div className="h-px flex-1 bg-slate-200" />

                  <span className="whitespace-nowrap text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    {authText(lang, 'Or continue with')}
                  </span>

                  <div className="h-px flex-1 bg-slate-200" />
                </div>

                <GoogleButton onClick={onGoogleClick} />
              </div>
            )}

          </div>

          {/* LANDMARK IMAGE - FULL CARD WIDTH */}
          <div className="h-[78px] w-full shrink-0 overflow-hidden">
            <img
              src="/images/login-mark.png"
              alt="World landmarks"
              className="block h-full w-full object-cover object-bottom"
            />
          </div>

        </div>

        {/* FOOTER */}
        <p className="absolute -bottom-7 left-0 w-full text-center text-[10px] tracking-wide text-white/90">
          © {new Date().getFullYear()} MSR NEWS. All rights reserved.
        </p>

      </div>
    </div>
  );
}
