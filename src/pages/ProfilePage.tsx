
// @ts-nocheck
import { useState } from 'react';
import {
  User,
  Mail,
  Phone,
  Globe,
  Camera,
  Lock,
  Bell,
  LogOut,
  Save,
  Edit3,
  X,
  Check,
} from 'lucide-react';

import { useApp } from '../context';
import { updateUser, saveSession } from '../storage';
import { readFileAsDataURL } from '../utils';

export function ProfilePage() {
  const {
    currentUser,
    navigate,
    logout,
    showToast,
    refreshSession,
    lang,
    setLang,
  } = useApp();

  const [editing, setEditing] = useState(false);

  const [form, setForm] = useState({
    fullName: currentUser?.fullName ?? '',
    email: currentUser?.email ?? '',
    mobile: currentUser?.mobile ?? '',
    preferredLanguage:
      currentUser?.preferredLanguage === 'hi'
        ? 'en'
        : currentUser?.preferredLanguage ?? lang,
    photo: currentUser?.photo ?? '',
  });

  const [pwd, setPwd] = useState({
    current: '',
    next: '',
    confirm: '',
  });

  const [notifSettings, setNotifSettings] = useState({
    breaking: true,
    latest: true,
    local: true,
    district: true,
  });

  const [tab, setTab] = useState('profile');

  if (!currentUser) {
    return (
      <div className="max-w-md mx-auto py-20 text-center">
        <p className="text-news-slate">
          Please log in to view your profile.
        </p>

        <button
          onClick={() => navigate({ name: 'login' })}
          className="mt-4 bg-news-red text-white px-5 py-2 rounded font-semibold"
        >
          User Login
        </button>
      </div>
    );
  }

  // Save profile details
  const saveProfile = () => {
    const updated = {
      ...currentUser,
      ...form,
    };

    updateUser(updated);
    saveSession({
      type: 'user',
      id: updated.id,
    });

    refreshSession();
    setLang(form.preferredLanguage);

    setEditing(false);
    showToast('Profile updated successfully');
  };

  // Change password
  const changePwd = () => {
    if (pwd.current !== currentUser.password) {
      showToast('Current password is incorrect');
      return;
    }

    if (pwd.next.length < 6) {
      showToast('New password must be at least 6 characters');
      return;
    }

    if (pwd.next !== pwd.confirm) {
      showToast('Passwords do not match');
      return;
    }

    updateUser({
      ...currentUser,
      password: pwd.next,
    });

    showToast('Password changed (demo)');

    setPwd({
      current: '',
      next: '',
      confirm: '',
    });
  };

  // Profile photo upload
  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith('image/')) {
      showToast('Please select a valid image');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      showToast('Image size should be less than 5MB');
      return;
    }

    const imageData = await readFileAsDataURL(file);

    setForm((prev) => ({
      ...prev,
      photo: imageData,
    }));
  };

  // Notification toggle
  const toggleNotification = (key) => {
    setNotifSettings((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const tabs = [
    {
      id: 'profile',
      label: 'Profile',
      icon: User,
    },
    {
      id: 'password',
      label: 'Change Password',
      icon: Lock,
    },
    {
      id: 'notifications',
      label: 'Notification Settings',
      icon: Bell,
    },
  ];

  const notificationOptions = [
    {
      key: 'breaking',
      label: 'Breaking News',
      description: 'Important breaking news alerts',
    },
    {
      key: 'latest',
      label: 'Latest News',
      description: 'Updates about the latest headlines',
    },
    {
      key: 'local',
      label: 'Local News',
      description: 'News and updates from your area',
    },
    {
      key: 'district',
      label: 'District Updates',
      description: 'Important district-level updates',
    },
  ];

  return (
    <div className="max-w-3xl mx-auto px-3 sm:px-6 py-6">
      <div className="bg-white rounded-xl shadow-card overflow-hidden">

        {/* PROFILE HEADER */}
        <div className="bg-[#003478] text-white p-5 sm:p-6 flex items-center gap-4">

          {/* WHITE PROFILE CIRCLE WITH BLACK LETTER */}
          <div className="w-20 h-20 rounded-full bg-white border-2 border-white flex items-center justify-center text-2xl font-bold text-black overflow-hidden shrink-0 shadow-md">
            {form.photo ? (
              <img
                src={form.photo}
                alt="Profile"
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="text-black">
                {form.fullName?.charAt(0)?.toUpperCase() || 'U'}
              </span>
            )}
          </div>

          <div className="min-w-0">
            <h1 className="font-headline text-xl sm:text-2xl font-bold truncate">
              {form.fullName}
            </h1>

            <p className="text-sm opacity-80 truncate">
              {form.email}
            </p>

            <span className="inline-block mt-1 text-xs bg-white/15 px-2 py-0.5 rounded">
              Reader Account
            </span>
          </div>

          <button
            onClick={() => logout()}
            className="ml-auto bg-white/10 hover:bg-news-red px-3 py-2 rounded-lg text-sm font-semibold flex items-center gap-1.5 transition-colors shrink-0"
          >
            <LogOut size={16} />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>

        {/* TABS */}
        <div className="flex border-b border-news-ash overflow-x-auto">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`flex items-center gap-2 px-4 py-3 text-sm font-semibold border-b-2 whitespace-nowrap transition-colors ${
                tab === id
                  ? 'border-news-red text-news-red'
                  : 'border-transparent text-news-slate hover:text-news-ink'
              }`}
            >
              <Icon size={16} />
              {label}
            </button>
          ))}
        </div>

        {/* CONTENT */}
        <div className="p-5 sm:p-6">

          {/* PROFILE TAB */}
          {tab === 'profile' && (
            <div className="space-y-5">

              <div className="flex items-center justify-between">
                <h2 className="font-headline text-lg font-bold">
                  Profile Information
                </h2>

                {!editing ? (
                  <button
                    onClick={() => setEditing(true)}
                    className="text-sm text-news-red font-semibold flex items-center gap-1 hover:underline"
                  >
                    <Edit3 size={14} />
                    Edit
                  </button>
                ) : (
                  <div className="flex gap-3">
                    <button
                      onClick={() => {
                        setForm({
                          fullName: currentUser.fullName ?? '',
                          email: currentUser.email ?? '',
                          mobile: currentUser.mobile ?? '',
                          preferredLanguage:
                            currentUser.preferredLanguage === 'hi'
                              ? 'en'
                              : currentUser.preferredLanguage ?? lang,
                          photo: currentUser.photo ?? '',
                        });

                        setEditing(false);
                      }}
                      className="text-sm text-news-slate flex items-center gap-1 hover:text-black"
                    >
                      <X size={14} />
                      Cancel
                    </button>

                    <button
                      onClick={saveProfile}
                      className="text-sm text-news-red font-semibold flex items-center gap-1 hover:underline"
                    >
                      <Save size={14} />
                      Save
                    </button>
                  </div>
                )}
              </div>

              {/* PROFILE PHOTO */}
              {editing && (
                <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                  <label className="block text-sm font-semibold mb-2 text-news-ink">
                    Profile Photo
                  </label>

                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-full bg-white border border-gray-300 flex items-center justify-center text-black font-bold overflow-hidden">
                      {form.photo ? (
                        <img
                          src={form.photo}
                          alt="Profile preview"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        form.fullName?.charAt(0)?.toUpperCase() || 'U'
                      )}
                    </div>

                    <label className="inline-flex items-center gap-2 bg-white border border-gray-300 hover:bg-gray-100 px-4 py-2 rounded-lg cursor-pointer text-sm font-medium text-gray-700 transition-colors">
                      <Camera size={16} />
                      Upload Photo

                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handlePhotoUpload}
                      />
                    </label>
                  </div>
                </div>
              )}

              {/* PERSONAL INFORMATION */}
              <Field2
                label="Full Name"
                icon={<User size={16} />}
                value={form.fullName}
                editable={editing}
                onChange={(v) =>
                  setForm((p) => ({
                    ...p,
                    fullName: v,
                  }))
                }
              />

              <Field2
                label="Email"
                icon={<Mail size={16} />}
                value={form.email}
                editable={editing}
                onChange={(v) =>
                  setForm((p) => ({
                    ...p,
                    email: v,
                  }))
                }
              />

              <Field2
                label="Mobile"
                icon={<Phone size={16} />}
                value={form.mobile}
                editable={editing}
                onChange={(v) =>
                  setForm((p) => ({
                    ...p,
                    mobile: v,
                  }))
                }
              />

              {/* PREFERRED LANGUAGE */}
              <div>
                <label className="block text-sm font-semibold text-news-ink mb-2">
                  Preferred Language
                </label>

                <div className="flex items-center gap-2">
                  <Globe size={16} className="text-news-slate shrink-0" />

                  {editing ? (
                    <select
                      value={form.preferredLanguage}
                      onChange={(e) =>
                        setForm((p) => ({
                          ...p,
                          preferredLanguage: e.target.value,
                        }))
                      }
                      className="flex-1 px-3 py-2.5 border border-gray-300 rounded-lg text-sm bg-white text-gray-800 focus:outline-none focus:ring-2 focus:ring-gray-400"
                    >
                      <option value="en">English</option>
                      <option value="te">Telugu</option>
                    </select>
                  ) : (
                    <span className="text-sm text-news-ink">
                      {form.preferredLanguage === 'te'
                        ? 'Telugu'
                        : 'English'}
                    </span>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* CHANGE PASSWORD TAB */}
          {tab === 'password' && (
            <div className="space-y-4 max-w-md">
              <h2 className="font-headline text-lg font-bold">
                Change Password
              </h2>

              <p className="text-xs text-gray-600 bg-gray-100 border border-gray-200 rounded-lg px-3 py-3">
                Demo only. Passwords are stored in your browser and are not transmitted anywhere.
              </p>

              <PasswordField
                label="Current Password"
                value={pwd.current}
                onChange={(v) =>
                  setPwd((p) => ({
                    ...p,
                    current: v,
                  }))
                }
              />

              <PasswordField
                label="New Password"
                value={pwd.next}
                onChange={(v) =>
                  setPwd((p) => ({
                    ...p,
                    next: v,
                  }))
                }
              />

              <PasswordField
                label="Confirm New Password"
                value={pwd.confirm}
                onChange={(v) =>
                  setPwd((p) => ({
                    ...p,
                    confirm: v,
                  }))
                }
              />

              <button
                onClick={changePwd}
                className="bg-news-red hover:bg-[#00275A] text-white px-5 py-2.5 rounded-lg font-semibold text-sm flex items-center gap-2 transition-colors"
              >
                <Save size={16} />
                Update Password
              </button>
            </div>
          )}

          {/* NOTIFICATION SETTINGS TAB */}
          {tab === 'notifications' && (
            <div className="space-y-5 max-w-lg">

              <div>
                <h2 className="font-headline text-lg font-bold">
                  Notification Settings
                </h2>

                <p className="text-sm text-gray-500 mt-1">
                  Manage the news notifications you want to receive.
                </p>
              </div>

              <div className="bg-gray-50 border border-gray-200 rounded-xl px-4">

                {notificationOptions.map((item) => {
                  const enabled = notifSettings[item.key];

                  return (
                    <div
                      key={item.key}
                      className="flex items-center justify-between gap-4 py-4 border-b border-gray-200 last:border-b-0"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-gray-800">
                          {item.label}
                        </p>

                        <p className="text-xs text-gray-500 mt-1">
                          {item.description}
                        </p>

                        <p className="text-xs text-gray-400 mt-1">
                          {enabled ? 'Enabled' : 'Disabled'}
                        </p>
                      </div>

                      {/* GREY NOTIFICATION TOGGLE */}
                      <button
                        type="button"
                        role="switch"
                        aria-checked={enabled}
                        aria-label={`Toggle ${item.label}`}
                        onClick={() => toggleNotification(item.key)}
                        className={`relative w-12 h-6 rounded-full shrink-0 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-gray-400 focus:ring-offset-2 ${
                          enabled ? 'bg-gray-600' : 'bg-gray-300'
                        }`}
                      >
                        <span
                          className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow-sm transition-transform duration-200 flex items-center justify-center ${
                            enabled ? 'translate-x-6' : 'translate-x-0'
                          }`}
                        >
                          {enabled && (
                            <Check size={11} className="text-gray-600" />
                          )}
                        </span>
                      </button>
                    </div>
                  );
                })}
              </div>

              <p className="text-xs text-gray-400">
                These are demo notification preferences for this session.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// REUSABLE PROFILE FIELD
function Field2({
  label,
  icon,
  value,
  editable,
  onChange,
}) {
  return (
    <div>
      <label className="block text-sm font-semibold text-news-ink mb-2">
        {label}
      </label>

      <div className="flex items-center gap-2">
        <span className="text-news-slate shrink-0">
          {icon}
        </span>

        {editable ? (
          <input
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="flex-1 min-w-0 px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-gray-400"
          />
        ) : (
          <span className="text-sm text-news-ink break-all">
            {value || '-'}
          </span>
        )}
      </div>
    </div>
  );
}

// REUSABLE PASSWORD FIELD
function PasswordField({
  label,
  value,
  onChange,
}) {
  return (
    <div>
      <label className="block text-sm font-semibold mb-2 text-news-ink">
        {label}
      </label>

      <input
        type="password"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-gray-400"
      />
    </div>
  );
}
