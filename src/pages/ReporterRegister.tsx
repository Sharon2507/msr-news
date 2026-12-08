
// @ts-nocheck
import { useEffect, useRef, useState } from 'react';

import {
  User,
  Mail,
  Phone,
  Lock,
  MapPin,
  Camera,
  Upload,
  CheckCircle2,
  Clock,
  ShieldCheck,
  ShieldAlert,
  FileText,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  RefreshCw,
} from 'lucide-react';

import { useApp } from '../context';

import {
  addReporter,
  loadReporters,
  saveSession,
  updateReporter,
  genId,
} from '../storage';


import {
  isValidEmail,
  isValidMobile,
  readFileAsDataURL,
} from '../utils';

import {
  AuthShell,
  Field,
  FieldError,
  inputCls,
  submitBtn,
  authText,
} from './AuthShared';


// DISTRICTS FOR TELANGANA AND ANDHRA PRADESH
const DISTRICTS_BY_STATE = {
  Telangana: [
    'Adilabad', 'Bhadradri Kothagudem', 'Hanumakonda', 'Hyderabad', 'Jagtial',
    'Jangaon', 'Jayashankar Bhupalpally', 'Jogulamba Gadwal', 'Kamareddy',
    'Karimnagar', 'Khammam', 'Kumuram Bheem', 'Mahabubabad', 'Mahabubnagar',
    'Mancherial', 'Medak', 'Medchal-Malkajgiri', 'Mulugu', 'Nagarkurnool',
    'Nalgonda', 'Narayanpet', 'Nirmal', 'Nizamabad', 'Peddapalli',
    'Rajanna Sircilla', 'Rangareddy', 'Sangareddy', 'Siddipet', 'Suryapet',
    'Vikarabad', 'Wanaparthy', 'Warangal', 'Yadadri Bhuvanagiri',
  ],
  'Andhra Pradesh': [
    'Alluri Sitharama Raju', 'Anakapalli', 'Ananthapuramu', 'Annamayya',
    'Bapatla', 'Chittoor', 'Dr. B.R. Ambedkar Konaseema', 'East Godavari',
    'Eluru', 'Guntur', 'Kakinada', 'Krishna', 'Kurnool', 'Markapuram',
    'Nandyal', 'NTR', 'Palnadu', 'Parvathipuram Manyam', 'Polavaram',
    'Prakasam', 'Sri Potti Sriramulu Nellore', 'Sri Sathya Sai', 'Srikakulam',
    'Tirupati', 'Visakhapatnam', 'Vizianagaram', 'West Godavari', 'Y.S.R. Kadapa',
  ],
};

// SEARCHABLE, STATE-GROUPED DISTRICT DROPDOWN
function SearchableDistrictDropdown({ value, onChange, error }) {
  const [search, setSearch] = useState('');
  const [isOpen, setIsOpen] = useState(false);

  const filteredGroups = Object.entries(DISTRICTS_BY_STATE)
    .map(([state, districts]) => ({
      state,
      districts: districts.filter((district) =>
        district.toLowerCase().includes(search.trim().toLowerCase())
      ),
    }))
    .filter((group) => group.districts.length > 0);

  const handleSelect = (district) => {
    onChange(district);
    setSearch('');
    setIsOpen(false);
  };

  return (
    <div className="relative w-full">
      <input
        type="text"
        value={isOpen ? search : value}
        onFocus={() => {
          setSearch('');
          setIsOpen(true);
        }}
        onChange={(event) => {
          setSearch(event.target.value);
          setIsOpen(true);
        }}
        onKeyDown={(event) => {
          if (event.key === 'Escape') {
            setIsOpen(false);
            setSearch('');
          }
        }}
        placeholder="Search or select your district"
        autoComplete="off"
        aria-label="Search district"
        aria-expanded={isOpen}
        className={`${inputCls} box-border !w-full ${error ? '!border-red-500' : ''}`}
      />

      {isOpen && (
        <>
          <button
            type="button"
            aria-label="Close district list"
            onClick={() => {
              setIsOpen(false);
              setSearch('');
            }}
            className="fixed inset-0 z-40 cursor-default"
          />

          <div className="absolute left-0 right-0 top-full z-50 mt-1 max-h-64 overflow-y-auto rounded-xl border border-gray-200 bg-white shadow-xl">
            {filteredGroups.length > 0 ? (
              filteredGroups.map(({ state, districts }) => (
                <div key={state}>
                  <div className="sticky top-0 z-10 bg-gray-100 px-3 py-2 text-xs font-bold uppercase tracking-wide text-[#003478]">
                    {state} ({districts.length})
                  </div>
                  {districts.map((district) => (
                    <button
                      key={`${state}-${district}`}
                      type="button"
                      onClick={() => handleSelect(district)}
                      className={`w-full px-3 py-2.5 text-left text-sm transition hover:bg-red-50 ${
                        value === district
                          ? 'bg-red-50 font-semibold text-red-600'
                          : 'text-gray-700'
                      }`}
                    >
                      {district}
                      {value === district && (
                        <CheckCircle2 size={15} className="float-right mt-0.5 text-green-600" />
                      )}
                    </button>
                  ))}
                </div>
              ))
            ) : (
              <p className="px-3 py-4 text-center text-sm text-gray-500">
                No districts found. Try another name.
              </p>
            )}
          </div>
        </>
      )}

      {!isOpen && !value && (
        <p className="mt-1 text-xs text-gray-500">
          Search districts from Telangana and Andhra Pradesh.
        </p>
      )}
    </div>
  );
}


const STEPS = [
  'Details',
  'ID Document',
  'Photo',
  'Face Check',
  'OTP',
];

export function ReporterRegisterPage() {
  const { navigate, showToast, refreshSession, lang } = useApp();

  const [step, setStep] = useState(0);

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    mobile: '',
    password: '',
    confirm: '',
    address: '',
    district: '',
  });

  const [errors, setErrors] = useState({});

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [idDocType, setIdDocType] = useState('');
  const [idDocName, setIdDocName] = useState('');
  const [idDocPreview, setIdDocPreview] = useState('');

  const [faceImage, setFaceImage] = useState('');
  const [faceVerified, setFaceVerified] = useState(false);
  const [faceVerifying, setFaceVerifying] = useState(false);

  const [otp, setOtp] = useState('');
  const [otpError, setOtpError] = useState('');

  const [submitted, setSubmitted] = useState(false);

  const [cameraOn, setCameraOn] = useState(false);

  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);

  const msg = (value) => authText(lang, value);

  // UPDATE FORM FIELDS
  const set = (key, value) => {
    setForm((old) => ({
      ...old,
      [key]: value,
    }));

    setErrors((old) => ({
      ...old,
      [key]: '',
    }));
  };

  // STOP CAMERA
  const stopCamera = () => {
    streamRef.current?.getTracks().forEach((track) => {
      track.stop();
    });

    streamRef.current = null;

    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }

    setCameraOn(false);
  };

  // ATTACH CAMERA STREAM
  useEffect(() => {
    if (cameraOn && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
    }
  }, [cameraOn]);

  // STOP CAMERA ON UNMOUNT
  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((track) => {
        track.stop();
      });
    };
  }, []);

  // VALIDATE REGISTRATION DETAILS
  const validateDetails = () => {
    const nextErrors = {};

    const fullName = form.fullName.trim();
    const email = form.email.trim().toLowerCase();
    const mobile = form.mobile.trim();

    if (!fullName) {
      nextErrors.fullName = msg('Full name is required.');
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

    if (!form.password) {
      nextErrors.password = msg('Password is required.');
    } else if (form.password.length < 6) {
      nextErrors.password =
        msg('Password must contain at least 6 characters.');
    }

    if (!form.confirm) {
      nextErrors.confirm = msg('Please confirm your password.');
    } else if (form.confirm !== form.password) {
      nextErrors.confirm = msg('Passwords do not match.');
    }

    if (!form.address.trim()) {
      nextErrors.address = msg('Address is required.');
    }

    if (!form.district) {
      nextErrors.district = msg('Please select your district.');
    }

    const existing = loadReporters() || [];

    if (
      email &&
      existing.some(
        (reporter) =>
          reporter.email?.toLowerCase() === email
      )
    ) {
      nextErrors.email = msg('This email is already registered.');
    }

    if (
      mobile &&
      existing.some(
        (reporter) => reporter.mobile === mobile
      )
    ) {
      nextErrors.mobile = msg(
        'This mobile number is already registered.'
      );
    }

    setErrors(nextErrors);

    return Object.keys(nextErrors).length === 0;
  };

  // OPEN CAMERA
  const startCamera = async () => {
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error('Camera API unavailable');
      }

      const stream =
        await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: 'user',
          },
        });

      streamRef.current = stream;

      setCameraOn(true);
    } catch (error) {
      showToast?.(
        msg('Camera is not available. Please upload a photo instead.')
      );
    }
  };

  // CAPTURE PHOTO
  const capturePhoto = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;

    if (!video || !canvas) return;

    canvas.width = video.videoWidth || 320;
    canvas.height = video.videoHeight || 240;

    const context = canvas.getContext('2d');

    if (context) {
      context.drawImage(
        video,
        0,
        0,
        canvas.width,
        canvas.height
      );

      setFaceImage(
        canvas.toDataURL('image/jpeg', 0.82)
      );

      setFaceVerified(false);
    }

    stopCamera();
  };

  // UPLOAD SELECTED ID / ADDRESS / PRESS DOCUMENT (MAXIMUM 5 MB)
  const uploadId = async (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    const maxDocumentSize = 5 * 1024 * 1024;
    const validTypes = ['image/jpeg', 'image/png', 'application/pdf'];

    if (!idDocType) {
      showToast?.(msg('Please choose a document type first.'));
      event.target.value = '';
      return;
    }

    if (!validTypes.includes(file.type)) {
      showToast?.(msg('Only JPG, PNG or PDF documents are allowed.'));
      event.target.value = '';
      return;
    }

    if (file.size > maxDocumentSize) {
      showToast?.(msg('Document size must not exceed 5 MB.'));
      event.target.value = '';
      return;
    }

    try {
      setIdDocName(file.name);
      if (file.type.startsWith('image/')) {
        setIdDocPreview(await readFileAsDataURL(file));
      } else {
        setIdDocPreview('pdf-selected');
      }
    } catch {
      setIdDocName('');
      setIdDocPreview('');
      showToast?.(msg('Unable to read the selected document.'));
      event.target.value = '';
    }
  };

  // UPLOAD REPORTER PHOTO (MAXIMUM 3 MB)
  const uploadPhoto = async (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    const maxPhotoSize = 3 * 1024 * 1024;
    const validPhotoTypes = ['image/jpeg', 'image/png'];

    if (!validPhotoTypes.includes(file.type)) {
      showToast?.(msg('Please select a JPG or PNG photo.'));
      event.target.value = '';
      return;
    }

    if (file.size > maxPhotoSize) {
      showToast?.(msg('Profile photo size must not exceed 3 MB.'));
      event.target.value = '';
      return;
    }

    try {
      setFaceImage(await readFileAsDataURL(file));
      setFaceVerified(false);
      stopCamera();
    } catch {
      showToast?.(msg('Unable to read the selected photo.'));
    }
  };

  // CONTINUE TO NEXT STEP
  const next = () => {
    if (step === 0 && !validateDetails()) {
      return;
    }

    if (step === 1 && !idDocType) {
      showToast?.(msg('Please choose which document you are uploading.'));
      return;
    }

    if (step === 1 && !idDocName) {
      showToast?.(msg('Please upload the selected document.'));
      return;
    }

    if (step === 2 && !faceImage) {
      showToast?.(msg('Please capture or upload a photograph.'));
      return;
    }

    if (step === 3 && !faceVerified) {
      showToast?.(
        msg('Complete the simulated face verification first.')
      );
      return;
    }

    stopCamera();

    setStep((current) => Math.min(current + 1, 4));
  };

  // GO BACK
  const back = () => {
    stopCamera();

    setStep((current) => Math.max(current - 1, 0));
  };

  // DEMO FACE VERIFICATION
  const runFaceVerification = () => {
    setFaceVerifying(true);

    window.setTimeout(() => {
      setFaceVerifying(false);
      setFaceVerified(true);

      showToast?.(msg('Demo face verification completed.'));
    }, 900);
  };

  // SAVE REGISTRATION
  const finishRegistration = () => {
    const reporter = {
      id: genId('rep'),
      fullName: form.fullName.trim(),
      email: form.email.trim().toLowerCase(),
      mobile: form.mobile.trim(),
      password: form.password,
      idDocumentType: idDocType,
      idDocumentName: idDocName,
      idDocumentPreview: idDocPreview,
      photo: faceImage,
      address: form.address.trim(),
      district: form.district,
      verificationStatus: 'Pending Verification',
      createdAt: new Date().toISOString(),
    };

    addReporter(reporter);

    saveSession({
      type: 'reporter',
      id: reporter.id,
    });

    refreshSession?.();

    setSubmitted(true);

    showToast?.(
      msg('Reporter registration submitted successfully.')
    );
  };

  // VERIFY OTP
  const verifyOtp = () => {
    if (otp.length !== 6) {
      setOtpError(msg('Please enter a 6-digit OTP.'));
      return;
    }

    if (otp !== '123456') {
      setOtpError(msg('Incorrect OTP. Demo OTP is 123456.'));
      return;
    }

    setOtpError('');

    finishRegistration();
  };

  // REGISTRATION SUCCESS SCREEN
  if (submitted) {
    return (
      <AuthShell
        title="Registration Submitted"
        subtitle="Your reporter application has been received."
        showGoogle={false}
      >
        <div className="py-3 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-green-600">
            <CheckCircle2 size={38} />
          </div>

          <h3 className="text-xl font-bold text-gray-900">
            {msg('Thank you for registering!')}
          </h3>

          <p className="mt-2 text-sm text-gray-600">
            {msg('Your account status is Pending Verification. You can check the demo status below.')}
          </p>

          <button
            type="button"
            onClick={() => setStep(5)}
            className={`${submitBtn} mt-6`}
          >
            {msg('View Verification Status')}
          </button>
        </div>

        {step === 5 && (
          <VerificationStatusView
            onHome={() => navigate({ name: 'home' })}
            lang={lang}
          />
        )}
      </AuthShell>
    );
  }

  return (
    <AuthShell
      title="Reporter Registration"
      subtitle="Join MSR NEWS as a reporter (demo)"
      showGoogle={false}
    >
      {/* REGISTRATION PROGRESS */}
      <div className="mb-6 flex gap-2 overflow-x-auto pb-2">
        {STEPS.map((label, index) => (
          <div
            key={label}
            className="flex min-w-fit items-center gap-1.5"
          >
            <span
              className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${
                index < step
                  ? 'bg-green-500 text-white'
                  : index === step
                    ? 'bg-red-600 text-white'
                    : 'bg-gray-200 text-gray-500'
              }`}
            >
              {index < step ? (
                <CheckCircle2 size={15} />
              ) : (
                index + 1
              )}
            </span>

            <span
              className={`text-xs font-medium ${
                index === step
                  ? 'text-gray-900'
                  : 'text-gray-500'
              }`}
            >
              {msg(label)}
            </span>
          </div>
        ))}
      </div>

      {/* STEP 1: REPORTER DETAILS */}
      {step === 0 && (
        <div className="w-full space-y-4">

          {/* FULL NAME */}
          <Field label="Full Name" error={errors.fullName}>
            <div className="relative w-full">
              <User
                size={15}
                strokeWidth={1.8}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="text"
                value={form.fullName}
                onChange={(e) => set('fullName', e.target.value)}
                placeholder={msg('Enter full name')}
                className={`${inputCls} box-border !w-full !pl-[42px]`}
              />
            </div>
          </Field>

          {/* EMAIL */}
          <Field label="Email" error={errors.email}>
            <div className="relative w-full">
              <Mail
                size={15}
                strokeWidth={1.8}
                className="pointer-events-none absolute left-2 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="email"
                value={form.email}
                onChange={(e) => set('email', e.target.value)}
                placeholder={msg('Enter your email')}
                className={`${inputCls} box-border !w-full !pl-[42px]`}
              />
            </div>
          </Field>

          {/* MOBILE NUMBER */}
          <Field label="Mobile Number" error={errors.mobile}>
            <div className="relative w-full">
              <Phone
                size={15}
                strokeWidth={1.8}
                className="pointer-events-none absolute left-2 top-1/2 -translate-y-1/2 text-gray-400"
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
                className={`${inputCls} box-border !w-full !pl-[42px]`}
              />
            </div>
          </Field>

          {/* PASSWORD */}
          <Field label="Password" error={errors.password}>
            <div className="relative w-full">
              <Lock
                size={15}
                strokeWidth={1.8}
                className="pointer-events-none absolute left-2 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type={showPassword ? 'text' : 'password'}
                value={form.password}
                onChange={(e) => set('password', e.target.value)}
                placeholder={msg('Create password')}
                className={`${inputCls} box-border !w-full !pl-[42px] !pr-12`}
              />

              <button
                type="button"
                onClick={() =>
                  setShowPassword((value) => !value)
                }
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500"
                aria-label={msg(showPassword ? 'Hide password' : 'Show password')}
              >
                {showPassword ? (
                  <EyeOff size={17} />
                ) : (
                  <Eye size={17} />
                )}
              </button>
            </div>
          </Field>

          {/* CONFIRM PASSWORD */}
          <Field label="Confirm Password" error={errors.confirm}>
            <div className="relative w-full">
              <Lock
                size={15}
                strokeWidth={1.8}
                className="pointer-events-none absolute left-2 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type={showConfirmPassword ? 'text' : 'password'}
                value={form.confirm}
                onChange={(e) => set('confirm', e.target.value)}
                placeholder={msg('Confirm password')}
                className={`${inputCls} box-border !w-full !pl-[42px] !pr-12`}
              />

              <button
                type="button"
                onClick={() =>
                  setShowConfirmPassword((value) => !value)
                }
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500"
                aria-label={msg(showConfirmPassword ? 'Hide password' : 'Show password')}
              >
                {showConfirmPassword ? (
                  <EyeOff size={17} />
                ) : (
                  <Eye size={17} />
                )}
              </button>
            </div>
          </Field>

          {/* ADDRESS */}
          <Field label="Address" error={errors.address}>
            <div className="relative w-full">
              <MapPin
                size={15}
                strokeWidth={1.8}
                className="pointer-events-none absolute left-2 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="text"
                value={form.address}
                onChange={(e) => set('address', e.target.value)}
                placeholder={msg('Street, city')}
                className={`${inputCls} box-border !w-full !pl-[42px]`}
              />
            </div>
          </Field>

          {/* SEARCHABLE DISTRICT */}
          <Field label="District" error={errors.district}>
            <SearchableDistrictDropdown
              value={form.district}
              onChange={(district) => set('district', district)}
              error={errors.district}
            />
          </Field>

        </div>
      )}

      {/* STEP 2: ID DOCUMENT */}
      {step === 1 && (
        <div className="space-y-4">
          <DemoNote>
            {msg('Demo only: identity documents are not checked by a verification service.')}
          </DemoNote>

          <Field label="Choose Document Type">
            <select
              value={idDocType}
              onChange={(event) => {
                setIdDocType(event.target.value);
                setIdDocName('');
                setIdDocPreview('');
              }}
              className={`${inputCls} box-border !w-full`}
            >
              <option value="">Select the document you want to upload</option>
              <option value="Aadhaar Card">Aadhaar Card</option>
              <option value="PAN Card">PAN Card</option>
              <option value="Voter ID">Voter ID</option>
              <option value="Driving Licence">Driving Licence</option>
              <option value="Passport">Passport</option>
              <option value="Address Proof">Address Proof</option>
              <option value="Press ID Card">Press ID Card</option>
            </select>
          </Field>

          <p className="text-xs text-gray-500">
            Maximum file size: 5 MB. Accepted formats: JPG, PNG and PDF.
          </p>

          <label className={`block rounded-xl border-2 border-dashed p-6 text-center transition ${idDocType ? 'cursor-pointer border-gray-300 hover:border-red-500' : 'cursor-not-allowed border-gray-200 bg-gray-50 opacity-60'}`}>
            <Upload
              size={28}
              className="mx-auto mb-2 text-gray-500"
            />

            <span className="block text-sm font-semibold text-gray-700">
              {idDocType ? `Upload ${idDocType}` : 'Choose a document type first'}
            </span>

            <span className="mt-1 block text-xs text-gray-500">
              JPG, PNG or PDF · Maximum 5 MB
            </span>

            <input
              type="file"
              accept=".jpg,.jpeg,.png,.pdf,image/jpeg,image/png,application/pdf"
              onChange={uploadId}
              disabled={!idDocType}
              className="hidden"
            />
          </label>

          {idDocName && (
            <div className="flex items-center gap-2 rounded-lg bg-gray-50 p-3 text-sm">
              <FileText size={18} className="text-red-600" />

              <span className="min-w-0 flex-1 truncate">
                <span className="block text-xs font-semibold text-gray-500">{idDocType}</span>
                {idDocName}
              </span>

              <CheckCircle2 size={18} className="text-green-600" />
            </div>
          )}

          {idDocPreview && idDocPreview !== 'pdf-selected' && (
            <img
              src={idDocPreview}
              alt="ID document preview"
              className="max-h-48 w-full rounded-lg border object-contain"
            />
          )}

          {idDocPreview === 'pdf-selected' && (
            <p className="text-sm text-green-700">
              {msg('PDF document selected successfully.')}
            </p>
          )}
        </div>
      )}

      {/* STEP 3: REPORTER PHOTO */}
      {step === 2 && (
        <div className="space-y-4">
          <DemoNote>
            {msg('Camera capture is a local demo. Your photo is not sent to a server.')}
          </DemoNote>

          <div className="relative flex aspect-video items-center justify-center overflow-hidden rounded-lg bg-gray-900">
            {faceImage ? (
              <img
                src={faceImage}
                alt="Reporter preview"
                className="h-full w-full object-contain"
              />
            ) : cameraOn ? (
              <video
                ref={videoRef}
                autoPlay
                muted
                playsInline
                className="h-full w-full object-cover"
              />
            ) : (
              <Camera size={42} className="text-white/40" />
            )}

            <canvas ref={canvasRef} className="hidden" />
          </div>

          <div className="flex flex-wrap gap-2">
            {!cameraOn && !faceImage && (
              <button
                type="button"
                onClick={startCamera}
                className="flex-1 rounded-lg bg-[#003478] px-4 py-2.5 text-sm font-semibold text-white"
              >
                {msg('Open Camera')}
              </button>
            )}

            {cameraOn && (
              <button
                type="button"
                onClick={capturePhoto}
                className="flex-1 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white"
              >
                {msg('Capture Photo')}
              </button>
            )}

            {cameraOn && (
              <button
                type="button"
                onClick={stopCamera}
                className="rounded-lg bg-gray-200 px-4 py-2.5 text-sm"
              >
                {msg('Cancel')}
              </button>
            )}

            <label className="flex-1 cursor-pointer rounded-lg bg-gray-100 px-4 py-2.5 text-center text-sm font-semibold text-gray-700">
              {msg('Upload Photo')}
              <span className="mt-1 block text-xs font-normal text-gray-500">JPG or PNG · Maximum 3 MB</span>

              <input
                type="file"
                accept=".jpg,.jpeg,.png,image/jpeg,image/png"
                onChange={uploadPhoto}
                className="hidden"
              />
            </label>

            {faceImage && (
              <button
                type="button"
                onClick={() => {
                  setFaceImage('');
                  setFaceVerified(false);
                }}
                className="rounded-lg bg-gray-200 px-4 py-2.5 text-sm"
              >
                {msg('Retake')}
              </button>
            )}
          </div>
        </div>
      )}

      {/* STEP 4: FACE VERIFICATION */}
      {step === 3 && (
        <div className="space-y-4">
          <DemoNote>
            {msg('This is simulated face verification only. It does not perform biometric identity matching.')}
          </DemoNote>

          <div className="rounded-xl border p-5 text-center">
            {faceImage && (
              <img
                src={faceImage}
                alt="Face preview"
                className="mx-auto mb-4 h-24 w-24 rounded-full object-cover"
              />
            )}

            {faceVerified ? (
              <>
                <CheckCircle2
                  size={38}
                  className="mx-auto mb-2 text-green-600"
                />

                <h3 className="font-bold text-gray-900">
                  {msg('Face Verification Passed (Demo)')}
                </h3>
              </>
            ) : (
              <>
                <ShieldCheck
                  size={38}
                  className="mx-auto mb-2 text-[#003478]"
                />

                <h3 className="font-bold text-gray-900">
                  {msg('Face Verification')}
                </h3>

                <p className="my-2 text-sm text-gray-500">
                  {msg('Run the simulated face check to continue.')}
                </p>

                <button
                  type="button"
                  disabled={faceVerifying}
                  onClick={runFaceVerification}
                  className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-5 py-2.5 font-semibold text-white disabled:opacity-60"
                >
                  {faceVerifying ? (
                    <RefreshCw size={17} className="animate-spin" />
                  ) : (
                    <ShieldCheck size={17} />
                  )}

                  {msg(faceVerifying ? 'Checking...' : 'Run Face Verification')}
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {/* STEP 5: OTP */}
      {step === 4 && (
        <div className="space-y-4">
          <DemoNote>
            {msg('Demo OTP:')} <strong>123456</strong>.{' '}
            {msg('No real SMS is sent.')}
          </DemoNote>

          <Field label="Enter 6-digit OTP">
            <input
              value={otp}
              onChange={(e) => {
                setOtp(
                  e.target.value.replace(/\D/g, '').slice(0, 6)
                );

                setOtpError('');
              }}
              inputMode="numeric"
              maxLength={6}
              placeholder="Enter 123456"
              className={inputCls}
            />
          </Field>

          <FieldError>{otpError}</FieldError>

          <button
            type="button"
            onClick={verifyOtp}
            className={submitBtn}
          >
            {msg('Verify OTP & Submit Registration')}
          </button>
        </div>
      )}

      {/* NAVIGATION BUTTONS */}
      <div className="mt-6 flex gap-3 border-t pt-5">
        {step > 0 && (
          <button
            type="button"
            onClick={back}
            className="flex items-center gap-2 rounded-lg border px-4 py-3 text-sm font-semibold text-gray-700"
          >
            <ArrowLeft size={16} />
            {msg('Back')}
          </button>
        )}

        {step < 4 && (
          <button
            type="button"
            onClick={next}
            className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-red-600 py-3 text-sm font-semibold text-white hover:bg-red-700"
          >
            {msg('Continue')}
            <ArrowRight size={16} />
          </button>
        )}
      </div>

      {/* REPORTER LOGIN LINK */}
      <p className="mt-5 text-center text-sm text-gray-500">
        {msg('Already a reporter?')}{' '}

        <button
          type="button"
          onClick={() => navigate({ name: 'reporterLogin' })}
          className="font-semibold text-red-600 hover:underline"
        >
          {msg('Reporter Login')}
        </button>
      </p>
    </AuthShell>
  );
}

// REPORTER VERIFICATION STATUS COMPONENT
function VerificationStatusView({ onHome, lang }) {
  const { refreshSession, showToast, navigate } = useApp();

  const msg = (value) => authText(lang, value);

  const [status, setStatus] = useState(() => {
    const session = JSON.parse(
      localStorage.getItem('msrnews_session') || '{}'
    );

    return (
      (loadReporters() || []).find(
        (reporter) => reporter.id === session.id
      )?.verificationStatus || 'Pending Verification'
    );
  });

  // SIMULATE VERIFICATION STATUS CHANGES
  const advanceStatus = () => {
    const session = JSON.parse(
      localStorage.getItem('msrnews_session') || '{}'
    );

    const reporter = (loadReporters() || []).find(
      (item) => item.id === session.id
    );

    if (!reporter) {
      showToast?.(
        lang === 'te'
          ? 'రిపోర్టర్ ఖాతా కనుగొనబడలేదు.'
          : lang === 'hi'
            ? 'रिपोर्टर खाता नहीं मिला।'
            : 'Reporter account not found.'
      );
      return;
    }

    const states = [
      'Pending Verification',
      'Under Review',
      'Approved',
    ];

    const index = states.indexOf(
      reporter.verificationStatus
    );

    const nextStatus =
      states[Math.min(index + 1, states.length - 1)];

    updateReporter({
      ...reporter,
      verificationStatus: nextStatus,
    });

    setStatus(nextStatus);

    refreshSession?.();

    showToast?.(
      `${lang === 'te' ? 'డెమో స్థితి నవీకరించబడింది' : lang === 'hi' ? 'डेमो स्थिति अपडेट हुई' : 'Demo status updated'}: ${msg(nextStatus)}`
    );
  };

  const approved = status === 'Approved';

  return (
    <div className="mt-5 space-y-4">
      <div
        className={`rounded-xl border p-4 ${
          approved
            ? 'border-green-200 bg-green-50'
            : 'border-amber-200 bg-amber-50'
        }`}
      >
        <div className="flex items-center gap-3">
          {approved ? (
            <CheckCircle2 className="text-green-600" />
          ) : (
            <Clock className="text-amber-600" />
          )}

          <div>
            <p className="text-xs font-semibold uppercase text-gray-500">
              {msg('Verification Status')}
            </p>

            <p className="font-bold text-gray-900">
              {msg(status)}
            </p>
          </div>
        </div>

        <p className="mt-3 text-sm text-gray-600">
          {approved
            ? msg('Your reporter account is approved in this demo.')
            : msg('Your application is waiting for review. The status button below simulates the review workflow.')}
        </p>
      </div>

      {!approved && (
        <button
          type="button"
          onClick={advanceStatus}
          className="w-full rounded-lg bg-[#003478] py-3 font-semibold text-white"
        >
          {msg('Simulate Next Verification Step')}
        </button>
      )}

      {approved && (
        <button
          type="button"
          onClick={() => navigate({ name: 'reporterDashboard' })}
          className="w-full rounded-lg bg-red-600 py-3 font-semibold text-white"
        >
          {msg('Open Reporter Dashboard')}
        </button>
      )}

      <button
        type="button"
        onClick={onHome}
        className="w-full rounded-lg border py-3 font-semibold text-gray-700"
      >
        {msg('Back to Home')}
      </button>
    </div>
  );
}

// DEMO INFORMATION MESSAGE
function DemoNote({ children }) {
  return (
    <div className="flex gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
      <ShieldAlert size={17} className="shrink-0" />
      <p>{children}</p>
    </div>
  );
}

export default ReporterRegisterPage;
