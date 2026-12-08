
import type { Language } from './types';
import { T } from './data';

// --------------------------------------------------
// TRANSLATION
// --------------------------------------------------

export function tr(lang: Language, key: string): string {
  if (!key) return '';

  const selectedTranslations = T[lang];

  if (selectedTranslations?.[key]) {
    return selectedTranslations[key];
  }

  return T.en?.[key] ?? key;
}

// --------------------------------------------------
// TRANSLATE MULTIPLE TEXTS
// --------------------------------------------------

export function translateList(
  lang: Language,
  values: string[]
): string[] {
  return values.map((value) => tr(lang, value));
}

// --------------------------------------------------
// LOCALE
// --------------------------------------------------

export function getLocale(lang: Language): string {
  const locales: Record<Language, string> = {
    en: 'en-IN',
    te: 'te-IN',
    hi: 'hi-IN',
  };

  return locales[lang] || 'en-IN';
}

// --------------------------------------------------
// DATE FORMAT
// --------------------------------------------------

export function formatDate(
  iso: string,
  lang: Language = 'en'
): string {
  if (!iso) return '';

  const d = new Date(iso);

  if (Number.isNaN(d.getTime())) return iso;

  try {
    return new Intl.DateTimeFormat(getLocale(lang), {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }).format(d);
  } catch {
    return d.toDateString();
  }
}

// --------------------------------------------------
// DATE AND TIME FORMAT
// --------------------------------------------------

export function formatDateTime(
  iso: string,
  lang: Language = 'en'
): string {
  if (!iso) return '';

  const d = new Date(iso);

  if (Number.isNaN(d.getTime())) return iso;

  try {
    return new Intl.DateTimeFormat(getLocale(lang), {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(d);
  } catch {
    return d.toLocaleString();
  }
}

// --------------------------------------------------
// TIME AGO
// --------------------------------------------------

export function timeAgo(
  iso: string,
  lang: Language = 'en'
): string {
  if (!iso) return '';

  const date = new Date(iso);
  const diff = Date.now() - date.getTime();

  if (Number.isNaN(diff)) return '';

  const mins = Math.max(0, Math.floor(diff / 60000));

  if (lang === 'te') {
    if (mins < 1) return 'ఇప్పుడే';

    if (mins < 60) {
      return `${formatNumber(mins, lang)} నిమిషాల క్రితం`;
    }

    const hrs = Math.floor(mins / 60);

    if (hrs < 24) {
      return `${formatNumber(hrs, lang)} గంటల క్రితం`;
    }

    const days = Math.floor(hrs / 24);

    if (days < 30) {
      return `${formatNumber(days, lang)} రోజుల క్రితం`;
    }

    return formatDate(iso, lang);
  }

  if (lang === 'hi') {
    if (mins < 1) return 'अभी-अभी';

    if (mins < 60) {
      return `${formatNumber(mins, lang)} मिनट पहले`;
    }

    const hrs = Math.floor(mins / 60);

    if (hrs < 24) {
      return `${formatNumber(hrs, lang)} घंटे पहले`;
    }

    const days = Math.floor(hrs / 24);

    if (days < 30) {
      return `${formatNumber(days, lang)} दिन पहले`;
    }

    return formatDate(iso, lang);
  }

  if (mins < 1) return 'just now';

  if (mins < 60) {
    return `${mins}m ago`;
  }

  const hrs = Math.floor(mins / 60);

  if (hrs < 24) {
    return `${hrs}h ago`;
  }

  const days = Math.floor(hrs / 24);

  if (days < 30) {
    return `${days}d ago`;
  }

  return formatDate(iso, lang);
}

// --------------------------------------------------
// NUMBER FORMAT
// --------------------------------------------------

export function formatNumber(
  value: number,
  lang: Language = 'en'
): string {
  try {
    return new Intl.NumberFormat(getLocale(lang)).format(value);
  } catch {
    return String(value);
  }
}

// --------------------------------------------------
// CURRENCY FORMAT
// --------------------------------------------------

export function formatCurrency(
  value: number,
  lang: Language = 'en'
): string {
  try {
    return new Intl.NumberFormat(getLocale(lang), {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2,
    }).format(value);
  } catch {
    return `₹${value}`;
  }
}

// --------------------------------------------------
// FILE READER
// --------------------------------------------------

export function readFileAsDataURL(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;

    reader.readAsDataURL(file);
  });
}

// --------------------------------------------------
// EMAIL VALIDATION
// --------------------------------------------------

const ALLOWED_EMAIL_DOMAINS = [
  'gmail.com',
  'googlemail.com',
  'yahoo.com',
  'yahoo.co.in',
  'outlook.com',
  'outlook.in',
  'hotmail.com',
  'hotmail.co.in',
  'live.com',
  'icloud.com',
  'me.com',
  'rediffmail.com',
  'rediff.com',
  'proton.me',
  'protonmail.com',
  'aol.com',
  'zoho.com',
];

export function isValidEmail(email: string): boolean {
  const normalizedEmail = email.trim().toLowerCase();

  const emailRegex =
    /^[a-zA-Z0-9][a-zA-Z0-9._%+-]*@[a-zA-Z0-9-]+\.[a-zA-Z]{2,}$/;

  if (!emailRegex.test(normalizedEmail)) {
    return false;
  }

  const domain = normalizedEmail.split('@')[1];

  return ALLOWED_EMAIL_DOMAINS.includes(domain);
}

// --------------------------------------------------
// MOBILE VALIDATION
// --------------------------------------------------

export function isValidMobile(mobile: string): boolean {
  return /^[6-9]\d{9}$/.test(mobile.replace(/\D/g, ''));
}

// --------------------------------------------------
// LANGUAGE LABELS
// --------------------------------------------------

export const LANG_LABELS: Record<Language, string> = {
  en: 'English',
  te: 'తెలుగు',
  hi: 'हिन्दी',
};

// --------------------------------------------------
// CURRENT LOCATION DETECTION
// AREA + CITY + STATE + COUNTRY
// --------------------------------------------------

export type UserLocation = {
  latitude: number;
  longitude: number;
  area: string;
  city: string;
  state: string;
  country: string;
};

type ReverseGeocodeItem = {
  adminLevel?: number;
  name?: string;
};

export async function getUserLocation(): Promise<UserLocation> {
  if (!navigator.geolocation) {
    throw new Error(
      'Location is not supported by this browser.'
    );
  }

  // STEP 1: Get GPS coordinates
  const position = await new Promise<GeolocationPosition>(
    (resolve, reject) => {
      navigator.geolocation.getCurrentPosition(
        resolve,
        reject,
        {
          enableHighAccuracy: true,
          timeout: 20000,
          maximumAge: 60000,
        }
      );
    }
  );

  const { latitude, longitude } = position.coords;

  // STEP 2: Reverse geocoding
  const url =
    `https://api.bigdatacloud.net/data/reverse-geocode-client` +
    `?latitude=${latitude}` +
    `&longitude=${longitude}` +
    `&localityLanguage=en`;

  let response: Response;

  try {
    response = await fetch(url);
  } catch {
    throw new Error(
      'Unable to connect to the location service. Check your internet connection and try again.'
    );
  }

  if (!response.ok) {
    throw new Error(
      `Location service error (${response.status}). Please try again.`
    );
  }

  const data = await response.json();

  const administrative: ReverseGeocodeItem[] =
    data.localityInfo?.administrative || [];

  const informative: ReverseGeocodeItem[] =
    data.localityInfo?.informative || [];

  // STEP 3: Detect area / locality
  const area =
    data.locality ||
    informative.find((item) => item.name)?.name ||
    '';

  // STEP 4: Detect city
  const city =
    data.city ||
    administrative.find((item) => item.adminLevel === 6)?.name ||
    data.locality ||
    '';

  // STEP 5: Detect state and country
  const state = data.principalSubdivision || '';
  const country = data.countryName || '';

  if (!city && !area) {
    throw new Error(
      'Your location was detected, but the area and city could not be identified.'
    );
  }

  // STEP 6: Return all location details
  return {
    latitude,
    longitude,
    area,
    city,
    state,
    country,
  };
}
