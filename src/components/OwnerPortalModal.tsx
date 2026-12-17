import React, { useEffect, useState } from 'react';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';
import { signInWithPopup, signOut, User } from 'firebase/auth';
import { ExternalLink, Loader2, LogOut, Mail, Plus, Send, ShieldCheck, Trash2, X } from 'lucide-react';
import {
  BUDGET_OPTIONS,
  DUKE_ENERGY_OPTIONS,
  PROPERTY_TYPES,
  QUOTE_STATUS_META,
  QuoteStatus,
  SERVICES,
  TIMELINE_OPTIONS,
} from '../data/catalog';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  isAuthorizedAdminEmail,
  isOwnerEmail,
  OperationType,
  QUOTE_LIMITS,
} from '../lib/firebase';

interface OwnerPortalModalProps {
  open: boolean;
  onClose: () => void;
  currentUser: User | null;
  facebookUrl: string;
  onFacebookUrlChange: (nextUrl: string) => void;
}

interface QuoteRecord {
  id: string;
  referenceCode: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  postalCode: string;
  propertyType: string;
  dukeEnergyCustomer: string;
  services: string[];
  timeline: string;
  budgetRange: string;
  estimatedSqFt: number;
  estimatedAtticInches: number | null;
  projectNotes: string;
  status: QuoteStatus;
  adminNotes: string;
  createdAtText: string;
}

type EmailProviderStatus = 'resend' | 'smtp' | 'unconfigured';

const STATUS_FILTERS: { id: 'all' | QuoteStatus; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'new', label: 'New' },
  { id: 'reviewing', label: 'Reviewing' },
  { id: 'scheduled', label: 'Scheduled' },
  { id: 'quoted', label: 'Estimate Sent' },
  { id: 'archived', label: 'Archived' },
];

function buildForwardMailto(q: QuoteRecord, recipients: string[]): string {
  const toList = recipients.length > 0 ? recipients.join(',') : 'gphsllc@gmail.com';
  const serviceNames = q.services
    .map((id) => SERVICES.find((s) => s.id === id)?.shortTitle ?? id)
    .join(', ');
  const subject = encodeURIComponent(
    `Quote Request ${q.referenceCode} — ${q.customerName} (${q.postalCode})`,
  );
  const lines = [
    `Reference: ${q.referenceCode}`,
    `Customer: ${q.customerName}`,
    `Email: ${q.customerEmail}`,
    `Phone: ${q.customerPhone}`,
    `ZIP Code: ${q.postalCode}`,
    `Area: ${q.estimatedSqFt.toLocaleString()} sq ft`,
    ...(q.estimatedAtticInches !== null ? [`Existing Attic Depth: ${q.estimatedAtticInches} in`] : []),
    `Services: ${serviceNames}`,
    `Notes: ${q.projectNotes}`,
  ];
  return `mailto:${encodeURIComponent(toList).replace(/%2C/g, ',')}?subject=${subject}&body=${encodeURIComponent(lines.join('\n'))}`;
}

export const OwnerPortalModal: React.FC<OwnerPortalModalProps> = ({
  open,
  onClose,
  currentUser,
  facebookUrl,
  onFacebookUrlChange,
}) => {
  const [quotes, setQuotes] = useState<QuoteRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [statusFilter, setStatusFilter] = useState<'all' | QuoteStatus>('all');
  const [authError, setAuthError] = useState<string | null>(null);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [draftNotes, setDraftNotes] = useState<Record<string, string>>({});

  // Multi-email notification recipient management
  const [recipients, setRecipients] = useState<string[]>([
    'Patricklc2006@gmail.com',
    'gphsllc@gmail.com',
  ]);
  const [emailProvider, setEmailProvider] = useState<EmailProviderStatus>('unconfigured');
  const [newRecipient, setNewRecipient] = useState('');
  const [savingRecipients, setSavingRecipients] = useState(false);
  const [testingEmail, setTestingEmail] = useState(false);
  const [recipientFeedback, setRecipientFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  // Facebook Page URL management
  const [draftFacebookUrl, setDraftFacebookUrl] = useState(facebookUrl);
  const [savingFacebook, setSavingFacebook] = useState(false);
  const [facebookFeedback, setFacebookFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  useEffect(() => {
    setDraftFacebookUrl(facebookUrl);
  }, [facebookUrl]);

  const isTeamAccess =
    Boolean(currentUser?.emailVerified) && isAuthorizedAdminEmail(currentUser?.email);
  const isPrimaryOwner =
    Boolean(currentUser?.emailVerified) && isOwnerEmail(currentUser?.email);

  const fetchNotificationSettings = async () => {
    if (!currentUser || !isTeamAccess) return;
    try {
      const token = await currentUser.getIdToken();
      const res = await fetch('/api/notification-settings', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) return;
      const data = (await res.json()) as {
        recipients?: string[];
        emailProvider?: EmailProviderStatus;
      };
      if (Array.isArray(data.recipients) && data.recipients.length > 0) {
        setRecipients(data.recipients);
      }
      if (data.emailProvider) {
        setEmailProvider(data.emailProvider);
      }
    } catch {
      // Ignore network errors while viewing quotes
    }
  };

  const fetchQuotes = async () => {
    if (!isTeamAccess) return;
    setLoading(true);
    const path = 'quotes';
    try {
      const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(50));
      const snap = await getDocs(q);
      const list: QuoteRecord[] = snap.docs.map((docSnap) => {
        const d = docSnap.data();
        const ts = d.createdAt?.toDate ? d.createdAt.toDate() : null;
        return {
          id: docSnap.id,
          referenceCode: String(d.referenceCode ?? ''),
          customerName: String(d.customerName ?? ''),
          customerEmail: String(d.customerEmail ?? ''),
          customerPhone: String(d.customerPhone ?? ''),
          postalCode: String(d.postalCode ?? ''),
          propertyType: String(d.propertyType ?? ''),
          dukeEnergyCustomer: String(d.dukeEnergyCustomer ?? 'unsure'),
          services: Array.isArray(d.services) ? d.services.map(String) : [],
          timeline: String(d.timeline ?? ''),
          budgetRange: String(d.budgetRange ?? ''),
          estimatedSqFt: Number(d.estimatedSqFt ?? 0),
          estimatedAtticInches:
            d.estimatedAtticInches !== undefined && d.estimatedAtticInches !== null
              ? Number(d.estimatedAtticInches)
              : null,
          projectNotes: String(d.projectNotes ?? ''),
          status: (d.status as QuoteStatus) || 'new',
          adminNotes: String(d.adminNotes ?? ''),
          createdAtText: ts
            ? ts.toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
              })
            : 'Recent',
        };
      });
      setQuotes(list);
      const notesMap: Record<string, string> = {};
      list.forEach((item) => {
        notesMap[item.id] = item.adminNotes;
      });
      setDraftNotes(notesMap);
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open && isTeamAccess) {
      fetchQuotes();
      fetchNotificationSettings();
    }
  }, [open, isTeamAccess]);

  if (!open) return null;

  const handleSignIn = async () => {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : 'Unable to sign in with Google.');
    }
  };

  const persistRecipients = async (nextRecipients: string[]) => {
    if (!currentUser || !isPrimaryOwner) return;
    setSavingRecipients(true);
    setRecipientFeedback(null);
    try {
      const token = await currentUser.getIdToken();
      const res = await fetch('/api/notification-settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ recipients: nextRecipients }),
      });
      const data = (await res.json()) as {
        recipients?: string[];
        emailProvider?: EmailProviderStatus;
        error?: string;
      };
      if (!res.ok) {
        setRecipientFeedback({
          type: 'error',
          text: data.error || 'Could not update email recipients.',
        });
        return;
      }
      if (Array.isArray(data.recipients)) {
        setRecipients(data.recipients);
      }
      if (data.emailProvider) {
        setEmailProvider(data.emailProvider);
      }
      setRecipientFeedback({
        type: 'success',
        text: 'Notification recipient list saved.',
      });
    } catch {
      setRecipientFeedback({
        type: 'error',
        text: 'Network error updating notification list.',
      });
    } finally {
      setSavingRecipients(false);
    }
  };

  const handleAddRecipient = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newRecipient.trim();
    if (!QUOTE_LIMITS.customerEmail.pattern.test(trimmed)) {
      setRecipientFeedback({ type: 'error', text: 'Enter a valid email address.' });
      return;
    }
    if (recipients.some((r) => r.toLowerCase() === trimmed.toLowerCase())) {
      setRecipientFeedback({ type: 'error', text: 'That email is already on the list.' });
      return;
    }
    if (recipients.length >= 15) {
      setRecipientFeedback({ type: 'error', text: 'Maximum of 15 recipient emails supported.' });
      return;
    }
    const next = [...recipients, trimmed];
    setNewRecipient('');
    await persistRecipients(next);
  };

  const handleRemoveRecipient = async (emailToRemove: string) => {
    if (recipients.length <= 1) {
      setRecipientFeedback({
        type: 'error',
        text: 'At least one notification email is required.',
      });
      return;
    }
    const next = recipients.filter((r) => r.toLowerCase() !== emailToRemove.toLowerCase());
    await persistRecipients(next);
  };

  const handleSendTestEmail = async () => {
    if (!currentUser || !isPrimaryOwner) return;
    setTestingEmail(true);
    setRecipientFeedback(null);
    try {
      const token = await currentUser.getIdToken();
      const res = await fetch('/api/notification-settings/test', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = (await res.json()) as {
        delivered?: boolean;
        recipientsCount?: number;
        reason?: string;
      };
      if (data.delivered) {
        setRecipientFeedback({
          type: 'success',
          text: `Test email sent to ${data.recipientsCount ?? recipients.length} recipient(s).`,
        });
      } else {
        setRecipientFeedback({
          type: 'error',
          text:
            data.reason ||
            'Email delivery credentials are not configured yet. Add SMTP or Resend secrets in AI Studio Settings.',
        });
      }
    } catch {
      setRecipientFeedback({
        type: 'error',
        text: 'Unable to send test email right now.',
      });
    } finally {
      setTestingEmail(false);
    }
  };

  const handleSaveFacebookUrl = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !isPrimaryOwner) return;
    setSavingFacebook(true);
    setFacebookFeedback(null);
    try {
      const token = await currentUser.getIdToken();
      const res = await fetch('/api/site-settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ facebookUrl: draftFacebookUrl.trim() }),
      });
      const data = (await res.json()) as { facebookUrl?: string; error?: string };
      if (!res.ok || !data.facebookUrl) {
        setFacebookFeedback({
          type: 'error',
          text: data.error || 'Enter a valid Facebook page URL (facebook.com).',
        });
        return;
      }
      onFacebookUrlChange(data.facebookUrl);
      setDraftFacebookUrl(data.facebookUrl);
      setFacebookFeedback({
        type: 'success',
        text: 'Facebook link updated across the website.',
      });
    } catch {
      setFacebookFeedback({
        type: 'error',
        text: 'Network error updating Facebook link.',
      });
    } finally {
      setSavingFacebook(false);
    }
  };

  const handleUpdateQuote = async (
    quoteId: string,
    nextStatus: QuoteStatus,
    nextNotes: string,
  ) => {
    setSavingId(quoteId);
    const path = `quotes/${quoteId}`;
    const safeNotes = nextNotes.trim().slice(0, QUOTE_LIMITS.adminNotes.max);
    try {
      await updateDoc(doc(db, 'quotes', quoteId), {
        status: nextStatus,
        adminNotes: safeNotes,
        updatedAt: serverTimestamp(),
      });
      setQuotes((prev) =>
        prev.map((q) =>
          q.id === quoteId ? { ...q, status: nextStatus, adminNotes: safeNotes } : q,
        ),
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    } finally {
      setSavingId(null);
    }
  };

  const handleDeleteQuote = async (quoteId: string) => {
    setSavingId(quoteId);
    const path = `quotes/${quoteId}`;
    try {
      await deleteDoc(doc(db, 'quotes', quoteId));
      setQuotes((prev) => prev.filter((q) => q.id !== quoteId));
      setConfirmDeleteId(null);
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    } finally {
      setSavingId(null);
    }
  };

  const filteredQuotes =
    statusFilter === 'all' ? quotes : quotes.filter((q) => q.status === statusFilter);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="owner-portal-title"
      className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4 md:p-6"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl border border-slate-200 max-w-5xl w-full max-h-[90vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4 bg-[#F8FAFC]">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-5 h-5 text-[#15803D]" />
            <div>
              <h2 id="owner-portal-title" className="font-display text-lg font-bold text-[#0F172A]">
                Green Planet Home Insulation LLC — Quote Console
              </h2>
              {isTeamAccess && currentUser?.email && (
                <p className="text-xs text-slate-500">
                  {isPrimaryOwner ? 'Owner' : 'Authorized Team Access'} · {currentUser.email}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3">
            {currentUser && (
              <button
                type="button"
                onClick={() => signOut(auth)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 border border-slate-200 rounded-lg bg-white cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            )}
            <button
              type="button"
              aria-label="Close owner portal"
              onClick={onClose}
              className="w-9 h-9 rounded-lg border border-slate-200 bg-white flex items-center justify-center text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-6 overflow-y-auto flex-1">
          {!currentUser ? (
            <div className="max-w-md mx-auto py-10 text-center">
              <h3 className="font-display text-xl font-bold text-[#0F172A] mb-2">
                Sign in to view customer quote requests
              </h3>
              <p className="text-sm text-slate-600 mb-6 leading-relaxed">
                Sign in with your Google account (<strong>Patricklc2006@gmail.com</strong> or{' '}
                <strong>gphsllc@gmail.com</strong>) to view incoming quotes, update statuses, and
                manage notification emails.
              </p>
              {authError && (
                <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg p-3 mb-4">
                  {authError}
                </p>
              )}
              <button
                type="button"
                onClick={handleSignIn}
                className="px-6 py-3 min-h-[44px] text-sm font-semibold text-white bg-[#15803D] rounded-lg hover:bg-[#166534] transition-colors cursor-pointer"
              >
                Continue with Google
              </button>
            </div>
          ) : !isTeamAccess ? (
            <div className="max-w-md mx-auto py-10 text-center">
              <h3 className="font-display text-xl font-bold text-[#0F172A] mb-2">
                Team authorization required
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed mb-6">
                Signed in as <span className="font-medium">{currentUser.email}</span>. Customer
                contact records are restricted to authorized Green Planet Home Insulation LLC
                accounts.
              </p>
              <button
                type="button"
                onClick={() => signOut(auth)}
                className="px-5 py-2.5 text-sm font-medium text-slate-800 border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
              >
                Switch Account
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Multi-Email Notification Settings */}
              <div className="p-5 rounded-xl border border-slate-200 bg-[#F8FAFC] space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <Mail className="w-4 h-4 text-[#15803D]" />
                      <h3 className="font-display text-sm font-bold text-[#0F172A]">
                        Quote Email Notifications ({recipients.length}{' '}
                        {recipients.length === 1 ? 'recipient' : 'recipients'})
                      </h3>
                    </div>
                    <p className="text-xs text-slate-600 mt-1">
                      {emailProvider === 'unconfigured'
                        ? 'Automatic sending requires SMTP (e.g. Gmail App Password) or Resend credentials in AI Studio Secrets. You can also forward any quote below in one click.'
                        : `Automatic quote emailing is active via ${emailProvider.toUpperCase()}.`}
                    </p>
                  </div>

                  {isPrimaryOwner && (
                    <button
                      type="button"
                      disabled={testingEmail}
                      onClick={handleSendTestEmail}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#0F172A] bg-white border border-slate-300 rounded-lg hover:border-[#0F172A] disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5 text-[#15803D]" />
                      <span>{testingEmail ? 'Sending Test...' : 'Send Test Email'}</span>
                    </button>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {recipients.map((email) => (
                    <div
                      key={email}
                      className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-mono text-slate-800"
                    >
                      <span>{email}</span>
                      {isPrimaryOwner && recipients.length > 1 && (
                        <button
                          type="button"
                          disabled={savingRecipients}
                          aria-label={`Remove ${email}`}
                          onClick={() => handleRemoveRecipient(email)}
                          className="text-slate-400 hover:text-red-600 cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>

                {isPrimaryOwner && (
                  <form onSubmit={handleAddRecipient} className="flex flex-col sm:flex-row gap-2.5">
                    <input
                      type="email"
                      value={newRecipient}
                      onChange={(e) => setNewRecipient(e.target.value)}
                      placeholder="Add another email to receive quote alerts (e.g., team@example.com)"
                      className="flex-1 h-10 px-3.5 text-xs bg-white border border-slate-300 rounded-lg text-[#0F172A] placeholder:text-slate-400 focus:outline-none focus:border-[#15803D]"
                    />
                    <button
                      type="submit"
                      disabled={savingRecipients}
                      className="inline-flex items-center justify-center gap-1.5 h-10 px-4 text-xs font-semibold text-white bg-[#15803D] rounded-lg hover:bg-[#166534] disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>{savingRecipients ? 'Saving...' : 'Add Recipient Email'}</span>
                    </button>
                  </form>
                )}

                {recipientFeedback && (
                  <p
                    className={`text-xs px-3 py-2 rounded-lg border ${
                      recipientFeedback.type === 'success'
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                        : 'bg-amber-50 border-amber-200 text-amber-900'
                    }`}
                  >
                    {recipientFeedback.text}
                  </p>
                )}
              </div>

              {/* Facebook Page Link for Actual Job Photos */}
              <div className="p-5 rounded-xl border border-slate-200 bg-[#F8FAFC] space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h3 className="font-display text-sm font-bold text-[#0F172A]">
                      Facebook Page Link (Actual Jobs Showcase)
                    </h3>
                    <p className="text-xs text-slate-600 mt-0.5">
                      Paste your exact Facebook page or Photos tab URL so visitors can browse your
                      real completed jobs.
                    </p>
                  </div>
                  <a
                    href={facebookUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1877F2] hover:underline whitespace-nowrap shrink-0"
                  >
                    <span>Test Current Link</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>

                {isPrimaryOwner ? (
                  <form onSubmit={handleSaveFacebookUrl} className="flex flex-col sm:flex-row gap-2.5">
                    <input
                      type="url"
                      value={draftFacebookUrl}
                      onChange={(e) => setDraftFacebookUrl(e.target.value)}
                      placeholder="https://www.facebook.com/YourPageName"
                      className="flex-1 h-10 px-3.5 text-xs bg-white border border-slate-300 rounded-lg text-[#0F172A] placeholder:text-slate-400 focus:outline-none focus:border-[#15803D]"
                    />
                    <button
                      type="submit"
                      disabled={savingFacebook}
                      className="h-10 px-4 text-xs font-semibold text-white bg-[#1877F2] rounded-lg hover:bg-[#166FE5] disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {savingFacebook ? 'Saving...' : 'Save Facebook Link'}
                    </button>
                  </form>
                ) : (
                  <p className="text-xs font-mono text-slate-700 break-all bg-white border border-slate-200 rounded-lg px-3 py-2">
                    {facebookUrl}
                  </p>
                )}

                {facebookFeedback && (
                  <p
                    className={`text-xs px-3 py-2 rounded-lg border ${
                      facebookFeedback.type === 'success'
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                        : 'bg-amber-50 border-amber-200 text-amber-900'
                    }`}
                  >
                    {facebookFeedback.text}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-xl">
                  {STATUS_FILTERS.map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setStatusFilter(tab.id)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        statusFilter === tab.id
                          ? 'bg-white text-[#0F172A] shadow-sm'
                          : 'text-slate-600 hover:text-[#0F172A]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={fetchQuotes}
                  disabled={loading}
                  className="px-3.5 py-1.5 text-xs font-medium text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer"
                >
                  {loading ? 'Refreshing...' : 'Refresh List'}
                </button>
              </div>

              {loading ? (
                <div className="py-12 flex items-center justify-center text-slate-500 gap-2 text-sm">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Loading quote requests...</span>
                </div>
              ) : filteredQuotes.length === 0 ? (
                <div className="py-12 text-center border border-dashed border-slate-300 rounded-xl text-sm text-slate-500">
                  No quote requests match this filter.
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredQuotes.map((q) => {
                    const meta = QUOTE_STATUS_META[q.status];
                    const propLabel =
                      PROPERTY_TYPES.find((p) => p.value === q.propertyType)?.label ??
                      q.propertyType;
                    const dukeLabel =
                      DUKE_ENERGY_OPTIONS.find((d) => d.value === q.dukeEnergyCustomer)?.label ??
                      q.dukeEnergyCustomer;
                    const budgetLabel =
                      BUDGET_OPTIONS.find((b) => b.value === q.budgetRange)?.label ?? q.budgetRange;
                    const timelineLabel =
                      TIMELINE_OPTIONS.find((t) => t.value === q.timeline)?.label ?? q.timeline;

                    return (
                      <div
                        key={q.id}
                        className="p-5 rounded-xl border border-slate-200 bg-[#F8FAFC] space-y-4"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div>
                            <div className="flex items-center gap-3">
                              <span className="font-mono text-xs font-semibold text-[#15803D] tabular-nums">
                                {q.referenceCode}
                              </span>
                              <span className="text-sm font-bold text-[#0F172A]">
                                {q.customerName}
                              </span>
                              <span className="text-xs text-slate-500">{q.createdAtText}</span>
                            </div>
                            <p className="text-xs text-slate-600 mt-1">
                              {q.customerEmail} · {q.customerPhone} · ZIP {q.postalCode}
                            </p>
                          </div>

                          <div className="flex items-center gap-2 self-start sm:self-center">
                            <a
                              href={buildForwardMailto(q, recipients)}
                              className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:border-slate-400 whitespace-nowrap"
                            >
                              <Mail className="w-3.5 h-3.5 text-[#15803D]" />
                              <span>Email Quote</span>
                            </a>
                            <span
                              className={`text-xs font-medium px-2.5 py-1 rounded-md border ${meta.badgeClass}`}
                            >
                              {meta.label}
                            </span>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-5 gap-3 text-xs bg-white p-3.5 rounded-lg border border-slate-200">
                          <div>
                            <span className="text-slate-400 block mb-0.5">Property</span>
                            <span className="font-medium text-slate-800">{propLabel}</span>
                          </div>
                          <div>
                            <span className="text-slate-400 block mb-0.5">Duke Energy</span>
                            <span className="font-medium text-slate-800">{dukeLabel}</span>
                          </div>
                          <div>
                            <span className="text-slate-400 block mb-0.5">Timeline</span>
                            <span className="font-medium text-slate-800">{timelineLabel}</span>
                          </div>
                          <div>
                            <span className="text-slate-400 block mb-0.5">Pricing Basis</span>
                            <span className="font-medium text-slate-800 font-mono tabular-nums">
                              {budgetLabel}
                            </span>
                          </div>
                          <div>
                            <span className="text-slate-400 block mb-0.5">Approx Area</span>
                            <span className="font-medium text-slate-800 font-mono tabular-nums">
                              {q.estimatedSqFt.toLocaleString()} sq ft
                              {q.estimatedAtticInches !== null && (
                                <> · {q.estimatedAtticInches}&quot; attic</>
                              )}
                            </span>
                          </div>
                        </div>

                        <div className="text-xs text-slate-700 space-y-1.5">
                          <p>
                            <span className="font-semibold text-slate-900">Services: </span>
                            {q.services
                              .map((id) => SERVICES.find((s) => s.id === id)?.shortTitle ?? id)
                              .join(' · ')}
                          </p>
                          <p className="leading-relaxed">
                            <span className="font-semibold text-slate-900">Client Notes: </span>
                            {q.projectNotes}
                          </p>
                        </div>

                        <div className="pt-3 border-t border-slate-200 flex flex-col md:flex-row md:items-center gap-3">
                          <select
                            aria-label={`Status for ${q.referenceCode}`}
                            value={q.status}
                            disabled={savingId === q.id}
                            onChange={(e) =>
                              handleUpdateQuote(
                                q.id,
                                e.target.value as QuoteStatus,
                                draftNotes[q.id] ?? q.adminNotes,
                              )
                            }
                            className="h-9 px-3 text-xs bg-white border border-slate-300 rounded-lg text-slate-900"
                          >
                            {Object.entries(QUOTE_STATUS_META).map(([value, info]) => (
                              <option key={value} value={value}>
                                {info.label}
                              </option>
                            ))}
                          </select>

                          <input
                            type="text"
                            maxLength={QUOTE_LIMITS.adminNotes.max}
                            value={draftNotes[q.id] ?? ''}
                            onChange={(e) =>
                              setDraftNotes((prev) => ({ ...prev, [q.id]: e.target.value }))
                            }
                            placeholder="Internal estimator notes..."
                            className="flex-1 h-9 px-3 text-xs bg-white border border-slate-300 rounded-lg text-slate-900"
                          />

                          <button
                            type="button"
                            disabled={savingId === q.id}
                            onClick={() =>
                              handleUpdateQuote(q.id, q.status, draftNotes[q.id] ?? '')
                            }
                            className="h-9 px-3.5 text-xs font-semibold text-white bg-[#15803D] rounded-lg hover:bg-[#166534] disabled:opacity-50 whitespace-nowrap cursor-pointer"
                          >
                            Save Note
                          </button>

                          {isPrimaryOwner &&
                            (confirmDeleteId === q.id ? (
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  disabled={savingId === q.id}
                                  onClick={() => handleDeleteQuote(q.id)}
                                  className="h-9 px-3 text-xs font-semibold text-white bg-red-600 rounded-lg hover:bg-red-700 cursor-pointer"
                                >
                                  Confirm
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="h-9 px-2.5 text-xs text-slate-600 hover:text-slate-900 cursor-pointer"
                                >
                                  Cancel
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                aria-label={`Delete quote ${q.referenceCode}`}
                                onClick={() => setConfirmDeleteId(q.id)}
                                className="h-9 w-9 inline-flex items-center justify-center text-slate-500 hover:text-red-600 border border-slate-200 bg-white rounded-lg cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
