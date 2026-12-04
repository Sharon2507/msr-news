
import {
  Youtube,
  Instagram,
  Facebook,
  Apple,
} from 'lucide-react';

import { useApp } from '../context';
import { CATEGORIES } from '../types';

export function Footer() {
  const { navigate, t } = useApp();

  const linkClass =
    'text-xs text-white/75 hover:text-[#f7d04e] transition text-left';

  const headingClass =
    'font-bold text-xs mb-2 uppercase tracking-wider text-[#f7d04e]';

  const downloadButtonClass =
    'inline-flex items-center justify-center w-9 h-9 rounded-lg bg-white hover:bg-[#f7d04e] text-[#003478] transition hover:scale-110';

  return (
    <footer className="bg-[#003478] text-white mt-0">
      <div className="h-1 w-full bg-black" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4">

        {/* FIVE FOOTER SECTIONS */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-x-6 gap-y-4 items-start">

          {/* 1. LOGO + TRUSTED NEWS */}
          <div className="col-span-2 sm:col-span-1">
            <div className="mb-1">
              <img
                src="/images/msr-news-logo.png"
                alt="MSR NEWS Logo"
                className="w-28 h-auto object-contain"
              />
            </div>

            <p className="text-xs text-white/70 leading-relaxed">
              Trusted News, Always. Your source for politics, sports,
              finance, local and district news.
            </p>
          </div>

          {/* 2. SECTIONS */}
          <div>
            <h4 className={headingClass}>Sections</h4>

            <div className="grid grid-cols-2 gap-x-2 gap-y-1.5">
              {CATEGORIES.slice(0, 8).map((c) => (
                <button
                  key={c}
                  onClick={() =>
                    navigate({ name: 'category', category: c })
                  }
                  className={linkClass}
                >
                  {t(`nav.${c}`)}
                </button>
              ))}
            </div>
          </div>

          {/* 3. MORE */}
          <div>
            <h4 className={headingClass}>More</h4>

            <div className="flex flex-col gap-1.5">
              <button
                onClick={() => navigate({ name: 'calendar' })}
                className={linkClass}
              >
                {t('common.calendar')}
              </button>

              <button
                onClick={() => navigate({ name: 'notifications' })}
                className={linkClass}
              >
                {t('common.notifications')}
              </button>

              <button
                onClick={() => navigate({ name: 'reporterRegister' })}
                className={linkClass}
              >
                Register as Reporter
              </button>

              <button
                onClick={() =>
                  navigate({ name: 'category', category: 'Headlines' })
                }
                className={linkClass}
              >
                {t('nav.Headlines')}
              </button>
            </div>
          </div>

          {/* 4. FOLLOW US */}
          <div>
            <h4 className={headingClass}>Follow Us</h4>

            <div className="flex items-center gap-2 flex-wrap">
              <a
                href="#"
                aria-label="YouTube"
                title="YouTube"
                className="w-8 h-8 rounded-full bg-[#FF0000] flex items-center justify-center hover:scale-110 transition"
              >
                <Youtube size={16} className="text-white" />
              </a>

              <a
                href="#"
                aria-label="Instagram"
                title="Instagram"
                className="w-8 h-8 rounded-full bg-gradient-to-tr from-yellow-400 via-pink-500 to-purple-600 flex items-center justify-center hover:scale-110 transition"
              >
                <Instagram size={16} className="text-white" />
              </a>

              <a
                href="#"
                aria-label="Facebook"
                title="Facebook"
                className="w-8 h-8 rounded-full bg-[#1877F2] flex items-center justify-center hover:scale-110 transition"
              >
                <Facebook size={16} className="text-white" />
              </a>

              <a
                href="#"
                aria-label="X"
                title="X"
                className="w-8 h-8 rounded-full bg-black flex items-center justify-center hover:scale-110 transition"
              >
                <span className="text-white text-sm font-bold">𝕏</span>
              </a>
            </div>
          </div>

          {/* 5. DOWNLOAD */}
          <div>
            <h4 className={headingClass}>Download</h4>

            <p className="text-[11px] text-white/70 mb-2">
              Get the MSR NEWS app.
            </p>

            <div className="flex items-center gap-2">

              {/* GOOGLE PLAY STORE */}
              <a
                href="#"
                aria-label="Google Play Store"
                title="Google Play Store"
                className={downloadButtonClass}
              >
                <svg
                  viewBox="0 0 512 512"
                  className="w-6 h-6"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                >
                  <path
                    fill="#00D7FE"
                    d="M48 32 L280 256 L48 480 Q32 472 32 448 L32 64 Q32 40 48 32Z"
                  />
                  <path
                    fill="#00F076"
                    d="M48 32 L330 190 L280 256Z"
                  />
                  <path
                    fill="#FFCE00"
                    d="M280 256 L330 190 L460 230 Q496 256 460 282 L330 322Z"
                  />
                  <path
                    fill="#F53349"
                    d="M280 256 L330 322 L48 480Z"
                  />
                </svg>
              </a>

              {/* APPLE APP STORE / IOS */}
              <a
                href="#"
                aria-label="Apple App Store"
                title="Apple App Store (iOS)"
                className={downloadButtonClass}
              >
                <Apple size={23} className="text-black" />
              </a>

            </div>
          </div>
        </div>

        {/* COPYRIGHT */}
        <div className="border-t border-white/10 mt-4 pt-2 text-center text-[10px] text-white/50">
          © {new Date().getFullYear()} MSR NEWS — Trusted News, Always.
        </div>

      </div>
    </footer>
  );
}
