
import type { Article, Language, ArticleStatus } from './types';
import { SAMPLE_ARTICLES, sampleNotifications } from './data';

const PREFIX = 'msrnews_';

const DEFAULT_ARTICLE_IMAGE =
  'https://images.pexels.com/photos/36376215/pexels-photo-36376215.jpeg?auto=compress&cs=tinysrgb&h=650&w=940';

export interface UserAccount {
  id: string;
  fullName: string;
  email: string;
  mobile: string;
  password: string;
  preferredLanguage: Language;
  photo?: string;
}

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

export interface NotificationItem {
  id: string;
  type: string;
  title: string;
  body: string;
  date: string;
  read: boolean;
  articleId?: string;
}

export interface NewsSubmission {
  id: string;
  headline: string;
  summary: string;
  content: string;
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
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors.
  }
}

// --------------------------------------------------
// Convert a published reporter submission into Article
// --------------------------------------------------

function submissionToArticle(s: NewsSubmission): Article {
  const allImages =
    s.images && s.images.length > 0
      ? s.images
      : s.image
        ? [s.image]
        : [];

  const mentionReporterName = s.mentionReporterName !== false;

  return {
    id: `pub-${s.id}`,
    headline: s.headline,
    summary: s.summary,
    content: s.content,
    category: s.category as Article['category'],
    reporter: mentionReporterName ? s.reporterName : '',
    date: s.date,
    location: s.location,
    district: s.district,
    image: allImages[0] || DEFAULT_ARTICLE_IMAGE,
    images: allImages,
    status: 'published',
    breaking: s.isBreakingNews === true,
  };
}

// --------------------------------------------------
// Synchronize submission with homepage article
// --------------------------------------------------

function syncSubmissionArticle(s: NewsSubmission): void {
  const customArticles = read<Article[]>('articles', []);
  const articleId = `pub-${s.id}`;

  const isPublished =
    s.status === 'published' && s.isDraft === false;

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
    // Remove old published article if submission is no longer published.
    const updatedArticles = customArticles.filter(
      (item) => item.id !== articleId
    );

    write('articles', updatedArticles);
    return;
  }

  write('articles', customArticles);
}

// --------------------------------------------------
// Articles
// --------------------------------------------------

export function loadArticles(): Article[] {
  const custom = read<Article[]>('articles', []);

  const base: Article[] = [...SAMPLE_ARTICLES];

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

export function saveCustomArticle(a: Article): void {
  const custom = read<Article[]>('articles', []);

  const index = custom.findIndex(
    (item) => item.id === a.id
  );

  if (index >= 0) {
    custom[index] = a;
  } else {
    custom.push(a);
  }

  write('articles', custom);
}

export function deleteCustomArticle(id: string): void {
  const custom = read<Article[]>('articles', []);

  const updated = custom.filter(
    (article) => article.id !== id
  );

  write('articles', updated);
}

// --------------------------------------------------
// Users
// --------------------------------------------------

export function loadUsers(): UserAccount[] {
  return read<UserAccount[]>('users', []);
}

export function saveUsers(users: UserAccount[]): void {
  write('users', users);
}

export function addUser(u: UserAccount): void {
  const users = loadUsers();

  users.push(u);

  saveUsers(users);
}

export function updateUser(u: UserAccount): void {
  const users = loadUsers();

  const index = users.findIndex(
    (item) => item.id === u.id
  );

  if (index >= 0) {
    users[index] = u;
  } else {
    users.push(u);
  }

  saveUsers(users);
}

// --------------------------------------------------
// Reporters
// --------------------------------------------------

export function loadReporters(): ReporterAccount[] {
  const existing = read<ReporterAccount[] | null>(
    'reporters',
    null
  );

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

export function addReporter(r: ReporterAccount): void {
  const reporters = loadReporters();

  reporters.push(r);

  saveReporters(reporters);
}

export function updateReporter(r: ReporterAccount): void {
  const reporters = loadReporters();

  const index = reporters.findIndex(
    (item) => item.id === r.id
  );

  if (index >= 0) {
    reporters[index] = r;
  } else {
    reporters.push(r);
  }

  saveReporters(reporters);
}

// --------------------------------------------------
// Session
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

export function saveSession(s: {
  type: 'user' | 'reporter' | null;
  id: string | null;
}): void {
  write('session', s);
}

// --------------------------------------------------
// Notifications
// --------------------------------------------------

export function loadNotifications(): NotificationItem[] {
  const existing = read<NotificationItem[] | null>(
    'notifications',
    null
  );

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
// News submissions
// --------------------------------------------------

export function loadSubmissions(): NewsSubmission[] {
  return read<NewsSubmission[]>('submissions', []);
}

export function saveSubmissions(
  submissions: NewsSubmission[]
): void {
  write('submissions', submissions);

  // Keep homepage articles synchronized with all submissions.
  submissions.forEach((submission) => {
    syncSubmissionArticle(submission);
  });
}

export function addSubmission(s: NewsSubmission): void {
  const all = loadSubmissions();

  all.push(s);

  saveSubmissions(all);
}

export function updateSubmission(s: NewsSubmission): void {
  const all = loadSubmissions();

  const index = all.findIndex(
    (item) => item.id === s.id
  );

  if (index >= 0) {
    all[index] = s;
  } else {
    all.push(s);
  }

  write('submissions', all);

  // Update or remove the corresponding homepage article.
  syncSubmissionArticle(s);
}

export function deleteSubmission(id: string): void {
  const all = loadSubmissions().filter(
    (submission) => submission.id !== id
  );

  write('submissions', all);

  // Also remove the published article from homepage storage.
  deleteCustomArticle(`pub-${id}`);
}

// --------------------------------------------------
// Language preference
// --------------------------------------------------

export function loadLanguage(): Language {
  return read<Language>('language', 'en');
}

export function saveLanguage(language: Language): void {
  write('language', language);
}

// --------------------------------------------------
// Location preference
// --------------------------------------------------

export function loadLocation(): string {
  return read<string>('location', 'Telangana');
}

export function saveLocation(location: string): void {
  write('location', location);
}

export function loadDistrict(): string {
  return read<string>('district', 'All Districts');
}

export function saveDistrict(district: string): void {
  write('district', district);
}

// --------------------------------------------------
// Reset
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
// Generate ID
// --------------------------------------------------

export function genId(prefix: string = 'id'): string {
  return `${prefix}-${Date.now()}-${Math.floor(
    Math.random() * 1000
  )}`;
}
