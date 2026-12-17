import React, { useEffect, useState } from 'react';
import {
  collection,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import { signInWithPopup, User } from 'firebase/auth';
import { Check, CheckCircle2, FileText, Loader2, Phone } from 'lucide-react';
import {
  ATTIC_SERVICE_IDS,
  BudgetRange,
  COMPANY_INFO,
  DUKE_ENERGY_OPTIONS,
  DukeEnergyStatus,
  PROPERTY_TYPES,
  PropertyType,
  QUOTE_STATUS_META,
  QuoteStatus,
  SERVICES,
  ServiceId,
  TIMELINE_OPTIONS,
  TimelineOption,
} from '../data/catalog';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
  QUOTE_LIMITS,
} from '../lib/firebase';

interface QuoteSectionProps {
  selectedServices: ServiceId[];
  onToggleService: (serviceId: ServiceId) => void;
  prefillNote?: string;
  currentUser: User | null;
  authReady: boolean;
}

interface SubmittedReceipt {
  id: string;
  referenceCode: string;
  customerName: string;
  customerEmail: string;
  services: ServiceId[];
  dukeEnergyCustomer: DukeEnergyStatus;
  estimatedSqFt: number;
  estimatedAtticInches: number | null;
  budgetRange: BudgetRange;
  timeline: TimelineOption;
  status: QuoteStatus;
  emailNotifiedCount: number | null;
}

interface SavedQuoteSummary {
  id: string;
  referenceCode: string;
  services: ServiceId[];
  status: QuoteStatus;
  timeline: TimelineOption;
  budgetRange: BudgetRange;
  estimatedSqFt: number;
  estimatedAtticInches: number | null;
  adminNotes: string;
  createdAtText: string;
}

function generateQuoteDocId(): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `q_${Date.now()}_${rand}`;
}

function generateReferenceCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return `GP-${code}`;
}

export const QuoteSection: React.FC<QuoteSectionProps> = ({
  selectedServices,
  onToggleService,
  prefillNote,
  currentUser,
  authReady,
}) => {
  const [propertyType, setPropertyType] = useState<PropertyType>('single-family');
  const [dukeEnergyCustomer, setDukeEnergyCustomer] = useState<DukeEnergyStatus>('yes');
  const [timeline, setTimeline] = useState<TimelineOption>('standard');
  const budgetRange: BudgetRange = 'custom-sq-ft';
  const [estimatedSqFt, setEstimatedSqFt] = useState<number>(1600);
  const [estimatedAtticInches, setEstimatedAtticInches] = useState<number>(4);

  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [projectNotes, setProjectNotes] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<SubmittedReceipt | null>(null);

  const [myQuotes, setMyQuotes] = useState<SavedQuoteSummary[]>([]);
  const [loadingMyQuotes, setLoadingMyQuotes] = useState(false);
  const [showMyQuotes, setShowMyQuotes] = useState(false);

  useEffect(() => {
    if (!prefillNote) return;
    setProjectNotes((prev) => {
      if (!prev.trim()) return prefillNote;
      if (prev.includes(prefillNote.trim())) return prev;
      return `${prev.trim()} ${prefillNote}`;
    });
  }, [prefillNote]);

  useEffect(() => {
    if (currentUser) {
      if (!customerName && currentUser.displayName) {
        setCustomerName(currentUser.displayName.slice(0, QUOTE_LIMITS.customerName.max));
      }
      if (!customerEmail && currentUser.email) {
        setCustomerEmail(currentUser.email.slice(0, QUOTE_LIMITS.customerEmail.max));
      }
    }
  }, [currentUser]);

  const isAtticJob = selectedServices.some((id) => ATTIC_SERVICE_IDS.includes(id));

  const qualifiesForRebateNote =
    dukeEnergyCustomer === 'yes' &&
    (selectedServices.includes('attic-insulation') ||
      selectedServices.includes('attics-radiant') ||
      selectedServices.includes('attic-vacuum-airseal-blowin') ||
      selectedServices.includes('airseal-weatherization'));

  const loadMySubmittedQuotes = async (uid: string) => {
    setLoadingMyQuotes(true);
    const path = 'quotes';
    try {
      const q = query(collection(db, path), where('ownerId', '==', uid), limit(25));
      const snap = await getDocs(q);
      const items: (SavedQuoteSummary & { createdMs: number })[] = snap.docs.map((docSnap) => {
        const data = docSnap.data();
        const ts = data.createdAt?.toDate ? data.createdAt.toDate() : null;
        return {
          id: docSnap.id,
          referenceCode: String(data.referenceCode ?? ''),
          services: Array.isArray(data.services) ? (data.services as ServiceId[]) : [],
          status: (data.status as QuoteStatus) || 'new',
          timeline: (data.timeline as TimelineOption) || 'standard',
          budgetRange: (data.budgetRange as BudgetRange) || 'custom-sq-ft',
          estimatedSqFt: Number(data.estimatedSqFt ?? 0),
          estimatedAtticInches:
            data.estimatedAtticInches !== undefined && data.estimatedAtticInches !== null
              ? Number(data.estimatedAtticInches)
              : null,
          adminNotes: String(data.adminNotes ?? ''),
          createdMs: ts ? ts.getTime() : 0,
          createdAtText: ts
            ? ts.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
            : 'Just now',
        };
      });
      items.sort((a, b) => b.createdMs - a.createdMs);
      setMyQuotes(items);
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
    } finally {
      setLoadingMyQuotes(false);
    }
  };

  const handleSignInToTrack = async () => {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      if (result.user) {
        setShowMyQuotes(true);
        await loadMySubmittedQuotes(result.user.uid);
      }
    } catch (error) {
      setFormError(
        error instanceof Error ? error.message : 'Unable to complete Google sign-in.',
      );
    }
  };

  const handleToggleMyQuotes = async () => {
    if (!currentUser) {
      await handleSignInToTrack();
      return;
    }
    const next = !showMyQuotes;
    setShowMyQuotes(next);
    if (next) {
      await loadMySubmittedQuotes(currentUser.uid);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (selectedServices.length < QUOTE_LIMITS.services.min) {
      setFormError('Please select at least one insulation or weatherization service.');
      return;
    }

    const cleanName = customerName.trim().slice(0, QUOTE_LIMITS.customerName.max);
    const cleanEmail = customerEmail.trim().slice(0, QUOTE_LIMITS.customerEmail.max);
    const cleanPhone = customerPhone.trim().slice(0, QUOTE_LIMITS.customerPhone.max);
    const cleanPostal = postalCode.trim().slice(0, QUOTE_LIMITS.postalCode.max);
    const cleanNotes = projectNotes.trim().slice(0, QUOTE_LIMITS.projectNotes.max);
    const cleanSqFt = Math.max(
      QUOTE_LIMITS.estimatedSqFt.min,
      Math.min(QUOTE_LIMITS.estimatedSqFt.max, Math.round(Number(estimatedSqFt) || 1600)),
    );
    const cleanAtticInches = isAtticJob
      ? Math.max(
          QUOTE_LIMITS.estimatedAtticInches.min,
          Math.min(
            QUOTE_LIMITS.estimatedAtticInches.max,
            Math.round(Number.isFinite(Number(estimatedAtticInches)) ? Number(estimatedAtticInches) : 0),
          ),
        )
      : null;

    if (cleanName.length < QUOTE_LIMITS.customerName.min) {
      setFormError('Please enter your full name (at least 2 characters).');
      return;
    }
    if (!QUOTE_LIMITS.customerEmail.pattern.test(cleanEmail)) {
      setFormError('Please enter a valid email address.');
      return;
    }
    if (!QUOTE_LIMITS.customerPhone.pattern.test(cleanPhone)) {
      setFormError('Please enter a valid phone number.');
      return;
    }
    if (!QUOTE_LIMITS.postalCode.pattern.test(cleanPostal)) {
      setFormError('Please enter a valid ZIP or postal code.');
      return;
    }
    if (cleanNotes.length < QUOTE_LIMITS.projectNotes.min) {
      setFormError('Please share a brief description of your property and goals (10+ characters).');
      return;
    }

    const quoteId = generateQuoteDocId();
    const referenceCode = generateReferenceCode();
    const ownerId =
      currentUser && currentUser.emailVerified ? currentUser.uid : 'guest';
    const boundedServices = selectedServices.slice(0, QUOTE_LIMITS.services.max);

    setSubmitting(true);
    const path = `quotes/${quoteId}`;
    try {
      const apiPromise = fetch('/api/quotes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: quoteId,
          referenceCode,
          customerName: cleanName,
          customerEmail: cleanEmail,
          customerPhone: cleanPhone,
          postalCode: cleanPostal,
          propertyType,
          services: boundedServices,
          dukeEnergyCustomer,
          timeline,
          budgetRange,
          estimatedSqFt: cleanSqFt,
          estimatedAtticInches: cleanAtticInches,
          projectNotes: cleanNotes,
        }),
      });

      const firestorePromise = setDoc(doc(db, 'quotes', quoteId), {
        referenceCode,
        customerName: cleanName,
        customerEmail: cleanEmail,
        customerPhone: cleanPhone,
        postalCode: cleanPostal,
        propertyType,
        services: boundedServices,
        dukeEnergyCustomer,
        timeline,
        budgetRange,
        estimatedSqFt: cleanSqFt,
        estimatedAtticInches: cleanAtticInches,
        projectNotes: cleanNotes,
        status: 'new',
        ownerId,
        adminNotes: '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      const [apiOutcome, firestoreOutcome] = await Promise.allSettled([
        apiPromise,
        firestorePromise,
      ]);

      let savedToServer = false;
      let emailNotifiedCount: number | null = null;
      if (apiOutcome.status === 'fulfilled' && apiOutcome.value.ok) {
        savedToServer = true;
        try {
          const notifyData = (await apiOutcome.value.json()) as {
            delivered?: boolean;
            recipientsCount?: number;
          };
          if (notifyData.delivered && typeof notifyData.recipientsCount === 'number') {
            emailNotifiedCount = notifyData.recipientsCount;
          }
        } catch {
          // Ignore JSON parse errors on notification summary
        }
      }

      if (!savedToServer && firestoreOutcome.status === 'rejected') {
        handleFirestoreError(firestoreOutcome.reason, OperationType.CREATE, path);
      }

      setReceipt({
        id: quoteId,
        referenceCode,
        customerName: cleanName,
        customerEmail: cleanEmail,
        services: boundedServices,
        dukeEnergyCustomer,
        estimatedSqFt: cleanSqFt,
        estimatedAtticInches: cleanAtticInches,
        budgetRange,
        timeline,
        status: 'new',
        emailNotifiedCount,
      });

      if (currentUser && showMyQuotes) {
        await loadMySubmittedQuotes(currentUser.uid);
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="quote" className="py-20 bg-white border-b border-slate-200">
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-slate-500 tracking-wide mb-3">
              Online Quote Request
            </p>
            <h2
              className="font-display text-3xl md:text-4xl font-bold tracking-tight text-[#0F172A]"
              style={{ textWrap: 'balance' }}
            >
              Request your free insulation estimate online.
            </h2>
          </div>

          {authReady && (
            <button
              type="button"
              onClick={handleToggleMyQuotes}
              className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] text-xs font-semibold text-slate-700 bg-[#F8FAFC] border border-slate-200 rounded-lg hover:border-slate-400 transition-colors whitespace-nowrap shrink-0 self-start cursor-pointer"
            >
              <FileText className="w-4 h-4 text-slate-500" />
              <span>
                {currentUser
                  ? showMyQuotes
                    ? 'Hide My Quotes'
                    : 'View My Quotes'
                  : 'Sign In to Track Quotes'}
              </span>
            </button>
          )}
        </div>

        {/* Optional Signed-In Customer Quote History */}
        {showMyQuotes && currentUser && (
          <div className="mb-10 p-6 rounded-2xl border border-slate-200 bg-[#F8FAFC]">
            <div className="flex items-center justify-between gap-4 mb-4">
              <div>
                <h3 className="font-display text-base font-bold text-[#0F172A]">
                  Your Submitted Quote Requests
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Signed in as {currentUser.email}
                </p>
              </div>
              {loadingMyQuotes && <Loader2 className="w-4 h-4 animate-spin text-slate-500" />}
            </div>

            {!loadingMyQuotes && myQuotes.length === 0 ? (
              <p className="text-sm text-slate-600">
                No quotes found under this account yet. Submit the form below to track your
                request here.
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {myQuotes.map((item) => {
                  const meta = QUOTE_STATUS_META[item.status];
                  return (
                    <div
                      key={item.id}
                      className="p-4 rounded-xl bg-white border border-slate-200 flex flex-col gap-2"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <span className="font-mono text-xs font-semibold text-[#0F172A] tabular-nums">
                          {item.referenceCode}
                        </span>
                        <span
                          className={`text-xs font-medium px-2.5 py-0.5 rounded-md border ${meta.badgeClass}`}
                        >
                          {meta.label}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600">
                        {item.services
                          .map((id) => SERVICES.find((s) => s.id === id)?.shortTitle ?? id)
                          .join(' · ')}
                      </p>
                      <p className="text-xs font-mono text-slate-500 tabular-nums">
                        {item.estimatedSqFt.toLocaleString()} sq ft
                        {item.estimatedAtticInches !== null && (
                          <> · {item.estimatedAtticInches}&quot; attic depth</>
                        )}{' '}
                        · Submitted {item.createdAtText}
                      </p>
                      {item.adminNotes && (
                        <p className="text-xs text-slate-700 bg-slate-50 border border-slate-200 rounded-lg p-2.5 mt-1">
                          Estimator note: {item.adminNotes}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Main Quote Form or Receipt */}
          <div className="lg:col-span-8">
            {receipt ? (
              <div className="p-8 md:p-10 rounded-2xl border border-slate-200 bg-[#F8FAFC]">
                <div className="flex items-center gap-3 text-[#15803D] mb-4">
                  <CheckCircle2 className="w-6 h-6 shrink-0" />
                  <span className="text-sm font-semibold">Estimate Request Logged</span>
                </div>

                <h3 className="font-display text-2xl font-bold tracking-tight text-[#0F172A] mb-2">
                  Thank you, {receipt.customerName}.
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed mb-6">
                  Green Planet Home Insulation LLC has received your request. Our team will reach out
                  to <span className="font-medium text-slate-900">{receipt.customerEmail}</span> to
                  confirm your inspection window and review any applicable Duke Energy rebates or
                  tax credits.
                  {receipt.emailNotifiedCount !== null && receipt.emailNotifiedCount > 0 && (
                    <>
                      {' '}
                      Notification alerts were sent to {receipt.emailNotifiedCount} team{' '}
                      {receipt.emailNotifiedCount === 1 ? 'inbox' : 'inboxes'}.
                    </>
                  )}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-5 rounded-xl bg-white border border-slate-200 mb-6">
                  <div>
                    <p className="text-xs text-slate-500 mb-1">Reference Code</p>
                    <p className="font-mono text-sm font-semibold text-[#0F172A] tabular-nums">
                      {receipt.referenceCode}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 mb-1">Property Area</p>
                    <p className="font-mono text-sm font-semibold text-[#0F172A] tabular-nums">
                      {receipt.estimatedSqFt.toLocaleString()} sq ft
                      {receipt.estimatedAtticInches !== null && (
                        <> · {receipt.estimatedAtticInches}&quot; existing attic</>
                      )}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 mb-1">Current Status</p>
                    <p className="text-sm font-semibold text-[#15803D]">
                      {QUOTE_STATUS_META[receipt.status].label}
                    </p>
                  </div>
                </div>

                <div className="mb-6">
                  <p className="text-xs font-medium text-slate-500 mb-2">Requested Services</p>
                  <p className="text-sm text-slate-800 font-medium">
                    {receipt.services
                      .map((id) => SERVICES.find((s) => s.id === id)?.title ?? id)
                      .join(' · ')}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setReceipt(null);
                    setProjectNotes('');
                  }}
                  className="px-5 py-2.5 min-h-[44px] text-sm font-semibold text-white bg-[#15803D] rounded-lg hover:bg-[#166534] transition-colors cursor-pointer"
                >
                  Submit Another Quote Request
                </button>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                noValidate
                className="p-7 md:p-9 rounded-2xl border border-slate-200 bg-[#F8FAFC] space-y-8"
              >
                {/* Step 1: Select Services */}
                <div>
                  <div className="flex items-center justify-between gap-4 mb-3">
                    <label className="font-display text-base font-bold text-[#0F172A]">
                      1. Select Insulation, Weatherization &amp; Junk Removal Services
                    </label>
                    <span className="text-xs font-mono text-slate-500 tabular-nums">
                      {selectedServices.length} selected
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {SERVICES.map((service) => {
                      const active = selectedServices.includes(service.id);
                      return (
                        <button
                          key={service.id}
                          type="button"
                          onClick={() => onToggleService(service.id)}
                          aria-pressed={active}
                          className={`p-3.5 rounded-xl border text-left transition-colors duration-150 flex items-start justify-between gap-3 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D] ${
                            active
                              ? 'bg-white border-[#15803D] text-[#0F172A]'
                              : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                          }`}
                        >
                          <div>
                            <p className="text-sm font-semibold text-[#0F172A]">
                              {service.index}. {service.shortTitle}
                            </p>
                            <p className="text-xs text-slate-500 mt-0.5">{service.turnaround}</p>
                          </div>
                          <span
                            aria-hidden="true"
                            className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 mt-0.5 ${
                              active
                                ? 'bg-[#15803D] border-[#15803D] text-white'
                                : 'border-slate-300 bg-slate-50'
                            }`}
                          >
                            {active && <Check className="w-3.5 h-3.5" />}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Step 2: Property, Duke Energy, Timeline & Area */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-6 border-t border-slate-200">
                  <div>
                    <label
                      htmlFor="quote-property"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      Building / Property Type
                    </label>
                    <select
                      id="quote-property"
                      value={propertyType}
                      onChange={(e) => setPropertyType(e.target.value as PropertyType)}
                      className="w-full h-11 px-3.5 text-sm bg-white border border-slate-300 rounded-lg text-[#0F172A] focus:outline-none focus:border-[#15803D]"
                    >
                      {PROPERTY_TYPES.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="quote-duke"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      Duke Energy Rebate Check
                    </label>
                    <select
                      id="quote-duke"
                      value={dukeEnergyCustomer}
                      onChange={(e) => setDukeEnergyCustomer(e.target.value as DukeEnergyStatus)}
                      className="w-full h-11 px-3.5 text-sm bg-white border border-slate-300 rounded-lg text-[#0F172A] focus:outline-none focus:border-[#15803D]"
                    >
                      {DUKE_ENERGY_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="quote-timeline"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      Target Timeline
                    </label>
                    <select
                      id="quote-timeline"
                      value={timeline}
                      onChange={(e) => setTimeline(e.target.value as TimelineOption)}
                      className="w-full h-11 px-3.5 text-sm bg-white border border-slate-300 rounded-lg text-[#0F172A] focus:outline-none focus:border-[#15803D]"
                    >
                      {TIMELINE_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="quote-sqft"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      Approximate House / Attic / Crawl Space Area (sq ft)
                    </label>
                    <input
                      id="quote-sqft"
                      type="number"
                      min={QUOTE_LIMITS.estimatedSqFt.min}
                      max={QUOTE_LIMITS.estimatedSqFt.max}
                      value={estimatedSqFt}
                      onChange={(e) => setEstimatedSqFt(Number(e.target.value))}
                      className="w-full h-11 px-3.5 text-sm font-mono tabular-nums bg-white border border-slate-300 rounded-lg text-[#0F172A] focus:outline-none focus:border-[#15803D]"
                    />
                  </div>
                </div>

                {/* Conditional Attic Depth Estimate (Shown for Attic Jobs) */}
                {isAtticJob && (
                  <div className="p-5 rounded-xl bg-white border border-slate-200 space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <label
                          htmlFor="quote-attic-inches"
                          className="block text-xs font-semibold text-[#0F172A]"
                        >
                          Estimated Inches of Insulation Currently in the Attic
                        </label>
                        <p className="text-xs text-slate-500 mt-0.5">
                          Helps Lee Estep estimate top-off depth or vacuum removal volume (R-38 to
                          R-49 code is ~13–16 in).
                        </p>
                      </div>
                      <span className="text-xs font-mono font-semibold text-[#15803D] tabular-nums whitespace-nowrap">
                        {estimatedAtticInches} in currently
                      </span>
                    </div>

                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                      <div className="relative sm:w-36 shrink-0">
                        <input
                          id="quote-attic-inches"
                          type="number"
                          min={QUOTE_LIMITS.estimatedAtticInches.min}
                          max={QUOTE_LIMITS.estimatedAtticInches.max}
                          value={estimatedAtticInches}
                          onChange={(e) => setEstimatedAtticInches(Number(e.target.value))}
                          className="w-full h-10 px-3 pr-10 text-sm font-mono tabular-nums bg-[#F8FAFC] border border-slate-300 rounded-lg text-[#0F172A] focus:outline-none focus:border-[#15803D]"
                        />
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-500 pointer-events-none">
                          in
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {[
                          { value: 0, label: '0 in (Bare)' },
                          { value: 3, label: '3 in (Low)' },
                          { value: 6, label: '6 in (Settled)' },
                          { value: 9, label: '9 in (Partial)' },
                          { value: 12, label: '12+ in' },
                        ].map((preset) => {
                          const active = estimatedAtticInches === preset.value;
                          return (
                            <button
                              key={preset.value}
                              type="button"
                              onClick={() => setEstimatedAtticInches(preset.value)}
                              className={`px-3 py-1.5 min-h-[36px] text-xs font-medium rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                                active
                                  ? 'bg-[#15803D] border-[#15803D] text-white'
                                  : 'bg-[#F8FAFC] border-slate-200 text-slate-700 hover:border-slate-400'
                              }`}
                            >
                              {preset.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}

                {/* Step 3: Contact & Site Notes */}
                <div className="pt-6 border-t border-slate-200 space-y-5">
                  <h3 className="font-display text-base font-bold text-[#0F172A]">
                    2. Contact &amp; Property Information
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label
                        htmlFor="quote-name"
                        className="block text-xs font-semibold text-slate-700 mb-1.5"
                      >
                        Full Name *
                      </label>
                      <input
                        id="quote-name"
                        type="text"
                        required
                        maxLength={QUOTE_LIMITS.customerName.max}
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="e.g., Sarah Miller"
                        className="w-full h-11 px-3.5 text-sm bg-white border border-slate-300 rounded-lg text-[#0F172A] placeholder:text-slate-400 focus:outline-none focus:border-[#15803D]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="quote-email"
                        className="block text-xs font-semibold text-slate-700 mb-1.5"
                      >
                        Email Address *
                      </label>
                      <input
                        id="quote-email"
                        type="email"
                        required
                        maxLength={QUOTE_LIMITS.customerEmail.max}
                        value={customerEmail}
                        onChange={(e) => setCustomerEmail(e.target.value)}
                        placeholder="sarah@example.com"
                        className="w-full h-11 px-3.5 text-sm bg-white border border-slate-300 rounded-lg text-[#0F172A] placeholder:text-slate-400 focus:outline-none focus:border-[#15803D]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="quote-phone"
                        className="block text-xs font-semibold text-slate-700 mb-1.5"
                      >
                        Phone Number *
                      </label>
                      <input
                        id="quote-phone"
                        type="tel"
                        required
                        maxLength={QUOTE_LIMITS.customerPhone.max}
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        placeholder="(336) 555-0142"
                        className="w-full h-11 px-3.5 text-sm bg-white border border-slate-300 rounded-lg text-[#0F172A] placeholder:text-slate-400 focus:outline-none focus:border-[#15803D]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="quote-postal"
                        className="block text-xs font-semibold text-slate-700 mb-1.5"
                      >
                        Property ZIP Code *
                      </label>
                      <input
                        id="quote-postal"
                        type="text"
                        required
                        maxLength={QUOTE_LIMITS.postalCode.max}
                        value={postalCode}
                        onChange={(e) => setPostalCode(e.target.value)}
                        placeholder="27101"
                        className="w-full h-11 px-3.5 text-sm font-mono bg-white border border-slate-300 rounded-lg text-[#0F172A] placeholder:text-slate-400 focus:outline-none focus:border-[#15803D]"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label
                        htmlFor="quote-notes"
                        className="block text-xs font-semibold text-slate-700"
                      >
                        Project Details &amp; Specialty Needs *
                      </label>
                      <span className="text-xs font-mono text-slate-400 tabular-nums">
                        {projectNotes.length} / {QUOTE_LIMITS.projectNotes.max}
                      </span>
                    </div>
                    <textarea
                      id="quote-notes"
                      required
                      rows={4}
                      maxLength={QUOTE_LIMITS.projectNotes.max}
                      value={projectNotes}
                      onChange={(e) => setProjectNotes(e.target.value)}
                      placeholder="Share details about your attic, radiant barrier knee walls, crawl space insulation or moisture needs, junk removal cleanout, or Knauf / Pink Panther material preference..."
                      className="w-full p-3.5 text-sm bg-white border border-slate-300 rounded-lg text-[#0F172A] placeholder:text-slate-400 focus:outline-none focus:border-[#15803D] leading-relaxed"
                    />
                  </div>
                </div>

                {formError && (
                  <div
                    role="alert"
                    className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-sm text-red-800"
                  >
                    {formError}
                  </div>
                )}

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
                  <p className="text-xs text-slate-500">
                    Free on-site estimates · BPI Professionals · Est. 2009
                  </p>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[44px] text-sm font-semibold text-white bg-[#15803D] rounded-lg hover:bg-[#166534] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#15803D]"
                  >
                    {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                    <span>{submitting ? 'Submitting Request...' : 'Request Free Quote'}</span>
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Right Sidebar: Estimate & Direct Contact */}
          <aside className="lg:col-span-4 space-y-6">
            <div className="p-7 rounded-2xl border border-slate-200 bg-[#0F172A] text-white">
              <p className="text-xs font-medium text-slate-300 tracking-wide mb-3">
                Custom Square-Footage Estimate
              </p>

              <p className="font-display text-xl font-bold tracking-tight text-white mb-2">
                {selectedServices.length > 0 ? (
                  <>
                    {selectedServices.length}{' '}
                    {selectedServices.length === 1 ? 'Service' : 'Services'} ·{' '}
                    <span className="font-mono tabular-nums">
                      {(Number(estimatedSqFt) || 1600).toLocaleString()} sq ft
                    </span>
                    {isAtticJob && (
                      <span className="font-mono tabular-nums text-sm font-medium text-[#4ADE80] block mt-1">
                        Existing attic depth: {estimatedAtticInches} in
                      </span>
                    )}
                  </>
                ) : (
                  'Select your home services'
                )}
              </p>

              <p className="text-xs text-slate-300 leading-relaxed mb-5">
                Every quote is priced specifically for your home&apos;s square footage, existing
                insulation depth, and accessibility following a free on-site inspection.
              </p>

              {selectedServices.length > 0 && (
                <ul className="space-y-1.5 mb-5 text-xs text-slate-200 border-t border-slate-700/80 pt-4">
                  {selectedServices.map((id) => {
                    const svc = SERVICES.find((s) => s.id === id);
                    return (
                      <li key={id} className="flex items-center gap-2">
                        <span aria-hidden="true" className="text-[#4ADE80]">
                          —
                        </span>
                        <span>{svc?.shortTitle ?? id}</span>
                      </li>
                    );
                  })}
                </ul>
              )}

              {qualifiesForRebateNote && (
                <div className="p-3.5 rounded-xl bg-emerald-950/80 border border-emerald-700/60 mb-5">
                  <p className="text-xs font-semibold text-[#4ADE80] mb-0.5">
                    Duke Energy Rebate Opportunity
                  </p>
                  <p className="text-xs text-slate-200 leading-relaxed">
                    Selected attic or air-sealing work may qualify for up to $700 in Duke Energy
                    rebates plus federal tax credits.
                  </p>
                </div>
              )}

              <div className="border-t border-slate-700/80 pt-5 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-300">Office (Katie Katz)</span>
                  <a
                    href={`tel:${COMPANY_INFO.officePhone}`}
                    className="font-mono font-medium text-white hover:underline tabular-nums"
                  >
                    {COMPANY_INFO.officePhone}
                  </a>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-300">Email</span>
                  <a
                    href={`mailto:${COMPANY_INFO.email}`}
                    className="font-mono font-medium text-[#4ADE80] hover:underline"
                  >
                    {COMPANY_INFO.email}
                  </a>
                </div>
              </div>
            </div>

            <div className="p-6 rounded-2xl border border-slate-200 bg-[#F8FAFC] space-y-3">
              <div className="flex items-center gap-2 text-[#0F172A]">
                <Phone className="w-4 h-4 text-[#15803D]" />
                <h3 className="font-display text-sm font-bold">Prefer to speak by phone?</h3>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Call our office directly at{' '}
                <span className="font-mono font-semibold text-slate-900 tabular-nums">
                  {COMPANY_INFO.officePhone}
                </span>{' '}
                or email{' '}
                <span className="font-mono font-semibold text-slate-900">
                  {COMPANY_INFO.email}
                </span>
                .
              </p>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
};
