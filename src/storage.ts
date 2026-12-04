
import type {
  Article,
  Language,
  ArticleStatus,
  ArticleTranslation,
} from './types';

import {
  SAMPLE_ARTICLES,
  sampleNotifications,
} from './data';

const PREFIX = 'msrnews_';

const DEFAULT_ARTICLE_IMAGE =
  'https://images.pexels.com/photos/36376215/pexels-photo-36376215.jpeg?auto=compress&cs=tinysrgb&h=650&w=940';

// --------------------------------------------------
// USER ACCOUNT
// --------------------------------------------------

export interface UserAccount {
  id: string;
  fullName: string;
  email: string;
  mobile: string;
  password: string;
  preferredLanguage: Language;
  photo?: string;
}

// --------------------------------------------------
// REPORTER ACCOUNT
// --------------------------------------------------

export interface ReporterAccount {
  id: string;
  fullName: string;
  email: string;
  mobile: string;
  password: string;
  reporterId: string;
  idDocumentName?: string;
  idDocumentPreview?: string;
  photo?: string;
  address: string;
  district: string;
  verificationStatus:
    | 'Pending Verification'
    | 'Under Review'
    | 'Approved'
    | 'Rejected';
  createdAt: string;
}

// --------------------------------------------------
// NOTIFICATIONS
// --------------------------------------------------

export interface NotificationItem {
  id: string;
  type: string;
  title: string;
  body: string;
  date: string;
  read: boolean;
  articleId?: string;
}

// --------------------------------------------------
// NEWS SUBMISSION
// --------------------------------------------------

export interface NewsSubmission {
  id: string;

  // Main article content
  headline: string;
  summary: string;
  content: string;

  // Telugu and Hindi translations
  translations?: Partial<
    Record<Language, ArticleTranslation>
  >;

  category: string;
  location: string;
  district: string;
  language: Language;

  image?: string;
  images?: string[];
  videoName?: string;

  reporterId: string;
  reporterName: string;

  date: string;
  status: ArticleStatus;
  isDraft: boolean;

  mentionReporterName?: boolean;
  isBreakingNews?: boolean;
}

// --------------------------------------------------
// LOCAL STORAGE HELPERS
// --------------------------------------------------

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(PREFIX + key);

    if (!raw) return fallback;

    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function write<T>(key: string, value: T): void {
  try {
    localStorage.setItem(
      PREFIX + key,
      JSON.stringify(value)
    );
  } catch {
    // Ignore storage quota errors.
  }
}

// --------------------------------------------------
// CONVERT REPORTER SUBMISSION INTO ARTICLE
// --------------------------------------------------

function submissionToArticle(
  s: NewsSubmission
): Article {
  const allImages =
    s.images && s.images.length > 0
      ? s.images
      : s.image
        ? [s.image]
        : [];

  const mentionReporterName =
    s.mentionReporterName !== false;

  return {
    id: `pub-${s.id}`,

    headline: s.headline,
    summary: s.summary,
    content: s.content,

    // Preserve reporter-entered translations
    translations: s.translations,

    category: s.category as Article['category'],

    reporter: mentionReporterName
      ? s.reporterName
      : '',

    date: s.date,
    location: s.location,
    district: s.district,

    image:
      allImages[0] || DEFAULT_ARTICLE_IMAGE,

    images: allImages,

    status: 'published',

    breaking: s.isBreakingNews === true,
  };
}

// --------------------------------------------------
// SYNCHRONIZE SUBMISSION WITH HOMEPAGE ARTICLE
// --------------------------------------------------

function syncSubmissionArticle(
  s: NewsSubmission
): void {
  const customArticles = read<Article[]>(
    'articles',
    []
  );

  const articleId = `pub-${s.id}`;

  const isPublished =
    s.status === 'published' &&
    s.isDraft === false;

  if (isPublished) {
    const article = submissionToArticle(s);

    const index = customArticles.findIndex(
      (item) => item.id === articleId
    );

    if (index >= 0) {
      customArticles[index] = article;
    } else {
      customArticles.push(article);
    }
  } else {
    // Remove previously published article
    // if the submission is no longer published.

    const updatedArticles = customArticles.filter(
      (item) => item.id !== articleId
    );

    write('articles', updatedArticles);

    return;
  }

  write('articles', customArticles);
}

// --------------------------------------------------
// ARTICLES
// --------------------------------------------------

export function loadArticles(): Article[] {
  const custom = read<Article[]>(
    'articles',
    []
  );

  const base: Article[] = [
    ...SAMPLE_ARTICLES,
  ];

  const merged: Article[] = [...base];

  custom.forEach((article) => {
    const index = merged.findIndex(
      (item) => item.id === article.id
    );

    if (index >= 0) {
      merged[index] = article;
    } else {
      merged.push(article);
    }
  });

  return merged;
}

export function saveCustomArticle(
  article: Article
): void {
  const custom = read<Article[]>(
    'articles',
    []
  );

  const index = custom.findIndex(
    (item) => item.id === article.id
  );

  if (index >= 0) {
    custom[index] = article;
  } else {
    custom.push(article);
  }

  write('articles', custom);
}

export function deleteCustomArticle(
  id: string
): void {
  const custom = read<Article[]>(
    'articles',
    []
  );

  const updated = custom.filter(
    (article) => article.id !== id
  );

  write('articles', updated);
}

// --------------------------------------------------
// USERS
// --------------------------------------------------

export function loadUsers(): UserAccount[] {
  return read<UserAccount[]>(
    'users',
    []
  );
}

export function saveUsers(
  users: UserAccount[]
): void {
  write('users', users);
}

export function addUser(
  user: UserAccount
): void {
  const users = loadUsers();

  users.push(user);

  saveUsers(users);
}

export function updateUser(
  user: UserAccount
): void {
  const users = loadUsers();

  const index = users.findIndex(
    (item) => item.id === user.id
  );

  if (index >= 0) {
    users[index] = user;
  } else {
    users.push(user);
  }

  saveUsers(users);
}

// --------------------------------------------------
// REPORTERS
// --------------------------------------------------

export function loadReporters(): ReporterAccount[] {
  const existing = read<
    ReporterAccount[] | null
  >('reporters', null);

  if (!existing) {
    const seed: ReporterAccount[] = [
      {
        id: 'rep-demo',
        fullName: 'Anitha Reddy',
        email: 'reporter@msrnews.demo',
        mobile: '9000000001',
        password: 'reporter123',
        reporterId: 'MSR-REP-001',
        address: 'Banjara Hills, Hyderabad',
        district: 'Hyderabad',
        verificationStatus: 'Approved',
        createdAt: new Date().toISOString(),
      },
    ];

    write('reporters', seed);

    return seed;
  }

  return existing;
}

export function saveReporters(
  reporters: ReporterAccount[]
): void {
  write('reporters', reporters);
}

export function addReporter(
  reporter: ReporterAccount
): void {
  const reporters = loadReporters();

  reporters.push(reporter);

  saveReporters(reporters);
}

export function updateReporter(
  reporter: ReporterAccount
): void {
  const reporters = loadReporters();

  const index = reporters.findIndex(
    (item) => item.id === reporter.id
  );

  if (index >= 0) {
    reporters[index] = reporter;
  } else {
    reporters.push(reporter);
  }

  saveReporters(reporters);
}

// --------------------------------------------------
// SESSION
// --------------------------------------------------

export function loadSession(): {
  type: 'user' | 'reporter' | null;
  id: string | null;
} {
  return read('session', {
    type: null,
    id: null,
  });
}

export function saveSession(
  session: {
    type: 'user' | 'reporter' | null;
    id: string | null;
  }
): void {
  write('session', session);
}

// --------------------------------------------------
// NOTIFICATIONS
// --------------------------------------------------

export function loadNotifications(): NotificationItem[] {
  const existing = read<
    NotificationItem[] | null
  >('notifications', null);

  if (!existing) {
    const seed = sampleNotifications();

    write('notifications', seed);

    return seed;
  }

  return existing;
}

export function saveNotifications(
  notifications: NotificationItem[]
): void {
  write('notifications', notifications);
}

// --------------------------------------------------
// NEWS SUBMISSIONS
// --------------------------------------------------

export function loadSubmissions(): NewsSubmission[] {
  return read<NewsSubmission[]>(
    'submissions',
    []
  );
}

export function saveSubmissions(
  submissions: NewsSubmission[]
): void {
  write('submissions', submissions);

  // Keep homepage articles synchronized
  submissions.forEach((submission) => {
    syncSubmissionArticle(submission);
  });
}

export function addSubmission(
  submission: NewsSubmission
): void {
  const all = loadSubmissions();

  all.push(submission);

  saveSubmissions(all);
}

export function updateSubmission(
  submission: NewsSubmission
): void {
  const all = loadSubmissions();

  const index = all.findIndex(
    (item) => item.id === submission.id
  );

  if (index >= 0) {
    all[index] = submission;
  } else {
    all.push(submission);
  }

  write('submissions', all);

  // Update or remove corresponding homepage article
  syncSubmissionArticle(submission);
}

export function deleteSubmission(
  id: string
): void {
  const all = loadSubmissions().filter(
    (submission) => submission.id !== id
  );

  write('submissions', all);

  // Remove corresponding published article
  deleteCustomArticle(`pub-${id}`);
}

// --------------------------------------------------
// LANGUAGE PREFERENCE
// --------------------------------------------------

// Language is kept in React state only.
// Refreshing the page resets it to English.

export function loadLanguage(): Language {
  return 'en';
}

export function saveLanguage(
  _language: Language
): void {
  // Intentionally do not save language in localStorage.
}

// --------------------------------------------------
// LOCATION PREFERENCE
// --------------------------------------------------

export function loadLocation(): string {
  return read<string>(
    'location',
    'Telangana'
  );
}

export function saveLocation(
  location: string
): void {
  write('location', location);
}

// --------------------------------------------------
// DISTRICT PREFERENCE
// --------------------------------------------------

export function loadDistrict(): string {
  return read<string>(
    'district',
    'All Districts'
  );
}

export function saveDistrict(
  district: string
): void {
  write('district', district);
}

// --------------------------------------------------
// RESET
// --------------------------------------------------

export function resetAll(): void {
  const keys = [
    'articles',
    'users',
    'reporters',
    'session',
    'notifications',
    'submissions',
    'language',
    'location',
    'district',
  ];

  keys.forEach((key) => {
    localStorage.removeItem(PREFIX + key);
  });
}

// --------------------------------------------------
// GENERATE ID
// --------------------------------------------------

export function genId(
  prefix: string = 'id'
): string {
  return `${prefix}-${Date.now()}-${Math.floor(
    Math.random() * 1000
  )}`;
}
