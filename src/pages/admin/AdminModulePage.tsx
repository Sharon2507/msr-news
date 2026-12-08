
import { useEffect, useMemo, useState } from 'react';
import type { FormEvent, ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';

import {
  Search,
  Plus,
  CheckCircle,
  XCircle,
  Trash2,
  Edit,
  Filter,
  Users,
  UserCheck,
  ShieldCheck,
  Inbox,
  FileEdit,
  Radio,
  Folder,
  MapPin,
  Bell,
  BarChart3,
  History,
  Eye,
  RefreshCw,
  Save,
  X,
  Newspaper,
  Image as ImageIcon,
  Video,
} from 'lucide-react';

import { AdminLayout } from './AdminLayout';

import {
  loadUsers,
  saveUsers,
  loadReporters,
  saveReporters,
  loadNotifications,
  saveNotifications,
  loadSubmissions,
  updateSubmission,
  deleteSubmission,
  genId,
} from '../../storage';

import type {
  UserAccount,
  ReporterAccount,
  NotificationItem,
  NewsSubmission as StorageNewsSubmission,
} from '../../storage';

// --------------------------------------------------
// TYPES
// --------------------------------------------------

type AdminModule =
  | 'users'
  | 'reporters'
  | 'kyc'
  | 'newsQueue'
  | 'editor'
  | 'breakingNews'
  | 'categories'
  | 'locations'
  | 'notifications'
  | 'analytics'
  | 'auditLog';

// Extend the real storage types only for optional
// administrative display fields.

type UserRecord = UserAccount & {
  name?: string;
  phone?: string;
  status?: string;
};

type ReporterRecord = ReporterAccount & {
  name?: string;
  status?: string;
  kycStatus?: string;
  documentType?: string;
  kycDocumentType?: string;
  idProofType?: string;
  documentName?: string;
  documentUrl?: string;
  kycDocumentUrl?: string;
  idProofUrl?: string;
  documentImage?: string;
  documentNumber?: string;
};

type NewsRecord = StorageNewsSubmission & {
  video?: string;
};

type NotificationRecord = NotificationItem & {
  audience?: string;
};

interface ModuleItem {
  id: string;
  name: string;
  detail: string;
  status: string;
}

interface AuditRecord {
  id?: string;
  action?: string;
  name?: string;
  performedBy?: string;
  detail?: string;
  createdAt?: string;
  date?: string;
}

interface ModuleSettings {
  title: string;
  description: string;
  icon: LucideIcon;
  columns?: string[];
  samples?: ModuleItem[];
}

interface PageHeaderProps {
  title: string;
  description: string;
  icon: LucideIcon;
  children?: ReactNode;
}

interface StatCardProps {
  title: string;
  value: string | number;
  color?: string;
}

interface SearchBoxProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

interface NewsDetailsModalProps {
  submission: NewsRecord;
  onClose: () => void;
}

// --------------------------------------------------
// MODULE CONFIGURATION
// --------------------------------------------------

const config: Record<'categories' | 'locations', ModuleSettings> = {
  categories: {
    title: 'Category Management',
    description: 'Manage MSR NEWS categories.',
    icon: Folder,
    columns: ['Category', 'Description', 'Status'],
    samples: [
      { id: 'cat-1', name: 'Local News', detail: 'Local area news', status: 'Active' },
      { id: 'cat-2', name: 'District News', detail: 'District-level news', status: 'Active' },
      { id: 'cat-3', name: 'Politics', detail: 'Political news', status: 'Active' },
      { id: 'cat-4', name: 'Sports', detail: 'Sports updates', status: 'Active' },
      { id: 'cat-5', name: 'Business', detail: 'Business updates', status: 'Active' },
      { id: 'cat-6', name: 'Finance', detail: 'Financial news', status: 'Active' },
      { id: 'cat-7', name: 'Education', detail: 'Education updates', status: 'Active' },
      { id: 'cat-8', name: 'Health', detail: 'Health news', status: 'Active' },
      { id: 'cat-9', name: 'Entertainment', detail: 'Entertainment news', status: 'Active' },
      { id: 'cat-10', name: 'Cinema', detail: 'Cinema updates', status: 'Active' },
      { id: 'cat-11', name: 'Technology', detail: 'Technology updates', status: 'Active' },
    ],
  },

  locations: {
    title: 'Location Management',
    description: 'Manage states, districts and cities.',
    icon: MapPin,
    columns: ['Location', 'Location Type', 'Status'],
    samples: [
      { id: 'loc-1', name: 'Telangana', detail: 'State', status: 'Active' },
      { id: 'loc-2', name: 'Andhra Pradesh', detail: 'State', status: 'Active' },
      { id: 'loc-3', name: 'Hyderabad', detail: 'District', status: 'Active' },
      { id: 'loc-4', name: 'Warangal', detail: 'District', status: 'Active' },
      { id: 'loc-5', name: 'Visakhapatnam', detail: 'District', status: 'Active' },
    ],
  },
};

const STORAGE_PREFIX = 'msr_admin_module_';

const DEFAULT_IMAGE =
  'https://images.pexels.com/photos/36376215/pexels-photo-36376215.jpeg?auto=compress&cs=tinysrgb&h=650&w=940';

// --------------------------------------------------
// COMMON HELPERS
// --------------------------------------------------

function normalizeStatus(status?: string): string {
  return String(status || 'pending').trim().toLowerCase();
}

function readModuleData(
  module: string,
  fallback: ModuleItem[] = [],
): ModuleItem[] {
  try {
    const saved = localStorage.getItem(STORAGE_PREFIX + module);

    return saved
      ? (JSON.parse(saved) as ModuleItem[])
      : fallback;
  } catch {
    return fallback;
  }
}

function writeModuleData(
  module: string,
  data: ModuleItem[],
): void {
  try {
    localStorage.setItem(
      STORAGE_PREFIX + module,
      JSON.stringify(data),
    );
  } catch (error) {
    console.error('Unable to save module data:', error);
  }
}

function getStatusColor(status?: string): string {
  const value = normalizeStatus(status);

  if (
    [
      'active',
      'approved',
      'published',
      'sent',
      'completed',
    ].includes(value)
  ) {
    return 'bg-green-50 text-green-700';
  }

  if (
    [
      'rejected',
      'blocked',
      'inactive',
      'disabled',
    ].includes(value)
  ) {
    return 'bg-red-50 text-red-600';
  }

  return 'bg-orange-50 text-orange-700';
}

function formatDate(value?: string): string {
  if (!value) return 'Not available';

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleDateString('en-IN');
}

function getReporterStatus(
  reporter: ReporterRecord,
): string {
  return (
    reporter.verificationStatus ||
    reporter.kycStatus ||
    reporter.status ||
    'Pending Verification'
  );
}

function isReporterPending(
  reporter: ReporterRecord,
): boolean {
  const status = normalizeStatus(getReporterStatus(reporter));

  return (
    status === 'pending' ||
    status === 'pending verification' ||
    status === 'under review'
  );
}

function isPublished(item: NewsRecord): boolean {
  return (
    normalizeStatus(item.status) === 'published' &&
    !item.isDraft
  );
}

function isPending(item: NewsRecord): boolean {
  return (
    normalizeStatus(item.status) === 'pending' &&
    !item.isDraft
  );
}

function isRejected(item: NewsRecord): boolean {
  return normalizeStatus(item.status) === 'rejected';
}

// --------------------------------------------------
// MAIN ROUTER
// --------------------------------------------------

interface AdminModulePageProps {
  module: AdminModule;
}

export function AdminModulePage({
  module,
}: AdminModulePageProps) {
  switch (module) {
    case 'newsQueue':
      return <NewsQueuePage />;

    case 'editor':
      return <EditorWorkspace />;

    case 'breakingNews':
      return <BreakingNewsPage />;

    case 'analytics':
      return <AnalyticsPage />;

    case 'auditLog':
      return <AuditLogPage />;

    case 'users':
      return <UsersPage />;

    case 'reporters':
      return <ReportersPage />;

    case 'kyc':
      return <KYCPage />;

    case 'notifications':
      return <NotificationsPage />;

    case 'categories':
    case 'locations':
      return <SettingsManagementPage module={module} />;

    default:
      return (
        <AdminLayout>
          <div className="rounded-2xl bg-white p-8 text-center">
            <h2 className="text-xl font-bold text-[#102B55]">
              Module not found
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              Please select a valid administration module.
            </p>
          </div>
        </AdminLayout>
      );
  }
}

// --------------------------------------------------
// COMMON PAGE HEADER
// --------------------------------------------------

function PageHeader({
  title,
  description,
  icon: Icon,
  children,
}: PageHeaderProps) {
  return (
    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
      <div>
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <Icon size={17} />
          Administration / {title}
        </div>

        <h1 className="mt-2 text-2xl font-black text-[#102B55]">
          {title}
        </h1>

        <p className="mt-1 text-sm text-gray-500">
          {description}
        </p>
      </div>

      {children}
    </div>
  );
}

// --------------------------------------------------
// STAT CARD
// --------------------------------------------------

function StatCard({
  title,
  value,
  color = 'text-[#102B55]',
}: StatCardProps) {
  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <p className="text-sm text-gray-500">{title}</p>

      <h2 className={`mt-2 text-3xl font-black ${color}`}>
        {value}
      </h2>
    </div>
  );
}

// --------------------------------------------------
// SEARCH BOX
// --------------------------------------------------

function SearchBox({
  value,
  onChange,
  placeholder = 'Search records...',
}: SearchBoxProps) {
  return (
    <div className="flex items-center gap-2 rounded-xl border border-gray-200 px-4 py-3">
      <Search size={18} className="text-gray-400" />

      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="w-full text-sm outline-none"
      />

      <Filter size={16} className="text-gray-400" />
    </div>
  );
}

// --------------------------------------------------
// USERS MANAGEMENT
// --------------------------------------------------

function UsersPage() {
  const [users, setUsers] = useState<UserRecord[]>([]);
  const [search, setSearch] = useState('');

  const refresh = () => {
    setUsers(loadUsers());
  };

  useEffect(() => {
    refresh();

    window.addEventListener('focus', refresh);
    window.addEventListener('storage', refresh);

    return () => {
      window.removeEventListener('focus', refresh);
      window.removeEventListener('storage', refresh);
    };
  }, []);

  const updateStatus = (
    user: UserRecord,
    status: string,
  ) => {
    const updated: UserRecord[] = users.map((item) =>
      item.id === user.id
        ? { ...item, status }
        : item,
    );

    saveUsers(updated);
    setUsers(updated);
  };

  const filtered = users.filter((user) =>
    [
      user.fullName,
      user.name,
      user.email,
      user.mobile,
      user.status,
    ]
      .join(' ')
      .toLowerCase()
      .includes(search.toLowerCase()),
  );

  const activeUsers = users.filter(
    (user) => normalizeStatus(user.status || 'Active') !== 'blocked',
  ).length;

  const blockedUsers = users.filter(
    (user) => normalizeStatus(user.status) === 'blocked',
  ).length;

  return (
    <AdminLayout>
      <div className="space-y-6">
        <PageHeader
          title="User Management"
          description="Manage registered MSR NEWS readers and their accounts."
          icon={Users}
        />

        <div className="grid gap-4 sm:grid-cols-3">
          <StatCard title="Total Users" value={users.length} />

          <StatCard
            title="Active Users"
            value={activeUsers}
            color="text-green-600"
          />

          <StatCard
            title="Blocked Users"
            value={blockedUsers}
            color="text-red-600"
          />
        </div>

        <section className="overflow-hidden rounded-2xl border bg-white shadow-sm">
          <div className="border-b p-5">
            <SearchBox
              value={search}
              onChange={setSearch}
            />
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-left">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="p-4">User Details</th>
                  <th className="p-4">Email</th>
                  <th className="p-4">Mobile</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>

              <tbody>
                {filtered.map((user) => (
                  <tr key={user.id} className="border-t">
                    <td className="p-4 font-semibold">
                      {user.fullName || user.name || 'Unnamed User'}
                    </td>

                    <td className="p-4 text-sm text-gray-500">
                      {user.email || '-'}
                    </td>

                    <td className="p-4 text-sm text-gray-500">
                      {user.mobile || user.phone || '-'}
                    </td>

                    <td className="p-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-bold ${getStatusColor(user.status || 'Active')}`}
                      >
                        {user.status || 'Active'}
                      </span>
                    </td>

                    <td className="p-4">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => updateStatus(user, 'Active')}
                          title="Activate user"
                          className="rounded-lg bg-green-50 p-2 text-green-700"
                        >
                          <CheckCircle size={17} />
                        </button>

                        <button
                          onClick={() => updateStatus(user, 'Blocked')}
                          title="Block user"
                          className="rounded-lg bg-red-50 p-2 text-red-600"
                        >
                          <XCircle size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {filtered.length === 0 && (
                  <EmptyRow
                    message="No registered users found."
                    colSpan={5}
                  />
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </AdminLayout>
  );
}

// --------------------------------------------------
// REPORTER MANAGEMENT
// --------------------------------------------------

function ReportersPage() {
  const [reporters, setReporters] = useState<ReporterRecord[]>([]);
  const [search, setSearch] = useState('');

  const refresh = () => {
    setReporters(loadReporters());
  };

  useEffect(() => {
    refresh();

    window.addEventListener('focus', refresh);
    window.addEventListener('storage', refresh);

    return () => {
      window.removeEventListener('focus', refresh);
      window.removeEventListener('storage', refresh);
    };
  }, []);

  const updateStatus = (
    reporter: ReporterRecord,
    status: 'Approved' | 'Rejected' | 'Pending Verification',
  ) => {
    const updated: ReporterRecord[] = reporters.map((item) =>
      item.id === reporter.id
        ? {
            ...item,
            verificationStatus: status,
            ...(status === 'Approved' && !item.reporterId
              ? { reporterId: `MSR-REP-${Date.now()}` }
              : {}),
          }
        : item,
    );

    saveReporters(updated);
    setReporters(updated);
  };

  const filtered = reporters.filter((reporter) =>
    [
      reporter.fullName,
      reporter.name,
      reporter.email,
      reporter.mobile,
      reporter.district,
      reporter.reporterId,
      getReporterStatus(reporter),
    ]
      .join(' ')
      .toLowerCase()
      .includes(search.toLowerCase()),
  );

  const approved = reporters.filter(
    (reporter) =>
      normalizeStatus(getReporterStatus(reporter)) === 'approved',
  ).length;

  const pending = reporters.filter(isReporterPending).length;

  return (
    <AdminLayout>
      <div className="space-y-6">
        <PageHeader
          title="Reporter Management"
          description="Review reporter applications and manage reporter accounts."
          icon={UserCheck}
        />

        <div className="grid gap-4 sm:grid-cols-3">
          <StatCard
            title="Total Reporters"
            value={reporters.length}
          />

          <StatCard
            title="Approved Reporters"
            value={approved}
            color="text-green-600"
          />

          <StatCard
            title="Pending Applications"
            value={pending}
            color="text-orange-500"
          />
        </div>

        <section className="overflow-hidden rounded-2xl border bg-white shadow-sm">
          <div className="border-b p-5">
            <SearchBox
              value={search}
              onChange={setSearch}
              placeholder="Search reporter, email or district..."
            />
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="p-4">Reporter</th>
                  <th className="p-4">Contact</th>
                  <th className="p-4">District</th>
                  <th className="p-4">Reporter ID</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>

              <tbody>
                {filtered.map((reporter) => {
                  const status = getReporterStatus(reporter);

                  return (
                    <tr key={reporter.id} className="border-t">
                      <td className="p-4">
                        <p className="font-semibold">
                          {reporter.fullName || reporter.name || 'Unnamed Reporter'}
                        </p>

                        <p className="text-xs text-gray-400">
                          {formatDate(reporter.createdAt)}
                        </p>
                      </td>

                      <td className="p-4 text-sm text-gray-500">
                        <p>{reporter.email || '-'}</p>
                        <p>{reporter.mobile || '-'}</p>
                      </td>

                      <td className="p-4 text-sm">
                        {reporter.district || '-'}
                      </td>

                      <td className="p-4 text-sm font-semibold text-[#102B55]">
                        {reporter.reporterId || 'Not assigned'}
                      </td>

                      <td className="p-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-bold ${getStatusColor(status)}`}
                        >
                          {status}
                        </span>
                      </td>

                      <td className="p-4">
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => updateStatus(reporter, 'Approved')}
                            title="Approve reporter"
                            className="rounded-lg bg-green-50 p-2 text-green-700"
                          >
                            <CheckCircle size={17} />
                          </button>

                          <button
                            onClick={() => updateStatus(reporter, 'Rejected')}
                            title="Reject reporter"
                            className="rounded-lg bg-red-50 p-2 text-red-600"
                          >
                            <XCircle size={17} />
                          </button>

                          <button
                            onClick={() => updateStatus(reporter, 'Pending Verification')}
                            title="Set pending"
                            className="rounded-lg bg-orange-50 p-2 text-orange-600"
                          >
                            <RefreshCw size={17} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}

                {filtered.length === 0 && (
                  <EmptyRow
                    message="No reporter records found."
                    colSpan={6}
                  />
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </AdminLayout>
  );
}

// --------------------------------------------------
// KYC VERIFICATION
// --------------------------------------------------

function KYCPage() {
  const [reporters, setReporters] = useState<ReporterRecord[]>([]);
  const [search, setSearch] = useState('');

  const refresh = () => {
    setReporters(loadReporters());
  };

  useEffect(() => {
    refresh();

    window.addEventListener('focus', refresh);
    window.addEventListener('storage', refresh);

    return () => {
      window.removeEventListener('focus', refresh);
      window.removeEventListener('storage', refresh);
    };
  }, []);

  const updateKYC = (
    reporter: ReporterRecord,
    status: 'Approved' | 'Rejected',
  ) => {
    const updated: ReporterRecord[] = reporters.map((item) =>
      item.id === reporter.id
        ? {
            ...item,
            verificationStatus: status,
            ...(status === 'Approved' && !item.reporterId
              ? { reporterId: `MSR-REP-${Date.now()}` }
              : {}),
          }
        : item,
    );

    saveReporters(updated);
    setReporters(updated);
  };

  const getDocumentName = (reporter: ReporterRecord) =>
    reporter.documentType ||
    reporter.kycDocumentType ||
    reporter.idProofType ||
    reporter.documentName ||
    reporter.idDocumentName ||
    'Document details not provided';

  const getDocumentUrl = (reporter: ReporterRecord) =>
    reporter.documentUrl ||
    reporter.kycDocumentUrl ||
    reporter.idProofUrl ||
    reporter.documentImage ||
    reporter.idDocumentPreview ||
    '';

  const filtered = reporters.filter((reporter) =>
    [
      reporter.fullName,
      reporter.name,
      reporter.email,
      reporter.district,
      getDocumentName(reporter),
      getReporterStatus(reporter),
    ]
      .join(' ')
      .toLowerCase()
      .includes(search.toLowerCase()),
  );

  const pending = reporters.filter(isReporterPending).length;

  const approved = reporters.filter(
    (reporter) =>
      normalizeStatus(getReporterStatus(reporter)) === 'approved',
  ).length;

  return (
    <AdminLayout>
      <div className="space-y-6">
        <PageHeader
          title="KYC Verification"
          description="Review identity documents submitted by registered reporters."
          icon={ShieldCheck}
        />

        <div className="grid gap-4 sm:grid-cols-3">
          <StatCard
            title="Total Applications"
            value={reporters.length}
          />

          <StatCard
            title="Pending Verification"
            value={pending}
            color="text-orange-500"
          />

          <StatCard
            title="Verified Reporters"
            value={approved}
            color="text-green-600"
          />
        </div>

        <section className="overflow-hidden rounded-2xl border bg-white shadow-sm">
          <div className="border-b p-5">
            <SearchBox
              value={search}
              onChange={setSearch}
              placeholder="Search applicant or document..."
            />
          </div>

          <div className="divide-y">
            {filtered.map((reporter) => {
              const document = getDocumentName(reporter);
              const documentUrl = getDocumentUrl(reporter);
              const status = getReporterStatus(reporter);

              return (
                <div
                  key={reporter.id}
                  className="flex flex-col justify-between gap-4 p-5 lg:flex-row lg:items-center"
                >
                  <div>
                    <h3 className="font-bold text-[#102B55]">
                      {reporter.fullName || reporter.name}
                    </h3>

                    <p className="mt-1 text-sm text-gray-500">
                      {reporter.email || '-'} | {reporter.mobile || '-'}
                    </p>

                    <div className="mt-2 flex flex-wrap gap-2 text-xs">
                      <span className="rounded-lg bg-blue-50 px-3 py-1 text-blue-700">
                        Document: {document}
                      </span>

                      <span className="rounded-lg bg-gray-100 px-3 py-1 text-gray-600">
                        District: {reporter.district || '-'}
                      </span>

                      <span
                        className={`rounded-lg px-3 py-1 ${getStatusColor(status)}`}
                      >
                        {status}
                      </span>
                    </div>

                    {reporter.documentNumber && (
                      <p className="mt-2 text-xs text-gray-500">
                        Document number: {reporter.documentNumber}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {documentUrl ? (
                      <a
                        href={documentUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-semibold text-[#102B55]"
                      >
                        <Eye size={16} />
                        View Document
                      </a>
                    ) : (
                      <span className="rounded-xl bg-gray-100 px-3 py-2 text-xs text-gray-500">
                        No document URL saved
                      </span>
                    )}

                    <button
                      onClick={() => updateKYC(reporter, 'Approved')}
                      className="rounded-xl bg-green-600 px-4 py-2 text-sm font-bold text-white"
                    >
                      Verify
                    </button>

                    <button
                      onClick={() => updateKYC(reporter, 'Rejected')}
                      className="rounded-xl bg-red-50 px-4 py-2 text-sm font-bold text-red-600"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              );
            })}

            {filtered.length === 0 && (
              <div className="p-12 text-center text-sm text-gray-500">
                No reporter applications found.
              </div>
            )}
          </div>
        </section>
      </div>
    </AdminLayout>
  );
}

// --------------------------------------------------
// NEWS QUEUE
// --------------------------------------------------

function NewsQueuePage() {
  const [submissions, setSubmissions] = useState<NewsRecord[]>([]);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');
  const [selected, setSelected] = useState<NewsRecord | null>(null);

  const refresh = () => {
    try {
      setSubmissions(loadSubmissions());
    } catch (error) {
      console.error('Unable to load submissions:', error);
      setSubmissions([]);
    }
  };

  useEffect(() => {
    refresh();

    window.addEventListener('focus', refresh);
    window.addEventListener('storage', refresh);

    const interval = window.setInterval(refresh, 2000);

    return () => {
      window.removeEventListener('focus', refresh);
      window.removeEventListener('storage', refresh);
      window.clearInterval(interval);
    };
  }, []);

  const filtered = useMemo(() => {
    return submissions.filter((item) => {
      const text = [
        item.headline,
        item.reporterName,
        item.category,
        item.district,
        item.location,
      ]
        .join(' ')
        .toLowerCase();

      const matchesSearch = text.includes(search.toLowerCase());
      const status = normalizeStatus(item.status);

      let matchesFilter = true;

      if (filter === 'Draft') {
        matchesFilter = item.isDraft === true;
      } else if (filter !== 'All') {
        matchesFilter =
          status === filter.toLowerCase() &&
          item.isDraft !== true;
      }

      return matchesSearch && matchesFilter;
    });
  }, [submissions, search, filter]);

  const pending = submissions.filter(isPending).length;
  const published = submissions.filter(isPublished).length;
  const rejected = submissions.filter(isRejected).length;

  const approve = (submission: NewsRecord) => {
    if (!window.confirm(`Publish "${submission.headline}"?`)) {
      return;
    }

    updateSubmission({
      ...submission,
      status: 'published',
      isDraft: false,
    });

    refresh();
    window.alert('News approved and published successfully.');
  };

  const reject = (submission: NewsRecord) => {
    if (!window.confirm(`Reject "${submission.headline}"?`)) {
      return;
    }

    updateSubmission({
      ...submission,
      status: 'rejected',
      isDraft: false,
    });

    refresh();
    setSelected(null);
  };

  const remove = (submission: NewsRecord) => {
    if (!window.confirm(`Delete "${submission.headline}" permanently?`)) {
      return;
    }

    deleteSubmission(submission.id);
    refresh();
    setSelected(null);
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <PageHeader
          title="News Queue"
          description="Review, approve and publish reporter submissions."
          icon={Inbox}
        />

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total Submissions"
            value={submissions.length}
          />

          <StatCard
            title="Pending Approval"
            value={pending}
            color="text-orange-500"
          />

          <StatCard
            title="Published News"
            value={published}
            color="text-green-600"
          />

          <StatCard
            title="Rejected News"
            value={rejected}
            color="text-red-600"
          />
        </div>

        <section className="overflow-hidden rounded-2xl border bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-3 border-b p-5 lg:flex-row">
            <div className="lg:w-80">
              <SearchBox
                value={search}
                onChange={setSearch}
                placeholder="Search news..."
              />
            </div>

            <div className="flex flex-wrap gap-2">
              <select
                value={filter}
                onChange={(event) => setFilter(event.target.value)}
                className="rounded-xl border px-4 py-3 text-sm"
              >
                <option value="All">All Submissions</option>
                <option value="pending">Pending</option>
                <option value="published">Published</option>
                <option value="rejected">Rejected</option>
                <option value="Draft">Draft</option>
              </select>

              <button
                onClick={refresh}
                className="rounded-xl border px-4 py-3 text-sm font-semibold text-[#102B55]"
              >
                <RefreshCw size={16} className="mr-2 inline" />
                Refresh
              </button>
            </div>
          </div>

          <div className="divide-y">
            {filtered.map((submission) => {
              const image =
                submission.images?.[0] ||
                submission.image ||
                DEFAULT_IMAGE;

              const pendingItem = isPending(submission);

              return (
                <div key={submission.id} className="p-5">
                  <div className="flex flex-col gap-4 lg:flex-row">
                    <img
                      src={image}
                      alt={submission.headline}
                      className="h-44 w-full rounded-xl object-cover sm:h-48 lg:h-32 lg:w-48"
                    />

                    <div className="min-w-0 flex-1">
                      <div className="mb-2 flex flex-wrap gap-2">
                        <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">
                          {submission.category || 'Uncategorized'}
                        </span>

                        {submission.isBreakingNews && (
                          <span className="rounded-full bg-red-50 px-3 py-1 text-xs font-bold text-red-600">
                            FLASH NEWS REQUESTED
                          </span>
                        )}

                        <span
                          className={`rounded-full px-3 py-1 text-xs font-bold ${getStatusColor(submission.isDraft ? 'Draft' : submission.status)}`}
                        >
                          {submission.isDraft
                            ? 'DRAFT'
                            : submission.status || 'Pending'}
                        </span>
                      </div>

                      <h3 className="text-lg font-bold text-[#102B55]">
                        {submission.headline}
                      </h3>

                      <p className="mt-1 line-clamp-2 text-sm text-gray-600">
                        {submission.summary}
                      </p>

                      <div className="mt-3 flex flex-wrap gap-4 text-xs text-gray-500">
                        <span>
                          Reporter: {submission.reporterName || '-'}
                        </span>

                        <span>
                          Location: {submission.location || '-'}
                        </span>

                        <span>
                          District: {submission.district || '-'}
                        </span>

                        <span>
                          Date: {formatDate(submission.date)}
                        </span>
                      </div>

                      <div className="mt-3 flex flex-wrap gap-3 text-xs text-gray-500">
                        <span>
                          <ImageIcon size={14} className="mr-1 inline" />
                          {submission.images?.length ||
                            (submission.image ? 1 : 0)} image(s)
                        </span>

                        {submission.videoName && (
                          <span>
                            <Video size={14} className="mr-1 inline" />
                            {submission.videoName}
                          </span>
                        )}

                        {submission.video && (
                          <span>
                            <Video size={14} className="mr-1 inline" />
                            Video attached
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 lg:w-44 lg:flex-col lg:justify-center">
                      <button
                        onClick={() => setSelected(submission)}
                        className="flex w-full items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold text-[#102B55]"
                      >
                        <Eye size={16} />
                        View Details
                      </button>

                      {pendingItem && (
                        <>
                          <button
                            onClick={() => approve(submission)}
                            className="flex w-full items-center justify-center gap-2 rounded-xl bg-green-600 px-4 py-2.5 text-sm font-bold text-white"
                          >
                            <CheckCircle size={16} />
                            Approve & Publish
                          </button>

                          <button
                            onClick={() => reject(submission)}
                            className="flex w-full items-center justify-center gap-2 rounded-xl bg-red-50 px-4 py-2.5 text-sm font-bold text-red-600"
                          >
                            <XCircle size={16} />
                            Reject
                          </button>
                        </>
                      )}

                      <button
                        onClick={() => remove(submission)}
                        className="flex w-full items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold text-red-600"
                      >
                        <Trash2 size={16} />
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}

            {filtered.length === 0 && (
              <div className="p-14 text-center text-gray-500">
                <Inbox size={40} className="mx-auto text-gray-300" />

                <p className="mt-3 font-semibold">
                  No submissions found
                </p>

                <p className="mt-1 text-sm">
                  Reporter submissions will appear here.
                </p>
              </div>
            )}
          </div>
        </section>

        {selected && (
          <NewsDetailsModal
            submission={selected}
            onClose={() => setSelected(null)}
          />
        )}
      </div>
    </AdminLayout>
  );
}

// --------------------------------------------------
// NEWS DETAILS MODAL
// --------------------------------------------------

function NewsDetailsModal({
  submission,
  onClose,
}: NewsDetailsModalProps) {
  const images = submission.images?.length
    ? submission.images
    : submission.image
      ? [submission.image]
      : [];

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/60 p-4">
      <div className="my-8 max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-black text-[#102B55]">
            News Submission Details
          </h2>

          <button
            onClick={onClose}
            className="rounded-lg p-2 hover:bg-gray-100"
          >
            <X size={21} />
          </button>
        </div>

        <h3 className="mt-5 text-xl font-bold">
          {submission.headline}
        </h3>

        <p className="mt-2 text-sm text-gray-500">
          {submission.summary}
        </p>

        <div className="mt-4 grid gap-3 rounded-xl bg-gray-50 p-4 sm:grid-cols-2">
          <Detail label="Reporter" value={submission.reporterName} />
          <Detail label="Reporter ID" value={submission.reporterId} />
          <Detail label="Category" value={submission.category} />
          <Detail label="Location" value={submission.location} />
          <Detail label="District" value={submission.district} />
          <Detail label="Date" value={formatDate(submission.date)} />
          <Detail label="Language" value={submission.language} />
          <Detail label="Status" value={submission.status} />
        </div>

        <div className="mt-5">
          <h4 className="mb-2 font-bold">
            Full Article Content
          </h4>

          <div className="whitespace-pre-wrap rounded-xl border p-4 text-sm leading-7 text-gray-700">
            {submission.content || 'No article content provided.'}
          </div>
        </div>

        {images.length > 0 && (
          <div className="mt-5">
            <h4 className="mb-3 font-bold">
              Uploaded Images
            </h4>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {images.map((image, index) => (
                <img
                  key={index}
                  src={image}
                  alt={`News upload ${index + 1}`}
                  className="h-36 w-full rounded-xl object-cover"
                />
              ))}
            </div>
          </div>
        )}

        {submission.video && (
          <div className="mt-5">
            <h4 className="mb-2 font-bold">
              Uploaded Video
            </h4>

            <video
              src={submission.video}
              controls
              className="max-h-80 w-full rounded-xl bg-black"
            />
          </div>
        )}

        {submission.videoName && (
          <div className="mt-5 rounded-xl bg-gray-50 p-4">
            <p className="text-sm font-semibold">
              Video file
            </p>

            <p className="mt-1 text-sm text-gray-600">
              {submission.videoName}
            </p>
          </div>
        )}

        <button
          onClick={onClose}
          className="mt-6 rounded-xl bg-[#102B55] px-5 py-3 font-bold text-white"
        >
          Close
        </button>
      </div>
    </div>
  );
}

function Detail({
  label,
  value,
}: {
  label: string;
  value?: string;
}) {
  return (
    <div>
      <p className="text-xs text-gray-400">
        {label}
      </p>

      <p className="mt-1 text-sm font-semibold text-gray-800">
        {value || '-'}
      </p>
    </div>
  );
}

// --------------------------------------------------
// EDITOR WORKSPACE
// --------------------------------------------------

function EditorWorkspace() {
  const [submissions, setSubmissions] = useState<NewsRecord[]>([]);
  const [search, setSearch] = useState('');

  const refresh = () => {
    setSubmissions(loadSubmissions());
  };

  useEffect(() => {
    refresh();

    window.addEventListener('focus', refresh);

    return () => {
      window.removeEventListener('focus', refresh);
    };
  }, []);

  const filtered = submissions.filter((item) =>
    [
      item.headline,
      item.reporterName,
      item.category,
    ]
      .join(' ')
      .toLowerCase()
      .includes(search.toLowerCase()),
  );

  const saveDraft = (submission: NewsRecord) => {
    updateSubmission({
      ...submission,
      status: 'draft',
      isDraft: true,
    });

    refresh();
    window.alert('Article saved as draft.');
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <PageHeader
          title="Editor Workspace"
          description="Review reporter content and prepare articles for publication."
          icon={FileEdit}
        />

        <div className="rounded-2xl border bg-white p-5">
          <SearchBox
            value={search}
            onChange={setSearch}
            placeholder="Search articles..."
          />

          <div className="mt-5 space-y-3">
            {filtered.map((item) => (
              <div
                key={item.id}
                className="rounded-xl border p-4"
              >
                <div className="flex flex-col justify-between gap-3 sm:flex-row">
                  <div>
                    <h3 className="font-bold text-[#102B55]">
                      {item.headline}
                    </h3>

                    <p className="mt-1 text-sm text-gray-500">
                      {item.reporterName} · {item.category} · {item.district}
                    </p>

                    <p className="mt-2 text-sm text-gray-600">
                      {item.summary}
                    </p>
                  </div>

                  <button
                    onClick={() => saveDraft(item)}
                    className="h-fit rounded-xl border px-4 py-2 text-sm font-semibold text-[#102B55]"
                  >
                    Save as Draft
                  </button>
                </div>
              </div>
            ))}

            {filtered.length === 0 && (
              <p className="py-10 text-center text-sm text-gray-500">
                No articles available for editing.
              </p>
            )}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}

// --------------------------------------------------
// BREAKING / FLASH NEWS
// --------------------------------------------------

function BreakingNewsPage() {
  const [submissions, setSubmissions] = useState<NewsRecord[]>([]);

  const refresh = () => {
    setSubmissions(loadSubmissions());
  };

  useEffect(() => {
    refresh();

    window.addEventListener('focus', refresh);

    return () => {
      window.removeEventListener('focus', refresh);
    };
  }, []);

  const publishedArticles = submissions.filter(isPublished);

  const toggleBreaking = (submission: NewsRecord) => {
    updateSubmission({
      ...submission,
      isBreakingNews: !submission.isBreakingNews,
    });

    refresh();
  };

  const active = publishedArticles.filter(
    (item) => item.isBreakingNews,
  ).length;

  return (
    <AdminLayout>
      <div className="space-y-6">
        <PageHeader
          title="Flash News Management"
          description="Choose which published news articles appear in the homepage Flash News banner."
          icon={Radio}
        />

        <div className="grid gap-4 sm:grid-cols-3">
          <StatCard
            title="Published Articles"
            value={publishedArticles.length}
          />

          <StatCard
            title="Active Flash News"
            value={active}
            color="text-red-600"
          />

          <StatCard
            title="Regular News"
            value={publishedArticles.length - active}
          />
        </div>

        <section className="rounded-2xl border bg-white p-5">
          <h2 className="mb-4 font-bold text-[#102B55]">
            Published Articles
          </h2>

          <div className="space-y-3">
            {publishedArticles.map((item) => (
              <div
                key={item.id}
                className="flex flex-col justify-between gap-3 rounded-xl border p-4 sm:flex-row sm:items-center"
              >
                <div>
                  <h3 className="font-bold">
                    {item.headline}
                  </h3>

                  <p className="mt-1 text-xs text-gray-500">
                    {item.category} · {item.reporterName}
                  </p>
                </div>

                <button
                  onClick={() => toggleBreaking(item)}
                  className={`rounded-xl px-4 py-2 text-sm font-bold ${
                    item.isBreakingNews
                      ? 'bg-red-600 text-white'
                      : 'border border-gray-200 text-gray-600'
                  }`}
                >
                  {item.isBreakingNews
                    ? 'Remove from Flash News'
                    : 'Add to Flash News'}
                </button>
              </div>
            ))}

            {publishedArticles.length === 0 && (
              <p className="py-10 text-center text-sm text-gray-500">
                No published articles available.
              </p>
            )}
          </div>
        </section>
      </div>
    </AdminLayout>
  );
}

// --------------------------------------------------
// CATEGORY AND LOCATION MANAGEMENT
// --------------------------------------------------

function SettingsManagementPage({
  module,
}: {
  module: 'categories' | 'locations';
}) {
  const settings = config[module];
  const Icon = settings.icon;

  const [items, setItems] = useState<ModuleItem[]>(() =>
    readModuleData(module, settings.samples || []),
  );

  const [search, setSearch] = useState('');
  const [name, setName] = useState('');
  const [detail, setDetail] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    setItems(readModuleData(module, settings.samples || []));
    setSearch('');
    setName('');
    setDetail('');
    setEditingId(null);
    setShowForm(false);
  }, [module]);

  const save = (updated: ModuleItem[]) => {
    setItems(updated);
    writeModuleData(module, updated);
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!name.trim()) return;

    if (editingId !== null) {
      save(
        items.map((item) =>
          item.id === editingId
            ? {
                ...item,
                name: name.trim(),
                detail: detail.trim(),
              }
            : item,
        ),
      );
    } else {
      save([
        ...items,
        {
          id: genId(module),
          name: name.trim(),
          detail: detail.trim(),
          status: 'Active',
        },
      ]);
    }

    setName('');
    setDetail('');
    setEditingId(null);
    setShowForm(false);
  };

  const edit = (item: ModuleItem) => {
    setEditingId(item.id);
    setName(item.name);
    setDetail(item.detail);
    setShowForm(true);
  };

  const remove = (item: ModuleItem) => {
    if (!window.confirm(`Delete ${item.name}?`)) return;

    save(items.filter((record) => record.id !== item.id));
  };

  const filtered = items.filter((item) =>
    `${item.name} ${item.detail} ${item.status}`
      .toLowerCase()
      .includes(search.toLowerCase()),
  );

  return (
    <AdminLayout>
      <div className="space-y-6">
        <PageHeader
          title={settings.title}
          description={settings.description}
          icon={Icon}
        >
          <button
            onClick={() => {
              setEditingId(null);
              setName('');
              setDetail('');
              setShowForm(!showForm);
            }}
            className="flex items-center justify-center gap-2 rounded-xl bg-[#102B55] px-5 py-3 text-sm font-bold text-white"
          >
            <Plus size={18} />
            Add New
          </button>
        </PageHeader>

        <div className="grid gap-4 sm:grid-cols-3">
          <StatCard
            title="Total Records"
            value={items.length}
          />

          <StatCard
            title="Active"
            value={items.filter(
              (item) => normalizeStatus(item.status) === 'active',
            ).length}
            color="text-green-600"
          />

          <StatCard
            title="Inactive"
            value={items.filter(
              (item) => normalizeStatus(item.status) === 'inactive',
            ).length}
            color="text-red-600"
          />
        </div>

        {showForm && (
          <form
            onSubmit={submit}
            className="space-y-4 rounded-2xl border bg-white p-5"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-[#102B55]">
                {editingId !== null ? 'Edit Record' : 'Add New Record'}
              </h2>

              <button
                type="button"
                onClick={() => setShowForm(false)}
              >
                <X size={20} />
              </button>
            </div>

            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder={settings.columns?.[0] || 'Name'}
              required
              className="w-full rounded-xl border px-4 py-3 outline-none focus:border-blue-600"
            />

            <input
              value={detail}
              onChange={(event) => setDetail(event.target.value)}
              placeholder={settings.columns?.[1] || 'Description'}
              className="w-full rounded-xl border px-4 py-3 outline-none focus:border-blue-600"
            />

            <div className="flex gap-3">
              <button
                type="submit"
                className="flex items-center gap-2 rounded-xl bg-[#102B55] px-5 py-3 font-bold text-white"
              >
                <Save size={17} />
                Save
              </button>

              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="rounded-xl border px-5 py-3 font-semibold"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        <section className="overflow-hidden rounded-2xl border bg-white">
          <div className="border-b p-5">
            <SearchBox
              value={search}
              onChange={setSearch}
            />
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-left">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  {settings.columns?.map((column) => (
                    <th key={column} className="p-4">
                      {column}
                    </th>
                  ))}

                  <th className="p-4 text-right">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody>
                {filtered.map((item) => (
                  <tr key={item.id} className="border-t">
                    <td className="p-4 font-semibold">
                      {item.name}
                    </td>

                    <td className="p-4 text-sm text-gray-500">
                      {item.detail}
                    </td>

                    <td className="p-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-bold ${getStatusColor(item.status)}`}
                      >
                        {item.status}
                      </span>
                    </td>

                    <td className="p-4">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() =>
                            save(
                              items.map((record) =>
                                record.id === item.id
                                  ? {
                                      ...record,
                                      status:
                                        normalizeStatus(record.status) === 'active'
                                          ? 'Inactive'
                                          : 'Active',
                                    }
                                  : record,
                              ),
                            )
                          }
                          title="Change status"
                          className="rounded-lg bg-green-50 p-2 text-green-700"
                        >
                          <CheckCircle size={17} />
                        </button>

                        <button
                          onClick={() => edit(item)}
                          title="Edit"
                          className="rounded-lg bg-blue-50 p-2 text-blue-700"
                        >
                          <Edit size={17} />
                        </button>

                        <button
                          onClick={() => remove(item)}
                          title="Delete"
                          className="rounded-lg bg-red-50 p-2 text-red-600"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {filtered.length === 0 && (
                  <EmptyRow
                    message="No records found."
                    colSpan={4}
                  />
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </AdminLayout>
  );
}

// --------------------------------------------------
// NOTIFICATIONS
// --------------------------------------------------

function NotificationsPage() {
  const [notifications, setNotifications] = useState<NotificationRecord[]>([]);
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [audience, setAudience] = useState('All Users');

  const refresh = () => {
    setNotifications(loadNotifications());
  };

  useEffect(() => {
    refresh();

    window.addEventListener('focus', refresh);
    window.addEventListener('storage', refresh);

    return () => {
      window.removeEventListener('focus', refresh);
      window.removeEventListener('storage', refresh);
    };
  }, []);

  const addNotification = (
    event: FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    if (!title.trim() || !message.trim()) return;

    const notification: NotificationRecord = {
      id: genId('notification'),
      type: 'announcement',
      title: title.trim(),
      body: message.trim(),
      date: new Date().toISOString(),
      read: false,
      audience,
    };

    const updated: NotificationRecord[] = [
      notification,
      ...notifications,
    ];

    saveNotifications(updated);
    setNotifications(updated);

    setTitle('');
    setMessage('');

    window.alert('Notification saved successfully.');
  };

  const remove = (item: NotificationRecord) => {
    if (!window.confirm('Delete this notification?')) return;

    const updated = notifications.filter(
      (notification) => notification.id !== item.id,
    );

    saveNotifications(updated);
    setNotifications(updated);
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <PageHeader
          title="Notifications"
          description="Create and manage notifications for MSR NEWS readers."
          icon={Bell}
        />

        <form
          onSubmit={addNotification}
          className="space-y-4 rounded-2xl border bg-white p-5"
        >
          <h2 className="font-bold text-[#102B55]">
            Create Notification
          </h2>

          <input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Notification title"
            required
            className="w-full rounded-xl border px-4 py-3"
          />

          <textarea
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            placeholder="Write notification message..."
            required
            rows={4}
            className="w-full rounded-xl border px-4 py-3"
          />

          <select
            value={audience}
            onChange={(event) => setAudience(event.target.value)}
            className="w-full rounded-xl border px-4 py-3"
          >
            <option>All Users</option>
            <option>All Reporters</option>
            <option>Approved Reporters</option>
          </select>

          <button
            type="submit"
            className="rounded-xl bg-[#102B55] px-5 py-3 font-bold text-white"
          >
            <Bell size={17} className="mr-2 inline" />
            Save Notification
          </button>
        </form>

        <section className="rounded-2xl border bg-white p-5">
          <h2 className="mb-4 font-bold">
            Notification History
          </h2>

          <div className="space-y-3">
            {notifications.map((item) => (
              <div
                key={item.id}
                className="flex justify-between gap-3 rounded-xl border p-4"
              >
                <div>
                  <h3 className="font-bold">
                    {item.title}
                  </h3>

                  <p className="mt-1 text-sm text-gray-500">
                    {item.body}
                  </p>

                  <p className="mt-2 text-xs text-gray-400">
                    Audience: {item.audience || 'All Users'}
                  </p>

                  <p className="mt-1 text-xs text-gray-400">
                    {formatDate(item.date)}
                  </p>
                </div>

                <button
                  onClick={() => remove(item)}
                  title="Delete notification"
                  className="h-fit rounded-lg bg-red-50 p-2 text-red-600"
                >
                  <Trash2 size={17} />
                </button>
              </div>
            ))}

            {notifications.length === 0 && (
              <p className="py-8 text-center text-sm text-gray-500">
                No notifications available.
              </p>
            )}
          </div>
        </section>
      </div>
    </AdminLayout>
  );
}

// --------------------------------------------------
// ANALYTICS
// --------------------------------------------------

function AnalyticsPage() {
  const [users, setUsers] = useState<UserRecord[]>([]);
  const [reporters, setReporters] = useState<ReporterRecord[]>([]);
  const [submissions, setSubmissions] = useState<NewsRecord[]>([]);

  const refresh = () => {
    setUsers(loadUsers());
    setReporters(loadReporters());
    setSubmissions(loadSubmissions());
  };

  useEffect(() => {
    refresh();

    window.addEventListener('focus', refresh);
    window.addEventListener('storage', refresh);

    return () => {
      window.removeEventListener('focus', refresh);
      window.removeEventListener('storage', refresh);
    };
  }, []);

  const published = submissions.filter(isPublished).length;
  const pending = submissions.filter(isPending).length;
  const rejected = submissions.filter(isRejected).length;

  const approvedReporters = reporters.filter(
    (item) =>
      normalizeStatus(getReporterStatus(item)) === 'approved',
  ).length;

  const stats: {
    title: string;
    value: number;
    Icon: LucideIcon;
  }[] = [
    { title: 'Registered Users', value: users.length, Icon: Users },
    { title: 'Total Reporters', value: reporters.length, Icon: UserCheck },
    { title: 'Approved Reporters', value: approvedReporters, Icon: ShieldCheck },
    { title: 'Total News Submissions', value: submissions.length, Icon: Newspaper },
    { title: 'Published Articles', value: published, Icon: CheckCircle },
    { title: 'Pending Articles', value: pending, Icon: Inbox },
    { title: 'Rejected Articles', value: rejected, Icon: XCircle },
  ];

  return (
    <AdminLayout>
      <div className="space-y-6">
        <PageHeader
          title="Analytics"
          description="Live statistics calculated from your current browser storage."
          icon={BarChart3}
        />

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {stats.map(({ title, value, Icon }) => (
            <div
              key={title}
              className="rounded-2xl border bg-white p-5 shadow-sm"
            >
              <Icon size={23} className="text-[#102B55]" />

              <p className="mt-4 text-sm text-gray-500">
                {title}
              </p>

              <h2 className="mt-1 text-3xl font-black text-[#102B55]">
                {value}
              </h2>
            </div>
          ))}
        </div>

        <div className="rounded-2xl border bg-white p-5">
          <h2 className="font-bold text-[#102B55]">
            News Publication Overview
          </h2>

          <div className="mt-5 space-y-4">
            <Progress
              label="Published"
              value={published}
              total={submissions.length}
            />

            <Progress
              label="Pending"
              value={pending}
              total={submissions.length}
            />

            <Progress
              label="Rejected"
              value={rejected}
              total={submissions.length}
            />
          </div>
        </div>

        <p className="text-xs text-gray-400">
          These figures are based on data available in this browser.
          They are not shared across devices until backend integration.
        </p>
      </div>
    </AdminLayout>
  );
}

function Progress({
  label,
  value,
  total,
}: {
  label: string;
  value: number;
  total: number;
}) {
  const percentage =
    total > 0
      ? Math.round((value / total) * 100)
      : 0;

  return (
    <div>
      <div className="mb-2 flex justify-between text-sm">
        <span className="font-semibold">
          {label}
        </span>

        <span className="text-gray-500">
          {value} ({percentage}%)
        </span>
      </div>

      <div className="h-3 overflow-hidden rounded-full bg-gray-100">
        <div
          className="h-full rounded-full bg-[#003478]"
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}

// --------------------------------------------------
// AUDIT LOG
// --------------------------------------------------

function AuditLogPage() {
  const [logs, setLogs] = useState<AuditRecord[]>([]);

  const refresh = () => {
    setLogs(readModuleData('auditLog', []) as AuditRecord[]);
  };

  useEffect(() => {
    refresh();

    window.addEventListener('focus', refresh);
    window.addEventListener('storage', refresh);

    return () => {
      window.removeEventListener('focus', refresh);
      window.removeEventListener('storage', refresh);
    };
  }, []);

  const clearLogs = () => {
    if (!window.confirm('Clear all saved audit records?')) return;

    writeModuleData('auditLog', []);
    setLogs([]);
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <PageHeader
          title="Audit Log"
          description="View saved administrative activity records."
          icon={History}
        >
          <button
            onClick={clearLogs}
            className="rounded-xl border border-red-200 px-4 py-3 text-sm font-bold text-red-600"
          >
            Clear Logs
          </button>
        </PageHeader>

        <section className="rounded-2xl border bg-white p-5">
          <div className="space-y-3">
            {logs.map((log, index) => (
              <div
                key={log.id || index}
                className="flex items-start gap-3 rounded-xl border p-4"
              >
                <div className="rounded-full bg-blue-50 p-2 text-[#003478]">
                  <History size={18} />
                </div>

                <div>
                  <h3 className="font-semibold">
                    {log.action || log.name || 'Administrative activity'}
                  </h3>

                  <p className="mt-1 text-sm text-gray-500">
                    {log.performedBy || log.detail || 'Administrator'}
                  </p>

                  <p className="mt-1 text-xs text-gray-400">
                    {formatDate(log.createdAt || log.date)}
                  </p>
                </div>
              </div>
            ))}

            {logs.length === 0 && (
              <p className="py-12 text-center text-sm text-gray-500">
                No audit records have been saved yet.
              </p>
            )}
          </div>
        </section>
      </div>
    </AdminLayout>
  );
}

// --------------------------------------------------
// EMPTY TABLE ROW
// --------------------------------------------------

function EmptyRow({
  message,
  colSpan,
}: {
  message: string;
  colSpan: number;
}) {
  return (
    <tr>
      <td
        colSpan={colSpan}
        className="px-5 py-12 text-center text-sm text-gray-500"
      >
        {message}
      </td>
    </tr>
  );
}
