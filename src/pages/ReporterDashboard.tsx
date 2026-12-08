
// @ts-nocheck
import { useState } from 'react';

import {
  LayoutDashboard,
  User,
  ShieldCheck,
  FilePlus2,
  FileText,
  CheckCircle2,
  Clock,
  XCircle,
  LogOut,
  Eye,
  Trash2,
  Edit3,
  Send,
  Save,
  X,
  Newspaper,
  AlertCircle,
  ImagePlus,
  Upload,
  Plus,
} from 'lucide-react';

import { useApp } from '../context';

import {
  loadSubmissions,
  updateSubmission,
  deleteSubmission,
  saveCustomArticle,
  updateReporter,
  genId,
} from '../storage';

import {
  CATEGORIES,
  DISTRICTS,
  LOCATIONS,
} from '../types';

import {
  LANG_LABELS,
  formatDate,
  formatDateTime,
  readFileAsDataURL,
} from '../utils';

// --------------------------------------------------
// REPORTER DASHBOARD
// --------------------------------------------------

export function ReporterDashboardPage() {
  const { currentReporter, logout, showToast, navigate } = useApp();

  const [tab, setTab] = useState('overview');
  const [editing, setEditing] = useState(null);
  const [, force] = useState(0);

  const refresh = () => force((n) => n + 1);

  if (!currentReporter) {
    return (
      <div className="max-w-md mx-auto py-20 text-center">
        <p className="text-news-slate">
          Reporter session expired. Please log in again.
        </p>

        <button
          onClick={() => navigate({ name: 'reporterLogin' })}
          className="mt-4 bg-[#d71920] text-white px-5 py-2 rounded font-semibold"
        >
          Reporter Login
        </button>
      </div>
    );
  }

  if (currentReporter.verificationStatus !== 'Approved') {
    return <NotApproved reporter={currentReporter} />;
  }

  const subs = loadSubmissions().filter(
    (s) => s.reporterId === currentReporter.id
  );

  const published = subs.filter(
    (s) => s.status === 'published'
  );

  const pending = subs.filter(
    (s) => s.status === 'pending'
  );

  const rejected = subs.filter(
    (s) => s.status === 'rejected'
  );

  const tabs = [
    { id: 'overview', label: 'Overview', icon: <LayoutDashboard size={16} /> },
    { id: 'create', label: 'Create News', icon: <FilePlus2 size={16} /> },
    {
      id: 'submitted',
      label: 'My Submissions',
      icon: <FileText size={16} />,
      count: subs.filter((s) => !s.isDraft).length,
    },
    {
      id: 'published',
      label: 'Published',
      icon: <CheckCircle2 size={16} />,
      count: published.length,
    },
    {
      id: 'pending',
      label: 'Pending',
      icon: <Clock size={16} />,
      count: pending.length,
    },
    {
      id: 'rejected',
      label: 'Rejected',
      icon: <XCircle size={16} />,
      count: rejected.length,
    },
    { id: 'profile', label: 'Profile', icon: <User size={16} /> },
    { id: 'verification', label: 'Verification', icon: <ShieldCheck size={16} /> },
  ];

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 py-6">

      {/* Reporter Header */}
      <div className="bg-[#003478] text-white rounded-lg p-5 mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-news-red flex items-center justify-center text-white font-bold overflow-hidden">
            {currentReporter.photo ? (
              <img
                src={currentReporter.photo}
                alt=""
                className="w-full h-full object-cover"
              />
            ) : (
              currentReporter.fullName[0]
            )}
          </div>

          <div>
            <h1 className="font-headline text-2xl font-bold">
              {currentReporter.fullName}
            </h1>

            <div className="text-sm opacity-80">
              {currentReporter.reporterId} · {currentReporter.district}
            </div>
          </div>
        </div>

        <button
          onClick={() => logout()}
          className="bg-white/10 hover:bg-[#d71920] px-4 py-2 rounded text-sm font-semibold flex items-center gap-2 transition-colors"
        >
          <LogOut size={16} />
          Logout
        </button>
      </div>

      {/* Dashboard Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-[220px_1fr] gap-5">

        {/* Sidebar */}
        <aside className="bg-white rounded-lg shadow-card p-3 h-fit lg:sticky lg:top-44">
          <nav className="flex lg:flex-col gap-1 overflow-x-auto no-scrollbar">
            {tabs.map((tb) => (
              <button
                key={tb.id}
                onClick={() => {
                  setTab(tb.id);
                  setEditing(null);
                }}
                className={`flex items-center gap-2 px-3 py-2.5 rounded text-sm font-medium whitespace-nowrap transition-colors ${
                  tab === tb.id
                    ? 'bg-[#d71920] text-white'
                    : 'text-news-ink hover:bg-news-ash/60'
                }`}
              >
                {tb.icon}
                {tb.label}

                {tb.count !== undefined && tb.count > 0 && (
                  <span
                    className={`ml-auto text-xs rounded-full px-1.5 ${
                      tab === tb.id
                        ? 'bg-white/20'
                        : 'bg-news-ash'
                    }`}
                  >
                    {tb.count}
                  </span>
                )}
              </button>
            ))}
          </nav>
        </aside>

        {/* Main Content */}
        <section className="bg-white rounded-lg shadow-card p-5">

          {tab === 'overview' && (
            <Overview
              subs={subs}
              published={published}
              pending={pending}
              rejected={rejected}
              onCreate={() => setTab('create')}
            />
          )}

          {tab === 'create' && (
            <CreateNewsForm
              reporter={currentReporter}
              editing={editing}
              onDone={() => {
                setEditing(null);
                setTab('submitted');
                refresh();
              }}
            />
          )}

          {tab === 'submitted' && (
            <SubmissionList
              subs={subs.filter((s) => !s.isDraft)}
              onEdit={(s) => {
                setEditing(s);
                setTab('create');
              }}
              onDelete={(id) => {
                deleteSubmission(id);
                refresh();
                showToast('Submission deleted');
              }}
              onPublish={refresh}
            />
          )}

          {tab === 'published' && (
            <SubmissionList
              subs={published}
              onEdit={(s) => {
                setEditing(s);
                setTab('create');
              }}
              onDelete={(id) => {
                deleteSubmission(id);
                refresh();
                showToast('Published submission deleted');
              }}
              onPublish={refresh}
            />
          )}

          {tab === 'pending' && (
            <SubmissionList
              subs={pending}
              onEdit={(s) => {
                setEditing(s);
                setTab('create');
              }}
              onDelete={(id) => {
                deleteSubmission(id);
                refresh();
                showToast('Submission deleted');
              }}
              onPublish={refresh}
            />
          )}

          {tab === 'rejected' && (
            <SubmissionList
              subs={rejected}
              onEdit={(s) => {
                setEditing(s);
                setTab('create');
              }}
              onDelete={(id) => {
                deleteSubmission(id);
                refresh();
                showToast('Rejected submission deleted');
              }}
              onPublish={refresh}
            />
          )}

          {tab === 'profile' && <ReporterProfile />}

          {tab === 'verification' && <VerificationPanel />}

        </section>
      </div>
    </div>
  );
}

// --------------------------------------------------
// STAT CARD
// --------------------------------------------------

function StatCard({ label, value, icon, color }) {
  return (
    <div className="bg-white border border-news-ash rounded-lg p-4">
      <div className={`w-10 h-10 rounded-full flex items-center justify-center mb-2 ${color}`}>
        {icon}
      </div>

      <div className="text-2xl font-bold text-news-ink">
        {value}
      </div>

      <div className="text-xs text-news-slate font-medium">
        {label}
      </div>
    </div>
  );
}

// --------------------------------------------------
// OVERVIEW
// --------------------------------------------------

function Overview({
  subs,
  published,
  pending,
  rejected,
  onCreate,
}) {
  const recent = [...subs]
    .sort((a, b) => +new Date(b.date) - +new Date(a.date))
    .slice(0, 5);

  return (
    <div>
      <h2 className="font-headline text-xl font-bold mb-4">
        Dashboard Overview
      </h2>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        <StatCard
          label="Total Submissions"
          value={subs.length}
          icon={<FileText size={18} className="text-news-ink" />}
          color="bg-news-ash"
        />

        <StatCard
          label="Published"
          value={published.length}
          icon={<CheckCircle2 size={18} className="text-green-600" />}
          color="bg-green-100"
        />

        <StatCard
          label="Pending"
          value={pending.length}
          icon={<Clock size={18} className="text-amber-600" />}
          color="bg-amber-100"
        />

        <StatCard
          label="Rejected"
          value={rejected.length}
          icon={<XCircle size={18} className="text-news-red" />}
          color="bg-news-red/10"
        />
      </div>

      <button
        onClick={onCreate}
        className="w-full bg-[#d71920] hover:bg-news-red text-white font-semibold py-2.5 rounded mb-6 flex items-center justify-center gap-2"
      >
        <FilePlus2 size={18} />
        Create New News Article
      </button>

      <h3 className="font-headline text-lg font-bold mb-3">
        Recent Submissions
      </h3>

      {recent.length === 0 ? (
        <div className="text-center py-8 text-news-slate text-sm border border-dashed border-news-ash rounded-lg">
          No submissions yet. Click "Create New News Article" to begin.
        </div>
      ) : (
        <div className="space-y-2">
          {recent.map((s) => (
            <div
              key={s.id}
              className="flex items-center justify-between border border-news-ash rounded-lg p-3"
            >
              <div className="min-w-0">
                <div className="font-semibold text-sm text-news-ink truncate">
                  {s.headline || '(untitled draft)'}
                </div>

                <div className="text-xs text-news-slate">
                  {s.category} · {formatDate(s.date)}

                  {s.isBreakingNews && (
                    <span className="ml-2 text-red-600 font-bold">
                      · Breaking News
                    </span>
                  )}
                </div>
              </div>

              <StatusBadge
                status={s.status}
                draft={s.isDraft}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// --------------------------------------------------
// STATUS BADGE
// --------------------------------------------------

function StatusBadge({ status, draft }) {
  if (draft) {
    return (
      <span className="text-xs bg-gray-200 text-gray-700 px-2 py-0.5 rounded font-semibold">
        Draft
      </span>
    );
  }

  if (status === 'published') {
    return (
      <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded font-semibold flex items-center gap-1">
        <CheckCircle2 size={12} />
        Published
      </span>
    );
  }

  if (status === 'pending') {
    return (
      <span className="text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded font-semibold flex items-center gap-1">
        <Clock size={12} />
        Pending
      </span>
    );
  }

  return (
    <span className="text-xs bg-[#d71920]/10 text-news-red px-2 py-0.5 rounded font-semibold flex items-center gap-1">
      <XCircle size={12} />
      Rejected
    </span>
  );
}

// --------------------------------------------------
// CREATE NEWS FORM - MULTI-LANGUAGE + MULTIPLE IMAGES
// --------------------------------------------------

function CreateNewsForm({ reporter, editing, onDone }) {
  const { showToast } = useApp();

  const existingImages =
    editing?.images?.length > 0
      ? editing.images
      : editing?.image
        ? [editing.image]
        : [];

  const [form, setForm] = useState({
    headline: editing?.headline ?? '',
    summary: editing?.summary ?? '',
    content: editing?.content ?? '',

    // Telugu and Hindi article translations
    translations: {
      te: {
        headline: editing?.translations?.te?.headline ?? '',
        summary: editing?.translations?.te?.summary ?? '',
        content: editing?.translations?.te?.content ?? '',
      },
      hi: {
        headline: editing?.translations?.hi?.headline ?? '',
        summary: editing?.translations?.hi?.summary ?? '',
        content: editing?.translations?.hi?.content ?? '',
      },
    },

    category: editing?.category ?? 'Politics',
    location: editing?.location ?? LOCATIONS[0],
    district: editing?.district ?? DISTRICTS[0],
    language: editing?.language ?? 'en',
    image: editing?.image ?? existingImages[0] ?? '',
    images: existingImages,
    videoName: editing?.videoName ?? '',

    mentionReporterName: editing?.mentionReporterName !== false,

    isBreakingNews: editing?.isBreakingNews === true,
  });

  const [previewOpen, setPreviewOpen] = useState(false);
  const [errors, setErrors] = useState({});

  const set = (key, value) => {
    setForm((f) => ({
      ...f,
      [key]: value,
    }));
  };

  // Update translated fields
  const setTranslation = (language, field, value) => {
    setForm((current) => ({
      ...current,
      translations: {
        ...current.translations,
        [language]: {
          ...current.translations[language],
          [field]: value,
        },
      },
    }));
  };

  // Validate form
  const validate = (forDraft) => {
    const e = {};

    if (!form.headline.trim()) {
      e.headline = 'Headline required';
    }

    if (!forDraft) {
      if (!form.summary.trim()) {
        e.summary = 'Short description required';
      }

      if (form.content.trim().length < 50) {
        e.content = 'Full content must be at least 50 characters';
      }
    }

    setErrors(e);

    return Object.keys(e).length === 0;
  };

  // Add multiple images: maximum 5 images, 5 MB each.
  const onImages = async (event) => {
    const files = Array.from(event.target.files || []);
    if (!files.length) return;

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
    const MAX_IMAGES = 5;

    const remainingSlots = Math.max(0, MAX_IMAGES - (form.images?.length || 0));
    if (remainingSlots === 0) {
      showToast('You can upload a maximum of 5 images');
      event.target.value = '';
      return;
    }

    const selectedFiles = files.slice(0, remainingSlots);
    if (files.length > remainingSlots) {
      showToast(`Only ${remainingSlots} more image(s) can be added. Maximum is 5.`);
    }

    const validFiles = [];
    for (const file of selectedFiles) {
      if (!allowedTypes.includes(file.type)) {
        showToast(`${file.name}: use JPG, JPEG, PNG or WEBP format`);
        continue;
      }
      if (file.size > MAX_IMAGE_SIZE) {
        showToast(`${file.name}: image must not exceed 5 MB`);
        continue;
      }
      validFiles.push(file);
    }

    try {
      const convertedImages = await Promise.all(
        validFiles.map((file) => readFileAsDataURL(file))
      );

      setForm((current) => {
        const combined = [...(current.images || []), ...convertedImages];
        const uniqueImages = [...new Set(combined)].slice(0, MAX_IMAGES);
        return {
          ...current,
          images: uniqueImages,
          image: uniqueImages[0] || '',
        };
      });

      if (convertedImages.length > 0) {
        showToast(`${convertedImages.length} image(s) added`);
      }
    } catch {
      showToast('Unable to read selected images');
    }

    event.target.value = '';
  };

  // Remove one image
  const removeImage = (index) => {
    setForm((current) => {
      const updatedImages = current.images.filter(
        (_, imageIndex) => imageIndex !== index
      );

      return {
        ...current,
        images: updatedImages,
        image: updatedImages[0] || '',
      };
    });
  };

  // Video upload: MP4, WebM or MOV; maximum 50 MB and 2 minutes.
  const onVideo = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const allowedTypes = ['video/mp4', 'video/webm', 'video/quicktime'];
    const MAX_VIDEO_SIZE = 50 * 1024 * 1024;
    const MAX_VIDEO_DURATION = 120;

    if (!allowedTypes.includes(file.type)) {
      showToast('Please select an MP4, WebM or MOV video');
      event.target.value = '';
      return;
    }

    if (file.size > MAX_VIDEO_SIZE) {
      showToast('Video must not exceed 50 MB');
      event.target.value = '';
      return;
    }

    const videoUrl = URL.createObjectURL(file);
    const videoElement = document.createElement('video');
    videoElement.preload = 'metadata';

    videoElement.onloadedmetadata = () => {
      URL.revokeObjectURL(videoUrl);
      if (!Number.isFinite(videoElement.duration) || videoElement.duration > MAX_VIDEO_DURATION) {
        showToast('Video duration must not exceed 2 minutes');
        event.target.value = '';
        return;
      }

      set('videoName', file.name);
      showToast('Video selected successfully');
      event.target.value = '';
    };

    videoElement.onerror = () => {
      URL.revokeObjectURL(videoUrl);
      showToast('Unable to read this video. Please select another file.');
      event.target.value = '';
    };

    videoElement.src = videoUrl;
  };

  // Save draft or submit news
  const save = (asDraft, status) => {
    if (!validate(asDraft)) {
      showToast('Please fix the errors before saving');
      return;
    }

    const allImages = form.images || [];

    const sub = {
      id: editing?.id ?? genId('sub'),

      headline: form.headline.trim(),
      summary: form.summary.trim(),
      content: form.content.trim(),

      // Save all article translations
      translations: {
        te: {
          headline: form.translations.te.headline.trim(),
          summary: form.translations.te.summary.trim(),
          content: form.translations.te.content.trim(),
        },
        hi: {
          headline: form.translations.hi.headline.trim(),
          summary: form.translations.hi.summary.trim(),
          content: form.translations.hi.content.trim(),
        },
      },

      category: form.category,
      location: form.location,
      district: form.district,
      language: form.language,

      image: allImages[0] || '',
      images: allImages,

      videoName: form.videoName,

      mentionReporterName: form.mentionReporterName,

      isBreakingNews: form.isBreakingNews === true,

      reporterId: reporter.id,
      reporterName: reporter.fullName,

      date: editing?.date ?? new Date().toISOString(),
      status,
      isDraft: asDraft,
    };

    updateSubmission(sub);

    showToast(
      asDraft
        ? 'Draft saved'
        : 'News submitted for admin review'
    );

    onDone();
  };

  const validCats = CATEGORIES.filter(
    (c) => !['Home', 'Latest News', 'Headlines'].includes(c)
  );

  return (
    <div>
      <h2 className="font-headline text-xl font-bold mb-4">
        {editing ? 'Edit News' : 'Create News Article'}
      </h2>

      <div className="space-y-4">

        {/* ENGLISH HEADLINE */}
        <div>
          <label className="block text-sm font-semibold text-news-ink mb-1">
            English News Headline
          </label>

          <input
            value={form.headline}
            onChange={(e) => set('headline', e.target.value)}
            placeholder="Enter the English headline"
            className={inputCls}
          />

          {errors.headline && (
            <p className="text-xs text-news-red mt-1">
              {errors.headline}
            </p>
          )}
        </div>

        {/* ENGLISH SUMMARY */}
        <div>
          <label className="block text-sm font-semibold text-news-ink mb-1">
            English Short Description
          </label>

          <textarea
            value={form.summary}
            onChange={(e) => set('summary', e.target.value)}
            rows={2}
            placeholder="Enter a short English description"
            className={inputCls}
          />

          {errors.summary && (
            <p className="text-xs text-news-red mt-1">
              {errors.summary}
            </p>
          )}
        </div>

        {/* ENGLISH CONTENT */}
        <div>
          <label className="block text-sm font-semibold text-news-ink mb-1">
            English Full News Content
          </label>

          <textarea
            value={form.content}
            onChange={(e) => set('content', e.target.value)}
            rows={7}
            placeholder="Write the full English article"
            className={inputCls}
          />

          {errors.content && (
            <p className="text-xs text-news-red mt-1">
              {errors.content}
            </p>
          )}
        </div>

        {/* ARTICLE TRANSLATIONS */}
        <div className="border-2 border-blue-200 rounded-lg p-4 bg-blue-50/40">

          <div className="mb-4">
            <h3 className="font-bold text-news-ink text-lg">
              Article Translations
            </h3>

            <p className="text-xs text-news-slate mt-1">
              Enter the Telugu and Hindi versions of your English article.
              These fields are optional.
            </p>
          </div>

          {/* TELUGU */}
          <div className="bg-white border border-news-ash rounded-lg p-4 mb-4">

            <h4 className="font-bold text-lg text-green-700 mb-3">
              తెలుగు - Telugu
            </h4>

            <div className="space-y-3">

              <div>
                <label className="block text-sm font-semibold text-news-ink mb-1">
                  Telugu Headline
                </label>

                <input
                  value={form.translations.te.headline}
                  onChange={(e) =>
                    setTranslation('te', 'headline', e.target.value)
                  }
                  placeholder="తెలుగు వార్త శీర్షికను నమోదు చేయండి"
                  className={inputCls}
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-news-ink mb-1">
                  Telugu Short Description
                </label>

                <textarea
                  value={form.translations.te.summary}
                  onChange={(e) =>
                    setTranslation('te', 'summary', e.target.value)
                  }
                  rows={2}
                  placeholder="తెలుగులో సంక్షిప్త వివరణ రాయండి"
                  className={inputCls}
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-news-ink mb-1">
                  Telugu Full News Content
                </label>

                <textarea
                  value={form.translations.te.content}
                  onChange={(e) =>
                    setTranslation('te', 'content', e.target.value)
                  }
                  rows={6}
                  placeholder="పూర్తి వార్తను తెలుగులో రాయండి"
                  className={inputCls}
                />
              </div>

            </div>
          </div>

          {/* HINDI */}
          <div className="bg-white border border-news-ash rounded-lg p-4">

            <h4 className="font-bold text-lg text-orange-700 mb-3">
              हिन्दी - Hindi
            </h4>

            <div className="space-y-3">

              <div>
                <label className="block text-sm font-semibold text-news-ink mb-1">
                  Hindi Headline
                </label>

                <input
                  value={form.translations.hi.headline}
                  onChange={(e) =>
                    setTranslation('hi', 'headline', e.target.value)
                  }
                  placeholder="हिंदी समाचार शीर्षक दर्ज करें"
                  className={inputCls}
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-news-ink mb-1">
                  Hindi Short Description
                </label>

                <textarea
                  value={form.translations.hi.summary}
                  onChange={(e) =>
                    setTranslation('hi', 'summary', e.target.value)
                  }
                  rows={2}
                  placeholder="हिंदी में संक्षिप्त विवरण लिखें"
                  className={inputCls}
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-news-ink mb-1">
                  Hindi Full News Content
                </label>

                <textarea
                  value={form.translations.hi.content}
                  onChange={(e) =>
                    setTranslation('hi', 'content', e.target.value)
                  }
                  rows={6}
                  placeholder="पूरी खबर हिंदी में लिखें"
                  className={inputCls}
                />
              </div>

            </div>
          </div>
        </div>

        {/* CATEGORY, LOCATION, DISTRICT */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">

          <div>
            <label className="block text-sm font-semibold text-news-ink mb-1">
              Category
            </label>

            <select
              value={form.category}
              onChange={(e) => set('category', e.target.value)}
              className={inputCls}
            >
              {validCats.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-news-ink mb-1">
              Location
            </label>

            <select
              value={form.location}
              onChange={(e) => set('location', e.target.value)}
              className={inputCls}
            >
              {LOCATIONS.map((l) => (
                <option key={l} value={l}>
                  {l}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-news-ink mb-1">
              District
            </label>

            <select
              value={form.district}
              onChange={(e) => set('district', e.target.value)}
              className={inputCls}
            >
              {DISTRICTS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* LANGUAGE */}
        <div>
          <label className="block text-sm font-semibold text-news-ink mb-1">
            Original Article Language
          </label>

          <select
            value={form.language}
            onChange={(e) => set('language', e.target.value)}
            className={inputCls}
          >
            {Object.keys(LANG_LABELS).map((l) => (
              <option key={l} value={l}>
                {LANG_LABELS[l]}
              </option>
            ))}
          </select>
        </div>

        {/* BREAKING NEWS OPTION */}
        <div className="border-2 border-red-200 rounded-lg p-4 bg-red-50">
          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={form.isBreakingNews}
              onChange={(e) =>
                set('isBreakingNews', e.target.checked)
              }
              className="w-5 h-5 mt-0.5 accent-[#d71920]"
            />

            <div className="flex-1">
              <span className="flex items-center gap-2 text-sm font-bold text-[#d71920]">
                <AlertCircle size={17} />
                Mark as Breaking News
              </span>

              <p className="text-xs text-news-slate mt-1">
                Select this option if your article contains urgent and
                important news. The headline will appear in the homepage
                Breaking News Banner only after admin approval and publication.
              </p>
            </div>
          </label>

          {form.isBreakingNews && (
            <div className="mt-3 bg-white border border-red-200 rounded p-2">
              <p className="text-xs font-semibold text-red-700">
                Breaking News requested. Waiting for admin approval.
              </p>
            </div>
          )}
        </div>

        {/* IMAGE AND VIDEO UPLOAD */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

          {/* MULTIPLE IMAGE UPLOAD */}
          <div className="sm:col-span-2">

            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <label className="block text-sm font-semibold text-news-ink">
                Upload News Images
              </label>

              <span className="text-xs text-news-slate">
                {form.images.length}/5 image(s) selected
              </span>
            </div>

            <div className="border-2 border-dashed border-news-ash rounded-lg p-4 bg-gray-50">

              <label className="flex flex-col items-center justify-center text-center cursor-pointer py-5 hover:text-news-red transition-colors">

                <div className="w-12 h-12 rounded-full bg-news-red/10 text-news-red flex items-center justify-center mb-2">
                  <ImagePlus size={25} />
                </div>

                <span className="text-sm font-bold text-news-ink">
                  Select Multiple Images
                </span>

                <span className="text-xs text-news-slate mt-1">
                  Maximum 5 images · 5 MB per image
                </span>

                <span className="text-xs text-news-red font-semibold mt-2">
                  JPG · JPEG · PNG · WEBP · Max 5 MB each
                </span>

                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  onChange={onImages}
                  className="hidden"
                />
              </label>

              {form.images.length > 0 && (
                <div className="mt-4 border-t border-news-ash pt-4">

                  <div className="flex items-center justify-between mb-3">
                    <h4 className="text-sm font-bold text-news-ink">
                      Selected Images
                    </h4>

                    <span className="text-xs text-news-slate">
                      {form.images.length} selected
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">

                    {form.images.map((image, index) => (
                      <div
                        key={`${index}-${image.slice(0, 30)}`}
                        className="relative group border border-news-ash rounded-lg overflow-hidden bg-white"
                      >
                        <img
                          src={image}
                          alt={`News image ${index + 1}`}
                          className="w-full h-28 object-cover"
                        />

                        {index === 0 && (
                          <span className="absolute left-1.5 bottom-1.5 bg-[#003478] text-white text-[10px] px-2 py-1 rounded">
                            Main Image
                          </span>
                        )}

                        <button
                          type="button"
                          onClick={() => removeImage(index)}
                          title="Remove image"
                          aria-label={`Remove image ${index + 1}`}
                          className="absolute top-1.5 right-1.5 w-7 h-7 rounded-full bg-red-600 hover:bg-red-700 text-white flex items-center justify-center shadow"
                        >
                          <X size={15} />
                        </button>

                        <div className="px-2 py-1.5 text-xs text-news-slate truncate">
                          Image {index + 1}
                        </div>
                      </div>
                    ))}

                    <label className="min-h-[130px] border-2 border-dashed border-news-red/50 hover:border-news-red rounded-lg flex flex-col items-center justify-center cursor-pointer bg-news-red/5 hover:bg-news-red/10 transition-colors">

                      <div className="w-9 h-9 rounded-full bg-white text-news-red flex items-center justify-center mb-1">
                        <Plus size={22} />
                      </div>

                      <span className="text-xs font-bold text-news-red">
                        Add More Images
                      </span>

                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        multiple
                        onChange={onImages}
                        className="hidden"
                      />
                    </label>

                  </div>

                  <p className="text-[11px] text-news-slate mt-3">
                    The first image will be used as the main article image.
                    Other images will be saved as additional article images.
                  </p>
                </div>
              )}

              {form.images.length === 0 && (
                <p className="text-xs text-center text-news-slate mt-1">
                  No images selected yet.
                </p>
              )}

            </div>
          </div>

          {/* VIDEO UPLOAD */}
          <div>
            <label className="block text-sm font-semibold text-news-ink mb-1">
              Upload News Video
            </label>

            <label className="block border-2 border-dashed border-news-ash rounded-lg p-4 text-center hover:border-news-red cursor-pointer text-sm text-news-slate">
              <Upload size={20} className="mx-auto mb-2" />

              {form.videoName
                ? `Video: ${form.videoName}`
                : 'Click to select video'}

              <input
                type="file"
                accept="video/mp4,video/webm,video/quicktime"
                onChange={onVideo}
                className="hidden"
              />
            </label>

            <p className="text-[11px] text-news-slate mt-1">
              MP4 · WebM · MOV | Maximum 50 MB | Maximum duration 2 minutes.
            </p>
            <p className="text-[11px] text-amber-700 mt-1">
              Demo mode: only the video file name is saved; the video itself is not uploaded to a server.
            </p>
          </div>

          {/* REPORTER NAME VISIBILITY */}
          <div>
            <label className="block text-sm font-semibold text-news-ink mb-1">
              Mention Your Name in News Article?
            </label>

            <div className="border-2 border-news-ash rounded-lg p-4 bg-gray-50 h-[calc(100%-24px)]">

              <p className="text-xs text-news-slate mb-3">
                Choose whether your name should appear below the published news article.
              </p>

              <div className="flex flex-wrap gap-4">

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="mentionReporterName"
                    checked={form.mentionReporterName === true}
                    onChange={() => set('mentionReporterName', true)}
                    className="w-4 h-4 accent-[#d71920]"
                  />

                  <span className="text-sm font-semibold text-news-ink">
                    Yes
                  </span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="mentionReporterName"
                    checked={form.mentionReporterName === false}
                    onChange={() => set('mentionReporterName', false)}
                    className="w-4 h-4 accent-[#d71920]"
                  />

                  <span className="text-sm font-semibold text-news-ink">
                    No
                  </span>
                </label>

              </div>

              <div className="mt-3 p-2 rounded bg-white border border-news-ash">

                {form.mentionReporterName ? (
                  <p className="text-xs text-green-700 font-medium">
                    <CheckCircle2 size={14} className="inline mr-1" />
                    Your name ({reporter.fullName}) will appear below the article.
                  </p>
                ) : (
                  <p className="text-xs text-news-red font-medium">
                    <XCircle size={14} className="inline mr-1" />
                    Your name will be hidden from the published article.
                  </p>
                )}

              </div>
            </div>
          </div>

        </div>

        {/* ACTION BUTTONS */}
        <div className="flex flex-wrap gap-2 pt-3 border-t border-news-ash">

          <button
            onClick={() => save(true, 'draft')}
            className="flex-1 min-w-[120px] bg-news-ash hover:bg-news-ash/70 text-news-ink font-semibold py-2.5 rounded text-sm flex items-center justify-center gap-2"
          >
            <Save size={16} />
            Save Draft
          </button>

          <button
            onClick={() => setPreviewOpen(true)}
            className="flex-1 min-w-[120px] border-2 border-news-ink text-news-ink font-semibold py-2.5 rounded text-sm flex items-center justify-center gap-2 hover:bg-news-ink hover:text-white transition-colors"
          >
            <Eye size={16} />
            Preview
          </button>

          <button
            onClick={() => save(false, 'pending')}
            className="flex-1 min-w-[120px] bg-news-red hover:bg-[#d71920] text-white font-semibold py-2.5 rounded text-sm flex items-center justify-center gap-2"
          >
            <Send size={16} />
            Submit News
          </button>

        </div>
      </div>

      {/* PREVIEW MODAL */}
      {previewOpen && (
        <PreviewModal
          form={form}
          reporterName={reporter.fullName}
          onClose={() => setPreviewOpen(false)}
        />
      )}
    </div>
  );
}

// --------------------------------------------------
// PREVIEW MODAL - ENGLISH, TELUGU, HINDI
// --------------------------------------------------

function PreviewModal({ form, reporterName, onClose }) {
  const previewImages =
    form.images?.length > 0
      ? form.images
      : form.image
        ? [form.image]
        : [];

  return (
    <div
      className="fixed inset-0 bg-black/60 z-[60] flex items-start justify-center p-4 overflow-auto"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-lg max-w-3xl w-full my-8"
        onClick={(e) => e.stopPropagation()}
      >

        <div className="flex items-center justify-between p-4 border-b border-news-ash">
          <h3 className="font-headline text-lg font-bold flex items-center gap-2">
            <Eye size={18} />
            News Preview
          </h3>

          <button
            onClick={onClose}
            className="text-news-slate hover:text-news-ink"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-6">

          <div className="text-xs uppercase tracking-wider text-news-red font-bold mb-1">
            {form.category}
          </div>

          {form.isBreakingNews && (
            <div className="mb-3">
              <span className="inline-flex items-center gap-1.5 bg-red-100 text-red-700 text-xs font-bold px-3 py-1.5 rounded">
                <AlertCircle size={14} />
                BREAKING NEWS REQUESTED
              </span>
            </div>
          )}

          {/* ARTICLE IMAGES */}
          {previewImages.length > 0 && (
            <div className="mt-4 space-y-3">

              <img
                src={previewImages[0]}
                alt="Main news image"
                className="w-full max-h-[420px] object-cover rounded"
              />

              {previewImages.length > 1 && (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {previewImages.slice(1).map((image, index) => (
                    <img
                      key={index}
                      src={image}
                      alt={`Additional news image ${index + 2}`}
                      className="w-full h-36 object-cover rounded"
                    />
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ENGLISH */}
          <div className="mt-5 border rounded-lg p-4">
            <h3 className="font-bold text-lg mb-3 text-blue-700">
              English Article
            </h3>

            <h1 className="font-headline text-2xl font-bold text-news-ink">
              {form.headline || '(headline)'}
            </h1>

            {form.summary && (
              <p className="text-news-slate mt-2">
                {form.summary}
              </p>
            )}

            <div className="whitespace-pre-wrap mt-4 text-news-ink">
              {form.content || '(no content)'}
            </div>
          </div>

          {/* TELUGU */}
          {(form.translations?.te?.headline ||
            form.translations?.te?.summary ||
            form.translations?.te?.content) && (
            <div className="mt-5 border border-green-200 rounded-lg p-4">
              <h3 className="font-bold text-lg text-green-700 mb-3">
                తెలుగు - Telugu Article
              </h3>

              <h2 className="font-headline text-xl font-bold text-news-ink">
                {form.translations.te.headline}
              </h2>

              {form.translations.te.summary && (
                <p className="text-news-slate mt-2">
                  {form.translations.te.summary}
                </p>
              )}

              <div className="whitespace-pre-wrap mt-4 text-news-ink">
                {form.translations.te.content}
              </div>
            </div>
          )}

          {/* HINDI */}
          {(form.translations?.hi?.headline ||
            form.translations?.hi?.summary ||
            form.translations?.hi?.content) && (
            <div className="mt-5 border border-orange-200 rounded-lg p-4">
              <h3 className="font-bold text-lg text-orange-700 mb-3">
                हिन्दी - Hindi Article
              </h3>

              <h2 className="font-headline text-xl font-bold text-news-ink">
                {form.translations.hi.headline}
              </h2>

              {form.translations.hi.summary && (
                <p className="text-news-slate mt-2">
                  {form.translations.hi.summary}
                </p>
              )}

              <div className="whitespace-pre-wrap mt-4 text-news-ink">
                {form.translations.hi.content}
              </div>
            </div>
          )}

          <div className="text-xs text-news-slate mt-4 border-y border-news-ash py-2">
            {form.mentionReporterName && (
              <span className="font-semibold">
                Reported by: {reporterName} ·{' '}
              </span>
            )}

            {formatDateTime(new Date().toISOString())}
          </div>

        </div>
      </div>
    </div>
  );
}

// --------------------------------------------------
// SUBMISSION LIST
// --------------------------------------------------

function SubmissionList({
  subs,
  onEdit,
  onDelete,
  onPublish,
}) {
  if (subs.length === 0) {
    return (
      <div className="text-center py-12 text-news-slate border border-dashed border-news-ash rounded-lg">
        Nothing here yet.
      </div>
    );
  }

  const sorted = [...subs].sort(
    (a, b) => +new Date(b.date) - +new Date(a.date)
  );

  return (
    <div className="space-y-3">
      {sorted.map((s) => {
        const images =
          s.images?.length > 0
            ? s.images
            : s.image
              ? [s.image]
              : [];

        return (
          <div
            key={s.id}
            className="border border-news-ash rounded-lg p-4"
          >

            <div className="flex items-start justify-between gap-3 flex-wrap">

              <div className="min-w-0 flex-1">

                <h3 className="font-headline text-lg font-bold text-news-ink">
                  {s.headline}
                </h3>

                <p className="text-sm text-news-slate line-clamp-2">
                  {s.summary}
                </p>

                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-news-slate mt-2">
                  <span className="bg-[#d71920]/10 text-news-red font-semibold px-2 py-0.5 rounded">
                    {s.category}
                  </span>

                  {s.isBreakingNews === true && (
                    <span className="bg-red-100 text-red-700 font-bold px-2 py-0.5 rounded flex items-center gap-1">
                      <AlertCircle size={12} />
                      Breaking News
                    </span>
                  )}

                  <span>
                    {s.location} · {s.district}
                  </span>

                  <span>{formatDate(s.date)}</span>

                  {images.length > 0 && (
                    <span className="flex items-center gap-1">
                      <ImagePlus size={13} />
                      {images.length} image(s)
                    </span>
                  )}

                  <span className={`font-semibold ${
                    s.mentionReporterName === false
                      ? 'text-news-red'
                      : 'text-green-700'
                  }`}>
                    Reporter name: {s.mentionReporterName === false ? 'Hidden' : 'Visible'}
                  </span>

                  {s.translations?.te?.headline && (
                    <span className="text-green-700 font-semibold">
                      Telugu available
                    </span>
                  )}

                  {s.translations?.hi?.headline && (
                    <span className="text-orange-700 font-semibold">
                      Hindi available
                    </span>
                  )}
                </div>
              </div>

              <StatusBadge
                status={s.status}
                draft={s.isDraft}
              />
            </div>

            {images.length > 0 && (
              <div className="flex gap-2 mt-3 overflow-x-auto">
                {images.slice(0, 5).map((image, index) => (
                  <img
                    key={index}
                    src={image}
                    alt={`News image ${index + 1}`}
                    className="w-16 h-16 rounded object-cover border border-news-ash shrink-0"
                  />
                ))}

                {images.length > 5 && (
                  <div className="w-16 h-16 rounded bg-news-ash flex items-center justify-center text-xs font-bold text-news-slate shrink-0">
                    +{images.length - 5}
                  </div>
                )}
              </div>
            )}

            <div className="flex flex-wrap gap-2 mt-3 pt-3 border-t border-news-ash">

              <button
                onClick={() => onEdit(s)}
                className="text-xs font-semibold text-news-ink hover:text-news-red flex items-center gap-1"
              >
                <Edit3 size={14} />
                Edit
              </button>

              <button
                onClick={() => onDelete(s.id)}
                className="text-xs font-semibold text-news-red hover:underline flex items-center gap-1"
              >
                <Trash2 size={14} />
                Delete
              </button>

              {s.status === 'pending' && (
                <span className="text-xs text-amber-700 font-semibold flex items-center gap-1 ml-auto">
                  <Clock size={14} />
                  Waiting for Admin Approval
                </span>
              )}

              {s.status === 'published' && (
                <span className="text-xs text-green-700 font-semibold flex items-center gap-1 ml-auto">
                  <CheckCircle2 size={14} />
                  Live on public feed
                </span>
              )}

              {s.status === 'rejected' && (
                <span className="text-xs text-red-700 font-semibold flex items-center gap-1 ml-auto">
                  <XCircle size={14} />
                  Rejected by Admin
                </span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// --------------------------------------------------
// PUBLISH SUBMISSION
// --------------------------------------------------

function publishSubmission(s) {
  const publishedSubmission = {
    ...s,
    status: 'published',
    isDraft: false,
  };

  updateSubmission(publishedSubmission);

  const allImages =
    s.images?.length > 0
      ? s.images
      : s.image
        ? [s.image]
        : [];

  const mentionReporterName = s.mentionReporterName !== false;

  const article = {
    id: `pub-${s.id}`,

    headline: s.headline,
    summary: s.summary,
    content: s.content,

    // Preserve all article translations
    translations: s.translations,

    category: s.category,

    breaking: s.isBreakingNews === true,
    isBreakingNews: s.isBreakingNews === true,

    reporter: mentionReporterName ? s.reporterName : '',
    reporterName: mentionReporterName ? s.reporterName : '',
    showReporterName: mentionReporterName,
    mentionReporterName,

    date: s.date,
    location: s.location,
    district: s.district,

    image:
      allImages[0] ||
      'https://images.pexels.com/photos/36376215/pexels-photo-36376215.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',

    images: allImages,
    status: 'published',
  };

  saveCustomArticle(article);
}

// --------------------------------------------------
// REPORTER PROFILE
// --------------------------------------------------

function ReporterProfile() {
  const { currentReporter } = useApp();

  if (!currentReporter) return null;

  return (
    <div>
      <h2 className="font-headline text-xl font-bold mb-4">
        Reporter Profile
      </h2>

      <div className="flex items-center gap-4 mb-5">
        <div className="w-20 h-20 rounded-full bg-[#d71920] flex items-center justify-center text-white text-2xl font-bold overflow-hidden">
          {currentReporter.photo ? (
            <img
              src={currentReporter.photo}
              alt=""
              className="w-full h-full object-cover"
            />
          ) : (
            currentReporter.fullName[0]
          )}
        </div>

        <div>
          <h3 className="font-headline text-xl font-bold">
            {currentReporter.fullName}
          </h3>

          <p className="text-sm text-news-slate">
            {currentReporter.reporterId}
          </p>
        </div>
      </div>

      <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3">
        <InfoRow label="Email" value={currentReporter.email} />
        <InfoRow label="Mobile" value={currentReporter.mobile} />
        <InfoRow label="District" value={currentReporter.district} />
        <InfoRow label="Address" value={currentReporter.address} />
        <InfoRow
          label="ID Document"
          value={currentReporter.idDocumentName || '—'}
        />
        <InfoRow
          label="Status"
          value={currentReporter.verificationStatus}
        />
      </dl>
    </div>
  );
}

function InfoRow({ label, value }) {
  return (
    <div className="border-b border-news-ash pb-2">
      <dt className="text-xs uppercase tracking-wider text-news-slate font-semibold">
        {label}
      </dt>

      <dd className="text-sm text-news-ink font-medium truncate">
        {value}
      </dd>
    </div>
  );
}

// --------------------------------------------------
// VERIFICATION PANEL
// --------------------------------------------------

function VerificationPanel() {
  const { currentReporter, showToast, refreshSession } = useApp();

  if (!currentReporter) return null;

  const r = currentReporter;

  const order = [
    'Pending Verification',
    'Under Review',
    'Approved',
  ];

  const idx = order.indexOf(r.verificationStatus);

  return (
    <div>
      <h2 className="font-headline text-xl font-bold mb-4">
        Verification Status
      </h2>

      <div className="bg-amber-50 border border-amber-200 rounded p-3 mb-4 flex items-start gap-2">
        <AlertCircle
          size={16}
          className="text-amber-600 shrink-0 mt-0.5"
        />

        <p className="text-xs text-amber-800">
          <strong>Demo:</strong> You can advance the verification status here for demonstration. In production, only an authorized admin should approve reporter verification.
        </p>
      </div>

      <div className="bg-white border-2 border-news-ash rounded-lg p-5">

        <div className="flex items-center gap-3 mb-3">
          <ShieldCheck size={28} className="text-news-red" />

          <div>
            <div className="text-xs uppercase tracking-wider text-news-slate">
              Current Status
            </div>

            <div className="font-headline text-lg font-bold text-news-ink">
              {r.verificationStatus}
            </div>
          </div>
        </div>

        {r.idDocumentName && (
          <p className="text-sm text-news-slate">
            ID document: {r.idDocumentName}
          </p>
        )}

        {r.photo && (
          <img
            src={r.photo}
            alt=""
            className="w-20 h-20 rounded-full object-cover mt-2"
          />
        )}
      </div>

      {r.verificationStatus !== 'Approved' && (
        <button
          onClick={() => {
            const nr = {
              ...r,
              verificationStatus: order[Math.min(idx + 1, 2)],
            };

            updateReporter(nr);
            refreshSession();
            showToast('Status advanced (simulated)');
          }}
          className="mt-4 w-full bg-news-ink hover:bg-[#d71920] text-white py-2.5 rounded font-semibold text-sm"
        >
          Simulate Next Verification Step
        </button>
      )}
    </div>
  );
}

// --------------------------------------------------
// NOT APPROVED SCREEN
// --------------------------------------------------

function NotApproved({ reporter }) {
  const { navigate, refreshSession, showToast } = useApp();

  const color = statusColor(reporter.verificationStatus);

  return (
    <div className="max-w-lg mx-auto px-4 py-10">
      <div className="bg-white rounded-lg shadow-card p-6 text-center">

        <div className={`w-16 h-16 rounded-full mx-auto flex items-center justify-center mb-4 ${color.icon}`}>
          {reporter.verificationStatus === 'Rejected' ? (
            <XCircle size={36} className="text-news-red" />
          ) : (
            <Clock size={36} className="text-amber-600" />
          )}
        </div>

        <h1 className="font-headline text-2xl font-bold text-news-ink">
          {reporter.verificationStatus}
        </h1>

        <p className="text-sm text-news-slate mt-2 mb-5">
          {reporter.verificationStatus === 'Rejected'
            ? 'Your reporter application was not approved. Please contact the MSR NEWS desk.'
            : 'Your reporter account is awaiting verification. Dashboard access will open once your account is approved.'}
        </p>

        {reporter.verificationStatus !== 'Approved' &&
          reporter.verificationStatus !== 'Rejected' && (
            <button
              onClick={() => {
                const order = [
                  'Pending Verification',
                  'Under Review',
                  'Approved',
                ];

                const idx = order.indexOf(
                  reporter.verificationStatus
                );

                const next = order[Math.min(idx + 1, 2)];

                updateReporter({
                  ...reporter,
                  verificationStatus: next,
                });

                refreshSession();

                showToast(`Status advanced to: ${next}`);

                if (next === 'Approved') {
                  setTimeout(
                    () => window.location.reload(),
                    600
                  );
                } else {
                  window.location.reload();
                }
              }}
              className="w-full bg-news-ink hover:bg-[#d71920] text-white py-2.5 rounded font-semibold text-sm mb-3"
            >
              Simulate Next Verification Step
            </button>
          )}

        <button
          onClick={() => navigate({ name: 'home' })}
          className="w-full border-2 border-news-ash rounded py-2.5 font-semibold text-sm text-news-ink hover:bg-news-ash/40"
        >
          Back to Home
        </button>

      </div>
    </div>
  );
}

// --------------------------------------------------
// STATUS COLORS
// --------------------------------------------------

function statusColor(s) {
  if (s === 'Approved') {
    return { icon: 'bg-green-100' };
  }

  if (s === 'Rejected') {
    return { icon: 'bg-news-red/10' };
  }

  if (s === 'Under Review') {
    return { icon: 'bg-blue-100' };
  }

  return { icon: 'bg-amber-100' };
}

// --------------------------------------------------
// INPUT STYLE
// --------------------------------------------------

const inputCls =
  'w-full px-3 py-2.5 border-2 border-news-ash rounded text-sm focus:outline-none focus:border-news-red transition-colors bg-white';

// Re-exports to avoid unused warnings
export const _u = {
  Newspaper,
  LayoutDashboard,
  User,
  ShieldCheck,
  FilePlus2,
  FileText,
  CheckCircle2,
  Clock,
  XCircle,
  LogOut,
  Eye,
  Trash2,
  Edit3,
  Send,
  Save,
  X,
  AlertCircle,
};
