import React, { useCallback, useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, Database, LogOut, Plus, Shield, Trash2 } from 'lucide-react';
import { ImageUploader } from '../components/ImageUploader.tsx';
import { useParish } from '../context/ParishContext.tsx';
import type {
  ParishAnnouncement,
  ParishContent,
  ParishEnquiry,
  ParishEvent,
  ParishMinistry,
  PrayerRequest,
} from '../types/parish.ts';

type AdminTab =
  | 'identity'
  | 'schedules'
  | 'events'
  | 'announcements'
  | 'ministries'
  | 'reflection'
  | 'inbox';

interface DashboardPayload {
  content: ParishContent;
  events: ParishEvent[];
  announcements: ParishAnnouncement[];
  ministries: ParishMinistry[];
  prayerRequests: PrayerRequest[];
  enquiries: ParishEnquiry[];
  supabaseConnected: boolean;
  supabaseAdminConfigured?: boolean;
  supabaseSchemaReady?: boolean;
  supabaseStatusError?: string;
}

interface SupabaseMutationMeta {
  error?: string;
  supabaseSynced?: boolean;
  supabaseError?: string;
}

export function AdminPage() {
  const { adminToken, setAdminToken, refresh } = useParish();
  const [authMode, setAuthMode] = useState<'loading' | 'unclaimed' | 'claimed' | 'env'>('loading');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);

  const [tab, setTab] = useState<AdminTab>('identity');
  const [dashboard, setDashboard] = useState<DashboardPayload | null>(null);
  const [contentDraft, setContentDraft] = useState<ParishContent | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [syncingSupabase, setSyncingSupabase] = useState(false);

  // New item drafts
  const [newEvent, setNewEvent] = useState({
    title: '',
    date: '',
    time: '',
    venue: '',
    category: 'Parish Event',
    description: '',
    imageUrl: '',
  });
  const [newAnnouncement, setNewAnnouncement] = useState({
    title: '',
    category: 'Parish Notice',
    publishedDate: 'Current Notice',
    summary: '',
    body: '',
    isUrgent: false,
  });
  const [newMinistry, setNewMinistry] = useState<{
    name: string;
    category: ParishMinistry['category'];
    meetingSchedule: string;
    coordinator: string;
    description: string;
    contactInfo: string;
  }>({
    name: '',
    category: 'Parish Organisation',
    meetingSchedule: '',
    coordinator: '',
    description: '',
    contactInfo: '',
  });

  useEffect(() => {
    fetch('/api/admin/status')
      .then((r) => r.json())
      .then((d: { mode: 'unclaimed' | 'claimed' | 'env' }) => setAuthMode(d.mode))
      .catch(() => setAuthMode('claimed'));
  }, []);

  const loadDashboard = useCallback(async (token: string) => {
    try {
      const res = await fetch('/api/admin/dashboard', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401) {
        setAdminToken(null);
        return;
      }
      if (!res.ok) throw new Error('Unable to load dashboard.');
      const json = (await res.json()) as DashboardPayload;
      setDashboard(json);
      setContentDraft(structuredClone(json.content));
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Unable to load dashboard.');
    }
  }, [setAdminToken]);

  useEffect(() => {
    if (adminToken) {
      loadDashboard(adminToken);
    }
  }, [adminToken, loadDashboard]);

  async function handleClaim(e: React.FormEvent) {
    e.preventDefault();
    setAuthError(null);
    if (password.length < 8) {
      setAuthError('Passcode must be at least 8 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setAuthError('Passcodes do not match.');
      return;
    }
    setAuthBusy(true);
    try {
      const res = await fetch('/api/admin/claim', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const json = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !json.token) throw new Error(json.error || 'Setup failed.');
      setPassword('');
      setConfirmPassword('');
      setAuthMode('claimed');
      setAdminToken(json.token);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Unable to set admin passcode.');
    } finally {
      setAuthBusy(false);
    }
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setAuthError(null);
    setAuthBusy(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const json = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !json.token) throw new Error(json.error || 'Sign-in failed.');
      setPassword('');
      setAdminToken(json.token);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setAuthBusy(false);
    }
  }

  function showNotice(msg: string) {
    setErrorMessage(null);
    setStatusMessage(msg);
    setTimeout(() => setStatusMessage(null), 4000);
  }

  async function parseMutationResult<T extends SupabaseMutationMeta>(
    res: Response,
    fallbackError: string
  ): Promise<T> {
    const json = (await res.json()) as T;
    if (!res.ok) {
      throw new Error(json.error || fallbackError);
    }
    return json;
  }

  async function handleSyncAllToSupabase() {
    if (!adminToken) return;
    setSyncingSupabase(true);
    setErrorMessage(null);
    try {
      const res = await fetch('/api/admin/sync-supabase', {
        method: 'POST',
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      const json = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        throw new Error(json.error || 'Unable to sync parish data to Supabase.');
      }
      await loadDashboard(adminToken);
      await refresh();
      showNotice(json.message || 'All parish data synced to Supabase.');
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Unable to sync parish data to Supabase.');
    } finally {
      setSyncingSupabase(false);
    }
  }

  async function saveContentPayload(payload: ParishContent, notice = 'Parish content saved and published.') {
    if (!adminToken) return;
    setSaving(true);
    setErrorMessage(null);
    try {
      const res = await fetch('/api/admin/content', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify(payload),
      });
      const json = await parseMutationResult<SupabaseMutationMeta & { content?: ParishContent }>(
        res,
        'Failed to save changes.'
      );
      await loadDashboard(adminToken);
      await refresh();
      if (json.supabaseError) {
        setErrorMessage(`Saved locally, but Supabase sync failed: ${json.supabaseError}`);
      } else {
        showNotice(json.supabaseSynced ? `${notice} Synced to Supabase.` : notice);
      }
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Save failed.');
    } finally {
      setSaving(false);
    }
  }

  async function saveContent() {
    if (!contentDraft) return;
    await saveContentPayload(contentDraft);
  }

  async function handleCreateEvent(e: React.FormEvent) {
    e.preventDefault();
    if (!adminToken) return;
    setErrorMessage(null);
    try {
      const res = await fetch('/api/admin/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
        body: JSON.stringify(newEvent),
      });
      const json = await parseMutationResult<SupabaseMutationMeta>(res, 'Failed to create event.');
      setNewEvent({
        title: '',
        date: '',
        time: '',
        venue: '',
        category: 'Parish Event',
        description: '',
        imageUrl: '',
      });
      await loadDashboard(adminToken);
      await refresh();
      if (json.supabaseError) {
        setErrorMessage(`Event created locally, but Supabase sync failed: ${json.supabaseError}`);
      } else {
        showNotice('Event created.');
      }
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to create event.');
    }
  }

  async function toggleEventPublish(evt: ParishEvent) {
    if (!adminToken) return;
    try {
      const res = await fetch(`/api/admin/events/${evt.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
        body: JSON.stringify({ published: !evt.published }),
      });
      const json = await parseMutationResult<SupabaseMutationMeta>(res, 'Failed to update event.');
      await loadDashboard(adminToken);
      await refresh();
      if (json.supabaseError) {
        setErrorMessage(`Updated locally, but Supabase sync failed: ${json.supabaseError}`);
      }
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to update event.');
    }
  }

  async function updateEventImage(id: string, imageUrl: string) {
    if (!adminToken) return;
    try {
      const res = await fetch(`/api/admin/events/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
        body: JSON.stringify({ imageUrl }),
      });
      const json = await parseMutationResult<SupabaseMutationMeta>(res, 'Failed to update event picture.');
      await loadDashboard(adminToken);
      await refresh();
      if (json.supabaseError) {
        setErrorMessage(`Updated locally, but Supabase sync failed: ${json.supabaseError}`);
      } else {
        showNotice('Event picture updated.');
      }
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to update event picture.');
    }
  }

  async function deleteEvent(id: string) {
    if (!adminToken) return;
    try {
      const res = await fetch(`/api/admin/events/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      const json = await parseMutationResult<SupabaseMutationMeta>(res, 'Failed to delete event.');
      await loadDashboard(adminToken);
      await refresh();
      if (json.supabaseError) {
        setErrorMessage(`Deleted locally, but Supabase sync failed: ${json.supabaseError}`);
      } else {
        showNotice('Event deleted.');
      }
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to delete event.');
    }
  }

  async function handleCreateAnnouncement(e: React.FormEvent) {
    e.preventDefault();
    if (!adminToken) return;
    setErrorMessage(null);
    try {
      const res = await fetch('/api/admin/announcements', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
        body: JSON.stringify(newAnnouncement),
      });
      const json = await parseMutationResult<SupabaseMutationMeta>(res, 'Failed to publish announcement.');
      setNewAnnouncement({
        title: '',
        category: 'Parish Notice',
        publishedDate: 'Current Notice',
        summary: '',
        body: '',
        isUrgent: false,
      });
      await loadDashboard(adminToken);
      await refresh();
      if (json.supabaseError) {
        setErrorMessage(`Published locally, but Supabase sync failed: ${json.supabaseError}`);
      } else {
        showNotice('Announcement published.');
      }
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to publish announcement.');
    }
  }

  async function toggleAnnouncementPublish(ann: ParishAnnouncement) {
    if (!adminToken) return;
    try {
      const res = await fetch(`/api/admin/announcements/${ann.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
        body: JSON.stringify({ published: !ann.published }),
      });
      const json = await parseMutationResult<SupabaseMutationMeta>(res, 'Failed to update announcement.');
      await loadDashboard(adminToken);
      await refresh();
      if (json.supabaseError) {
        setErrorMessage(`Updated locally, but Supabase sync failed: ${json.supabaseError}`);
      }
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to update announcement.');
    }
  }

  async function deleteAnnouncement(id: string) {
    if (!adminToken) return;
    try {
      const res = await fetch(`/api/admin/announcements/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      const json = await parseMutationResult<SupabaseMutationMeta>(res, 'Failed to delete announcement.');
      await loadDashboard(adminToken);
      await refresh();
      if (json.supabaseError) {
        setErrorMessage(`Deleted locally, but Supabase sync failed: ${json.supabaseError}`);
      } else {
        showNotice('Announcement deleted.');
      }
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to delete announcement.');
    }
  }

  async function handleCreateMinistry(e: React.FormEvent) {
    e.preventDefault();
    if (!adminToken) return;
    setErrorMessage(null);
    try {
      const res = await fetch('/api/admin/ministries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
        body: JSON.stringify(newMinistry),
      });
      const json = await parseMutationResult<SupabaseMutationMeta>(res, 'Failed to add ministry.');
      setNewMinistry({
        name: '',
        category: 'Parish Organisation',
        meetingSchedule: '',
        coordinator: '',
        description: '',
        contactInfo: '',
      });
      await loadDashboard(adminToken);
      await refresh();
      if (json.supabaseError) {
        setErrorMessage(`Added locally, but Supabase sync failed: ${json.supabaseError}`);
      } else {
        showNotice('Ministry added.');
      }
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to add ministry.');
    }
  }

  async function deleteMinistry(id: string) {
    if (!adminToken) return;
    try {
      const res = await fetch(`/api/admin/ministries/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      const json = await parseMutationResult<SupabaseMutationMeta>(res, 'Failed to remove ministry.');
      await loadDashboard(adminToken);
      await refresh();
      if (json.supabaseError) {
        setErrorMessage(`Removed locally, but Supabase sync failed: ${json.supabaseError}`);
      } else {
        showNotice('Ministry removed.');
      }
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to remove ministry.');
    }
  }

  async function updatePrayerStatus(id: string, status: PrayerRequest['status']) {
    if (!adminToken) return;
    try {
      const res = await fetch(`/api/admin/prayer-requests/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
        body: JSON.stringify({ status }),
      });
      const json = await parseMutationResult<SupabaseMutationMeta>(res, 'Failed to update prayer status.');
      await loadDashboard(adminToken);
      if (json.supabaseError) {
        setErrorMessage(`Updated locally, but Supabase sync failed: ${json.supabaseError}`);
      }
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to update prayer status.');
    }
  }

  async function deletePrayer(id: string) {
    if (!adminToken) return;
    try {
      const res = await fetch(`/api/admin/prayer-requests/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      const json = await parseMutationResult<SupabaseMutationMeta>(res, 'Failed to remove prayer request.');
      await loadDashboard(adminToken);
      if (json.supabaseError) {
        setErrorMessage(`Removed locally, but Supabase sync failed: ${json.supabaseError}`);
      }
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to remove prayer request.');
    }
  }

  async function updateEnquiryStatus(id: string, status: ParishEnquiry['status']) {
    if (!adminToken) return;
    try {
      const res = await fetch(`/api/admin/enquiries/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
        body: JSON.stringify({ status }),
      });
      const json = await parseMutationResult<SupabaseMutationMeta>(res, 'Failed to update enquiry status.');
      await loadDashboard(adminToken);
      if (json.supabaseError) {
        setErrorMessage(`Updated locally, but Supabase sync failed: ${json.supabaseError}`);
      }
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to update enquiry status.');
    }
  }

  async function deleteEnquiry(id: string) {
    if (!adminToken) return;
    try {
      const res = await fetch(`/api/admin/enquiries/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      const json = await parseMutationResult<SupabaseMutationMeta>(res, 'Failed to remove enquiry.');
      await loadDashboard(adminToken);
      if (json.supabaseError) {
        setErrorMessage(`Removed locally, but Supabase sync failed: ${json.supabaseError}`);
      }
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to remove enquiry.');
    }
  }

  // Unauthenticated view (Claim or Sign In)
  if (!adminToken) {
    return (
      <div className="bg-[#FAF8F3] py-16 lg:py-24 px-4">
        <div className="max-w-md mx-auto bg-white border border-[#E6E0D4] rounded-lg p-7 sm:p-9 space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded bg-[#174C35] text-white flex items-center justify-center shrink-0">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-serif text-2xl font-semibold text-[#174C35]">
                Parish Admin Portal
              </h1>
              <p className="text-xs text-[#795238]">
                St. Joseph Guardian of the Redeemer Catholic Church
              </p>
            </div>
          </div>

          {authMode === 'loading' ? (
            <p className="text-sm text-[#242424]/75">Checking administrator setup...</p>
          ) : authMode === 'unclaimed' ? (
            <form onSubmit={handleClaim} className="space-y-4">
              <p className="text-sm text-[#242424]/85 leading-relaxed">
                Set your parish administrator passcode to unlock content management for Mass schedules, events, announcements, and prayer requests.
              </p>
              <div>
                <label htmlFor="claim-pass" className="block text-xs font-bold text-[#795238] mb-1.5">
                  Create Admin Passcode (min. 8 characters)
                </label>
                <input
                  id="claim-pass"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F3] border border-[#E6E0D4] rounded focus:outline-none focus:border-[#174C35]"
                />
              </div>
              <div>
                <label htmlFor="claim-confirm" className="block text-xs font-bold text-[#795238] mb-1.5">
                  Confirm Passcode
                </label>
                <input
                  id="claim-confirm"
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F3] border border-[#E6E0D4] rounded focus:outline-none focus:border-[#174C35]"
                />
              </div>
              {authError && (
                <p role="alert" className="text-xs text-red-700 bg-red-50 border border-red-200 rounded p-2.5">
                  {authError}
                </p>
              )}
              <button
                type="submit"
                disabled={authBusy}
                className="w-full py-2.5 text-sm font-bold text-white bg-[#174C35] hover:bg-[#23643F] rounded transition-colors cursor-pointer"
              >
                {authBusy ? 'Saving Passcode...' : 'Set Passcode & Enter Dashboard'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleLogin} className="space-y-4">
              <p className="text-sm text-[#242424]/85">
                Sign in with the parish administrator passcode to manage website content.
              </p>
              <div>
                <label htmlFor="login-pass" className="block text-xs font-bold text-[#795238] mb-1.5">
                  Administrator Passcode
                </label>
                <input
                  id="login-pass"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F3] border border-[#E6E0D4] rounded focus:outline-none focus:border-[#174C35]"
                />
              </div>
              {authError && (
                <p role="alert" className="text-xs text-red-700 bg-red-50 border border-red-200 rounded p-2.5">
                  {authError}
                </p>
              )}
              <button
                type="submit"
                disabled={authBusy}
                className="w-full py-2.5 text-sm font-bold text-white bg-[#174C35] hover:bg-[#23643F] rounded transition-colors cursor-pointer"
              >
                {authBusy ? 'Signing In...' : 'Sign In'}
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  if (!dashboard || !contentDraft) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <p className="font-serif text-2xl text-[#174C35]">Loading Parish Dashboard...</p>
      </div>
    );
  }

  const tabs: Array<{ id: AdminTab; label: string }> = [
    { id: 'identity', label: 'Identity, Priest & About' },
    { id: 'schedules', label: 'Mass & Sacraments' },
    { id: 'events', label: `Events (${dashboard.events.length})` },
    { id: 'announcements', label: `News (${dashboard.announcements.length})` },
    { id: 'ministries', label: `Ministries (${dashboard.ministries.length})` },
    { id: 'reflection', label: 'Reflection, Support & Contact' },
    {
      id: 'inbox',
      label: `Prayers & Enquiries (${dashboard.prayerRequests.length + dashboard.enquiries.length})`,
    },
  ];

  return (
    <div className="bg-[#FAF8F3] min-h-screen py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Admin Top Header */}
        <div className="bg-white border border-[#E6E0D4] rounded-lg p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-serif text-3xl font-semibold text-[#174C35]">
              Parish Content Management
            </h1>
            <p className="text-xs text-[#795238] mt-1">
              Update Mass times, priest profile, events, announcements, donations, and view submitted intentions.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
            {dashboard.supabaseConnected && (
              <button
                type="button"
                disabled={syncingSupabase}
                onClick={handleSyncAllToSupabase}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-white bg-[#174C35] hover:bg-[#23643F] disabled:opacity-60 rounded cursor-pointer"
              >
                <Database className="w-3.5 h-3.5" />
                <span>{syncingSupabase ? 'Syncing to Supabase...' : 'Sync All Data to Supabase'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setAdminToken(null)}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-[#795238] border border-[#E6E0D4] hover:border-[#174C35] hover:text-[#174C35] rounded cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {/* Supabase Setup / Write Diagnostic Notice (visible to authenticated admins only) */}
        {dashboard.supabaseConnected && dashboard.supabaseStatusError && (
          <div className="p-4 bg-amber-50 border border-amber-300 rounded-lg flex items-start gap-3 text-sm text-amber-950">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
            <div className="space-y-1">
              <p className="font-bold">Supabase Write Setup Needed</p>
              <p className="text-xs leading-relaxed">{dashboard.supabaseStatusError}</p>
            </div>
          </div>
        )}

        {/* Feedback Banner */}
        {statusMessage && (
          <div className="p-3.5 bg-white border border-[#174C35] rounded flex items-center gap-2.5 text-sm text-[#174C35] font-bold">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{statusMessage}</span>
          </div>
        )}
        {errorMessage && (
          <div className="p-3.5 bg-red-50 border border-red-300 rounded text-sm text-red-800">
            {errorMessage}
          </div>
        )}

        {/* Section Tabs */}
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Admin sections">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => setTab(t.id)}
              className={`px-4 py-2 text-xs font-bold rounded transition-colors cursor-pointer ${
                tab === t.id
                  ? 'bg-[#174C35] text-white'
                  : 'bg-white text-[#242424] border border-[#E6E0D4] hover:border-[#174C35]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Tab Panels */}
        {tab === 'identity' && (
          <div className="bg-white border border-[#E6E0D4] rounded-lg p-6 sm:p-8 space-y-6">
            <h2 className="font-serif text-2xl font-semibold text-[#174C35]">
              Parish Identity, Hero Media &amp; Priest Profile
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-bold text-[#795238] mb-1">Parish Name</label>
                <input
                  type="text"
                  value={contentDraft.parishName}
                  onChange={(e) => setContentDraft({ ...contentDraft, parishName: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-[#FAF8F3] border border-[#E6E0D4] rounded"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#795238] mb-1">Hero Headline</label>
                <input
                  type="text"
                  value={contentDraft.heroHeadline}
                  onChange={(e) => setContentDraft({ ...contentDraft, heroHeadline: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-[#FAF8F3] border border-[#E6E0D4] rounded"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <ImageUploader
                label="Parish Logo"
                helperText="Displayed in the top navigation bar and parish footer (PNG, JPG, WebP, or GIF)."
                value={contentDraft.logoUrl}
                adminToken={adminToken}
                allowRemove
                previewAspect="square"
                onChange={async (url) => {
                  const next = { ...contentDraft, logoUrl: url };
                  setContentDraft(next);
                  await saveContentPayload(next, url ? 'Parish logo uploaded and updated.' : 'Parish logo removed.');
                }}
              />
              <ImageUploader
                label="Homepage Hero Picture"
                helperText="Main wide banner picture at the top of the Home page."
                value={contentDraft.heroImageUrl}
                adminToken={adminToken}
                previewAspect="landscape"
                onChange={async (url) => {
                  const next = { ...contentDraft, heroImageUrl: url };
                  setContentDraft(next);
                  await saveContentPayload(next, 'Homepage hero picture updated.');
                }}
              />
              <ImageUploader
                label="Parish Community Welcome Picture"
                helperText="Shown in the Welcome section on Home and the Community gallery on About Us."
                value={contentDraft.welcomeImageUrl}
                adminToken={adminToken}
                previewAspect="landscape"
                onChange={async (url) => {
                  const next = { ...contentDraft, welcomeImageUrl: url };
                  setContentDraft(next);
                  await saveContentPayload(next, 'Welcome community picture updated.');
                }}
              />
              <ImageUploader
                label="Patron Saint (St. Joseph) Picture"
                helperText="Shown in the Our Patron section on the About Us page."
                value={contentDraft.patronImageUrl}
                adminToken={adminToken}
                previewAspect="portrait"
                onChange={async (url) => {
                  const next = { ...contentDraft, patronImageUrl: url };
                  setContentDraft(next);
                  await saveContentPayload(next, 'Patron saint picture updated.');
                }}
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#795238] mb-1">Hero Supporting Text</label>
              <textarea
                rows={2}
                value={contentDraft.heroSubtext}
                onChange={(e) => setContentDraft({ ...contentDraft, heroSubtext: e.target.value })}
                className="w-full px-3 py-2 text-sm bg-[#FAF8F3] border border-[#E6E0D4] rounded"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#795238] mb-1">Homepage Welcome Text</label>
              <textarea
                rows={4}
                value={contentDraft.welcomeText}
                onChange={(e) => setContentDraft({ ...contentDraft, welcomeText: e.target.value })}
                className="w-full px-3 py-2 text-sm bg-[#FAF8F3] border border-[#E6E0D4] rounded"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-4 border-t border-[#E6E0D4]">
              <div>
                <label className="block text-xs font-bold text-[#795238] mb-1">About Us Introduction</label>
                <textarea
                  rows={4}
                  value={contentDraft.aboutIntro}
                  onChange={(e) => setContentDraft({ ...contentDraft, aboutIntro: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-[#FAF8F3] border border-[#E6E0D4] rounded"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#795238] mb-1">Parish History</label>
                <textarea
                  rows={4}
                  value={contentDraft.parishHistory}
                  onChange={(e) => setContentDraft({ ...contentDraft, parishHistory: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-[#FAF8F3] border border-[#E6E0D4] rounded"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#795238] mb-1">Our Mission</label>
                <textarea
                  rows={3}
                  value={contentDraft.mission}
                  onChange={(e) => setContentDraft({ ...contentDraft, mission: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-[#FAF8F3] border border-[#E6E0D4] rounded"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#795238] mb-1">Our Vision</label>
                <textarea
                  rows={3}
                  value={contentDraft.vision}
                  onChange={(e) => setContentDraft({ ...contentDraft, vision: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-[#FAF8F3] border border-[#E6E0D4] rounded"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-[#E6E0D4] space-y-4">
              <h3 className="font-serif text-xl font-semibold text-[#174C35]">Our Parish Priest</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#795238] mb-1">Priest Name</label>
                  <input
                    type="text"
                    value={contentDraft.priest.name}
                    onChange={(e) =>
                      setContentDraft({
                        ...contentDraft,
                        priest: { ...contentDraft.priest, name: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 text-sm bg-[#FAF8F3] border border-[#E6E0D4] rounded"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#795238] mb-1">Title</label>
                  <input
                    type="text"
                    value={contentDraft.priest.title}
                    onChange={(e) =>
                      setContentDraft({
                        ...contentDraft,
                        priest: { ...contentDraft.priest, title: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 text-sm bg-[#FAF8F3] border border-[#E6E0D4] rounded"
                  />
                </div>
              </div>
              <ImageUploader
                label="Parish Priest Photograph"
                helperText="Upload a portrait photo from your device for the About Us page."
                value={contentDraft.priest.photoUrl}
                adminToken={adminToken}
                previewAspect="portrait"
                onChange={async (url) => {
                  const next = {
                    ...contentDraft,
                    priest: { ...contentDraft.priest, photoUrl: url },
                  };
                  setContentDraft(next);
                  await saveContentPayload(next, 'Parish Priest photograph updated.');
                }}
              />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#795238] mb-1">Biography</label>
                  <textarea
                    rows={3}
                    value={contentDraft.priest.biography}
                    onChange={(e) =>
                      setContentDraft({
                        ...contentDraft,
                        priest: { ...contentDraft.priest, biography: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 text-sm bg-[#FAF8F3] border border-[#E6E0D4] rounded"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#795238] mb-1">Message to Parishioners</label>
                  <textarea
                    rows={3}
                    value={contentDraft.priest.messageToParishioners}
                    onChange={(e) =>
                      setContentDraft({
                        ...contentDraft,
                        priest: { ...contentDraft.priest, messageToParishioners: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 text-sm bg-[#FAF8F3] border border-[#E6E0D4] rounded"
                  />
                </div>
              </div>
            </div>

            <button
              type="button"
              disabled={saving}
              onClick={saveContent}
              className="px-6 py-2.5 text-sm font-bold text-white bg-[#D87535] hover:bg-[#c36428] rounded cursor-pointer"
            >
              {saving ? 'Saving...' : 'Save Parish Identity & Profile'}
            </button>
          </div>
        )}

        {tab === 'schedules' && (
          <div className="bg-white border border-[#E6E0D4] rounded-lg p-6 sm:p-8 space-y-8">
            {/* Mass Schedules */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-2xl font-semibold text-[#174C35]">Mass Schedule</h2>
                <button
                  type="button"
                  onClick={() =>
                    setContentDraft({
                      ...contentDraft,
                      massSchedules: [
                        ...contentDraft.massSchedules,
                        { id: `mass-${Date.now()}`, label: 'Special Mass', dayOrFrequency: 'Sundays', time: '6:00 PM', notes: '' },
                      ],
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-[#174C35] border border-[#174C35]/30 rounded hover:bg-[#FAF8F3] cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Mass Time</span>
                </button>
              </div>
              {contentDraft.massSchedules.map((m, idx) => (
                <div key={m.id} className="grid grid-cols-1 sm:grid-cols-12 gap-3 p-3 bg-[#FAF8F3] border border-[#E6E0D4] rounded">
                  <input
                    className="sm:col-span-3 px-2.5 py-1.5 text-sm bg-white border border-[#E6E0D4] rounded"
                    value={m.label}
                    onChange={(e) => {
                      const next = [...contentDraft.massSchedules];
                      next[idx] = { ...m, label: e.target.value };
                      setContentDraft({ ...contentDraft, massSchedules: next });
                    }}
                    placeholder="Label"
                  />
                  <input
                    className="sm:col-span-3 px-2.5 py-1.5 text-sm bg-white border border-[#E6E0D4] rounded"
                    value={m.dayOrFrequency}
                    onChange={(e) => {
                      const next = [...contentDraft.massSchedules];
                      next[idx] = { ...m, dayOrFrequency: e.target.value };
                      setContentDraft({ ...contentDraft, massSchedules: next });
                    }}
                    placeholder="Day"
                  />
                  <input
                    className="sm:col-span-2 px-2.5 py-1.5 text-sm bg-white border border-[#E6E0D4] rounded"
                    value={m.time}
                    onChange={(e) => {
                      const next = [...contentDraft.massSchedules];
                      next[idx] = { ...m, time: e.target.value };
                      setContentDraft({ ...contentDraft, massSchedules: next });
                    }}
                    placeholder="Time"
                  />
                  <input
                    className="sm:col-span-3 px-2.5 py-1.5 text-sm bg-white border border-[#E6E0D4] rounded"
                    value={m.notes || ''}
                    onChange={(e) => {
                      const next = [...contentDraft.massSchedules];
                      next[idx] = { ...m, notes: e.target.value };
                      setContentDraft({ ...contentDraft, massSchedules: next });
                    }}
                    placeholder="Notes"
                  />
                  <button
                    type="button"
                    aria-label="Remove Mass schedule"
                    onClick={() =>
                      setContentDraft({
                        ...contentDraft,
                        massSchedules: contentDraft.massSchedules.filter((_, i) => i !== idx),
                      })
                    }
                    className="sm:col-span-1 flex items-center justify-center text-red-700 hover:bg-red-50 rounded p-1.5 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>

            {/* Confession & Adoration */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-[#E6E0D4]">
              <div className="space-y-3">
                <h3 className="font-serif text-xl font-semibold text-[#174C35]">Adoration Schedule</h3>
                {contentDraft.adorationSchedules.map((a, idx) => (
                  <div key={a.id} className="grid grid-cols-2 gap-2 p-3 bg-[#FAF8F3] border border-[#E6E0D4] rounded">
                    <input
                      className="px-2.5 py-1.5 text-sm bg-white border border-[#E6E0D4] rounded"
                      value={a.dayOrFrequency}
                      onChange={(e) => {
                        const next = [...contentDraft.adorationSchedules];
                        next[idx] = { ...a, dayOrFrequency: e.target.value };
                        setContentDraft({ ...contentDraft, adorationSchedules: next });
                      }}
                    />
                    <input
                      className="px-2.5 py-1.5 text-sm bg-white border border-[#E6E0D4] rounded"
                      value={a.time}
                      onChange={(e) => {
                        const next = [...contentDraft.adorationSchedules];
                        next[idx] = { ...a, time: e.target.value };
                        setContentDraft({ ...contentDraft, adorationSchedules: next });
                      }}
                    />
                  </div>
                ))}
                <textarea
                  rows={3}
                  value={contentDraft.adorationDescription}
                  onChange={(e) => setContentDraft({ ...contentDraft, adorationDescription: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-[#FAF8F3] border border-[#E6E0D4] rounded"
                />
              </div>

              <div className="space-y-3">
                <h3 className="font-serif text-xl font-semibold text-[#174C35]">Confession Schedule</h3>
                {contentDraft.confessionSchedules.map((c, idx) => (
                  <div key={c.id} className="grid grid-cols-2 gap-2 p-3 bg-[#FAF8F3] border border-[#E6E0D4] rounded">
                    <input
                      className="px-2.5 py-1.5 text-sm bg-white border border-[#E6E0D4] rounded"
                      value={c.dayOrFrequency}
                      onChange={(e) => {
                        const next = [...contentDraft.confessionSchedules];
                        next[idx] = { ...c, dayOrFrequency: e.target.value };
                        setContentDraft({ ...contentDraft, confessionSchedules: next });
                      }}
                    />
                    <input
                      className="px-2.5 py-1.5 text-sm bg-white border border-[#E6E0D4] rounded"
                      value={c.time}
                      onChange={(e) => {
                        const next = [...contentDraft.confessionSchedules];
                        next[idx] = { ...c, time: e.target.value };
                        setContentDraft({ ...contentDraft, confessionSchedules: next });
                      }}
                    />
                  </div>
                ))}
                <textarea
                  rows={3}
                  value={contentDraft.confessionGuide}
                  onChange={(e) => setContentDraft({ ...contentDraft, confessionGuide: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-[#FAF8F3] border border-[#E6E0D4] rounded"
                />
              </div>
            </div>

            <button
              type="button"
              disabled={saving}
              onClick={saveContent}
              className="px-6 py-2.5 text-sm font-bold text-white bg-[#D87535] hover:bg-[#c36428] rounded cursor-pointer"
            >
              {saving ? 'Saving...' : 'Save Schedules & Sacrament Guides'}
            </button>
          </div>
        )}

        {tab === 'events' && (
          <div className="space-y-6">
            <form onSubmit={handleCreateEvent} className="bg-white border border-[#E6E0D4] rounded-lg p-6 space-y-4">
              <h2 className="font-serif text-2xl font-semibold text-[#174C35]">Add New Event</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <input
                  required
                  placeholder="Event Title *"
                  value={newEvent.title}
                  onChange={(e) => setNewEvent({ ...newEvent, title: e.target.value })}
                  className="px-3 py-2 text-sm bg-[#FAF8F3] border border-[#E6E0D4] rounded"
                />
                <input
                  required
                  placeholder="Date (e.g. Sunday, 24 May) *"
                  value={newEvent.date}
                  onChange={(e) => setNewEvent({ ...newEvent, date: e.target.value })}
                  className="px-3 py-2 text-sm bg-[#FAF8F3] border border-[#E6E0D4] rounded"
                />
                <input
                  placeholder="Time (e.g. 9:00 AM)"
                  value={newEvent.time}
                  onChange={(e) => setNewEvent({ ...newEvent, time: e.target.value })}
                  className="px-3 py-2 text-sm bg-[#FAF8F3] border border-[#E6E0D4] rounded"
                />
                <input
                  placeholder="Venue"
                  value={newEvent.venue}
                  onChange={(e) => setNewEvent({ ...newEvent, venue: e.target.value })}
                  className="px-3 py-2 text-sm bg-[#FAF8F3] border border-[#E6E0D4] rounded"
                />
                <input
                  placeholder="Category"
                  value={newEvent.category}
                  onChange={(e) => setNewEvent({ ...newEvent, category: e.target.value })}
                  className="px-3 py-2 text-sm bg-[#FAF8F3] border border-[#E6E0D4] rounded md:col-span-2"
                />
              </div>
              <ImageUploader
                label="Event Picture (Optional)"
                helperText="Upload an event photo or flyer directly from your device."
                value={newEvent.imageUrl}
                adminToken={adminToken}
                allowRemove
                previewAspect="landscape"
                onChange={(url) => setNewEvent({ ...newEvent, imageUrl: url })}
              />
              <textarea
                rows={2}
                placeholder="Event Description"
                value={newEvent.description}
                onChange={(e) => setNewEvent({ ...newEvent, description: e.target.value })}
                className="w-full px-3 py-2 text-sm bg-[#FAF8F3] border border-[#E6E0D4] rounded"
              />
              <button
                type="submit"
                className="px-5 py-2 text-sm font-bold text-white bg-[#174C35] hover:bg-[#23643F] rounded cursor-pointer"
              >
                Publish Event
              </button>
            </form>

            <div className="bg-white border border-[#E6E0D4] rounded-lg divide-y divide-[#E6E0D4]">
              {dashboard.events.map((evt) => (
                <div key={evt.id} className="p-5 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <p className="text-xs font-bold text-[#795238]">
                        {evt.category} · {evt.date} · {evt.published ? 'Published' : 'Draft'}
                      </p>
                      <h3 className="font-serif text-xl font-semibold text-[#174C35]">{evt.title}</h3>
                      <p className="text-sm text-[#242424]/75">{evt.venue}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => toggleEventPublish(evt)}
                        className="px-3 py-1.5 text-xs font-bold border border-[#E6E0D4] rounded hover:border-[#174C35] cursor-pointer"
                      >
                        {evt.published ? 'Unpublish' : 'Publish'}
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteEvent(evt.id)}
                        className="px-3 py-1.5 text-xs font-bold text-red-700 border border-red-200 rounded hover:bg-red-50 cursor-pointer"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                  <ImageUploader
                    label="Event Picture"
                    value={evt.imageUrl}
                    adminToken={adminToken}
                    allowRemove
                    previewAspect="landscape"
                    onChange={(url) => updateEventImage(evt.id, url)}
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'announcements' && (
          <div className="space-y-6">
            <form onSubmit={handleCreateAnnouncement} className="bg-white border border-[#E6E0D4] rounded-lg p-6 space-y-4">
              <h2 className="font-serif text-2xl font-semibold text-[#174C35]">Add Parish Announcement</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <input
                  required
                  placeholder="Title *"
                  value={newAnnouncement.title}
                  onChange={(e) => setNewAnnouncement({ ...newAnnouncement, title: e.target.value })}
                  className="px-3 py-2 text-sm bg-[#FAF8F3] border border-[#E6E0D4] rounded"
                />
                <input
                  placeholder="Category"
                  value={newAnnouncement.category}
                  onChange={(e) => setNewAnnouncement({ ...newAnnouncement, category: e.target.value })}
                  className="px-3 py-2 text-sm bg-[#FAF8F3] border border-[#E6E0D4] rounded"
                />
                <input
                  placeholder="Date Label"
                  value={newAnnouncement.publishedDate}
                  onChange={(e) => setNewAnnouncement({ ...newAnnouncement, publishedDate: e.target.value })}
                  className="px-3 py-2 text-sm bg-[#FAF8F3] border border-[#E6E0D4] rounded"
                />
              </div>
              <input
                required
                placeholder="Short Summary *"
                value={newAnnouncement.summary}
                onChange={(e) => setNewAnnouncement({ ...newAnnouncement, summary: e.target.value })}
                className="w-full px-3 py-2 text-sm bg-[#FAF8F3] border border-[#E6E0D4] rounded"
              />
              <textarea
                rows={3}
                placeholder="Full Announcement Details"
                value={newAnnouncement.body}
                onChange={(e) => setNewAnnouncement({ ...newAnnouncement, body: e.target.value })}
                className="w-full px-3 py-2 text-sm bg-[#FAF8F3] border border-[#E6E0D4] rounded"
              />
              <label className="inline-flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={newAnnouncement.isUrgent}
                  onChange={(e) => setNewAnnouncement({ ...newAnnouncement, isUrgent: e.target.checked })}
                  className="accent-[#174C35]"
                />
                <span>Mark as Important Parish Notice</span>
              </label>
              <div>
                <button
                  type="submit"
                  className="px-5 py-2 text-sm font-bold text-white bg-[#174C35] hover:bg-[#23643F] rounded cursor-pointer"
                >
                  Publish Announcement
                </button>
              </div>
            </form>

            <div className="bg-white border border-[#E6E0D4] rounded-lg divide-y divide-[#E6E0D4]">
              {dashboard.announcements.map((ann) => (
                <div key={ann.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <p className="text-xs font-bold text-[#795238]">
                      {ann.category} · {ann.publishedDate} · {ann.published ? 'Published' : 'Hidden'}
                    </p>
                    <h3 className="font-serif text-xl font-semibold text-[#174C35]">{ann.title}</h3>
                    <p className="text-sm text-[#242424]/75">{ann.summary}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => toggleAnnouncementPublish(ann)}
                      className="px-3 py-1.5 text-xs font-bold border border-[#E6E0D4] rounded hover:border-[#174C35] cursor-pointer"
                    >
                      {ann.published ? 'Unpublish' : 'Publish'}
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteAnnouncement(ann.id)}
                      className="px-3 py-1.5 text-xs font-bold text-red-700 border border-red-200 rounded hover:bg-red-50 cursor-pointer"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'ministries' && (
          <div className="space-y-6">
            <form onSubmit={handleCreateMinistry} className="bg-white border border-[#E6E0D4] rounded-lg p-6 space-y-4">
              <h2 className="font-serif text-2xl font-semibold text-[#174C35]">Add Parish Ministry / Society</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input
                  required
                  placeholder="Ministry Name *"
                  value={newMinistry.name}
                  onChange={(e) => setNewMinistry({ ...newMinistry, name: e.target.value })}
                  className="px-3 py-2 text-sm bg-[#FAF8F3] border border-[#E6E0D4] rounded"
                />
                <select
                  value={newMinistry.category}
                  onChange={(e) =>
                    setNewMinistry({ ...newMinistry, category: e.target.value as ParishMinistry['category'] })
                  }
                  className="px-3 py-2 text-sm bg-[#FAF8F3] border border-[#E6E0D4] rounded"
                >
                  <option value="Liturgical">Liturgical</option>
                  <option value="Parish Organisation">Parish Organisation</option>
                  <option value="Pious Society & Devotion">Pious Society &amp; Devotion</option>
                  <option value="Formation & Charity">Formation &amp; Charity</option>
                </select>
                <input
                  placeholder="Meeting Schedule"
                  value={newMinistry.meetingSchedule}
                  onChange={(e) => setNewMinistry({ ...newMinistry, meetingSchedule: e.target.value })}
                  className="px-3 py-2 text-sm bg-[#FAF8F3] border border-[#E6E0D4] rounded"
                />
                <input
                  placeholder="Coordinator"
                  value={newMinistry.coordinator}
                  onChange={(e) => setNewMinistry({ ...newMinistry, coordinator: e.target.value })}
                  className="px-3 py-2 text-sm bg-[#FAF8F3] border border-[#E6E0D4] rounded"
                />
              </div>
              <textarea
                rows={2}
                placeholder="Description"
                value={newMinistry.description}
                onChange={(e) => setNewMinistry({ ...newMinistry, description: e.target.value })}
                className="w-full px-3 py-2 text-sm bg-[#FAF8F3] border border-[#E6E0D4] rounded"
              />
              <button
                type="submit"
                className="px-5 py-2 text-sm font-bold text-white bg-[#174C35] hover:bg-[#23643F] rounded cursor-pointer"
              >
                Add Ministry
              </button>
            </form>

            <div className="bg-white border border-[#E6E0D4] rounded-lg divide-y divide-[#E6E0D4]">
              {dashboard.ministries.map((m) => (
                <div key={m.id} className="p-5 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-xs font-bold text-[#795238]">
                      {m.category} · {m.meetingSchedule}
                    </p>
                    <h3 className="font-serif text-xl font-semibold text-[#174C35]">{m.name}</h3>
                    <p className="text-sm text-[#242424]/75">{m.description}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteMinistry(m.id)}
                    className="px-3 py-1.5 text-xs font-bold text-red-700 border border-red-200 rounded hover:bg-red-50 cursor-pointer shrink-0"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'reflection' && (
          <div className="bg-white border border-[#E6E0D4] rounded-lg p-6 sm:p-8 space-y-6">
            <h2 className="font-serif text-2xl font-semibold text-[#174C35]">
              Daily Reflection, Donation Details &amp; Contact Info
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#795238] mb-1">Scripture Reference</label>
                <input
                  value={contentDraft.dailyReflection.verseReference}
                  onChange={(e) =>
                    setContentDraft({
                      ...contentDraft,
                      dailyReflection: { ...contentDraft.dailyReflection, verseReference: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 text-sm bg-[#FAF8F3] border border-[#E6E0D4] rounded"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#795238] mb-1">Date / Reflection Label</label>
                <input
                  value={contentDraft.dailyReflection.dateLabel}
                  onChange={(e) =>
                    setContentDraft({
                      ...contentDraft,
                      dailyReflection: { ...contentDraft.dailyReflection, dateLabel: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 text-sm bg-[#FAF8F3] border border-[#E6E0D4] rounded"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-[#795238] mb-1">Bible Verse Text</label>
              <textarea
                rows={2}
                value={contentDraft.dailyReflection.verseText}
                onChange={(e) =>
                  setContentDraft({
                    ...contentDraft,
                    dailyReflection: { ...contentDraft.dailyReflection, verseText: e.target.value },
                  })
                }
                className="w-full px-3 py-2 text-sm bg-[#FAF8F3] border border-[#E6E0D4] rounded"
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#795238] mb-1">Short Reflection</label>
                <textarea
                  rows={3}
                  value={contentDraft.dailyReflection.reflection}
                  onChange={(e) =>
                    setContentDraft({
                      ...contentDraft,
                      dailyReflection: { ...contentDraft.dailyReflection, reflection: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 text-sm bg-[#FAF8F3] border border-[#E6E0D4] rounded"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#795238] mb-1">Prayer of the Day</label>
                <textarea
                  rows={3}
                  value={contentDraft.dailyReflection.prayerOfTheDay}
                  onChange={(e) =>
                    setContentDraft({
                      ...contentDraft,
                      dailyReflection: { ...contentDraft.dailyReflection, prayerOfTheDay: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 text-sm bg-[#FAF8F3] border border-[#E6E0D4] rounded"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-[#E6E0D4] space-y-4">
              <h3 className="font-serif text-xl font-semibold text-[#174C35]">Giving &amp; Donation Details</h3>
              <textarea
                rows={3}
                value={contentDraft.givingInstructions}
                onChange={(e) => setContentDraft({ ...contentDraft, givingInstructions: e.target.value })}
                className="w-full px-3 py-2 text-sm bg-[#FAF8F3] border border-[#E6E0D4] rounded"
              />
            </div>

            <div className="pt-4 border-t border-[#E6E0D4] space-y-4">
              <h3 className="font-serif text-xl font-semibold text-[#174C35]">Parish Contact &amp; WhatsApp</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#795238] mb-1">Parish Address</label>
                  <input
                    value={contentDraft.contact.address}
                    onChange={(e) =>
                      setContentDraft({
                        ...contentDraft,
                        contact: { ...contentDraft.contact, address: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 text-sm bg-[#FAF8F3] border border-[#E6E0D4] rounded"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#795238] mb-1">Diocese Name</label>
                  <input
                    value={contentDraft.contact.dioceseNote}
                    onChange={(e) =>
                      setContentDraft({
                        ...contentDraft,
                        contact: { ...contentDraft.contact, dioceseNote: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 text-sm bg-[#FAF8F3] border border-[#E6E0D4] rounded"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#795238] mb-1">Office Phone</label>
                  <input
                    value={contentDraft.contact.phone}
                    onChange={(e) =>
                      setContentDraft({
                        ...contentDraft,
                        contact: { ...contentDraft.contact, phone: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 text-sm bg-[#FAF8F3] border border-[#E6E0D4] rounded"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#795238] mb-1">WhatsApp Number (digits, e.g. 23480...)</label>
                  <input
                    value={contentDraft.contact.whatsappNumber}
                    onChange={(e) =>
                      setContentDraft({
                        ...contentDraft,
                        contact: { ...contentDraft.contact, whatsappNumber: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 text-sm bg-[#FAF8F3] border border-[#E6E0D4] rounded"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#795238] mb-1">Parish Email</label>
                  <input
                    value={contentDraft.contact.email}
                    onChange={(e) =>
                      setContentDraft({
                        ...contentDraft,
                        contact: { ...contentDraft.contact, email: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 text-sm bg-[#FAF8F3] border border-[#E6E0D4] rounded"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#795238] mb-1">Office Hours</label>
                  <input
                    value={contentDraft.contact.officeHours}
                    onChange={(e) =>
                      setContentDraft({
                        ...contentDraft,
                        contact: { ...contentDraft.contact, officeHours: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 text-sm bg-[#FAF8F3] border border-[#E6E0D4] rounded"
                  />
                </div>
              </div>
            </div>

            <button
              type="button"
              disabled={saving}
              onClick={saveContent}
              className="px-6 py-2.5 text-sm font-bold text-white bg-[#D87535] hover:bg-[#c36428] rounded cursor-pointer"
            >
              {saving ? 'Saving...' : 'Save Reflection, Giving & Contact Info'}
            </button>
          </div>
        )}

        {tab === 'inbox' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Prayer Requests Inbox */}
            <div className="bg-white border border-[#E6E0D4] rounded-lg p-6 space-y-4">
              <h2 className="font-serif text-2xl font-semibold text-[#174C35]">
                Prayer Intentions ({dashboard.prayerRequests.length})
              </h2>
              {dashboard.prayerRequests.length === 0 ? (
                <p className="text-sm text-[#242424]/70">No prayer intentions submitted yet.</p>
              ) : (
                <div className="space-y-4">
                  {dashboard.prayerRequests.map((pr) => (
                    <div key={pr.id} className="p-4 bg-[#FAF8F3] border border-[#E6E0D4] rounded space-y-2">
                      <div className="flex items-center justify-between text-xs text-[#795238]">
                        <span>
                          {pr.name} · {pr.category}
                        </span>
                        <span className="font-bold">{pr.status}</span>
                      </div>
                      <p className="text-sm text-[#242424]">{pr.intention}</p>
                      <div className="flex flex-wrap gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => updatePrayerStatus(pr.id, 'Prayed For')}
                          className="px-2.5 py-1 text-xs font-bold bg-white border border-[#E6E0D4] rounded hover:border-[#174C35] cursor-pointer"
                        >
                          Mark Prayed For
                        </button>
                        <button
                          type="button"
                          onClick={() => deletePrayer(pr.id)}
                          className="px-2.5 py-1 text-xs font-bold text-red-700 bg-white border border-red-200 rounded hover:bg-red-50 cursor-pointer"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Enquiries Inbox */}
            <div className="bg-white border border-[#E6E0D4] rounded-lg p-6 space-y-4">
              <h2 className="font-serif text-2xl font-semibold text-[#174C35]">
                Parish Enquiries ({dashboard.enquiries.length})
              </h2>
              {dashboard.enquiries.length === 0 ? (
                <p className="text-sm text-[#242424]/70">No enquiries submitted yet.</p>
              ) : (
                <div className="space-y-4">
                  {dashboard.enquiries.map((enq) => (
                    <div key={enq.id} className="p-4 bg-[#FAF8F3] border border-[#E6E0D4] rounded space-y-2">
                      <div className="flex items-center justify-between text-xs text-[#795238]">
                        <span>
                          {enq.fullName} · {enq.enquiryType}
                        </span>
                        <span className="font-bold">{enq.status}</span>
                      </div>
                      <p className="text-xs font-bold text-[#174C35]">{enq.subject}</p>
                      <p className="text-sm text-[#242424]">{enq.message}</p>
                      <p className="text-xs text-[#242424]/70">
                        {enq.email} {enq.phone ? `· ${enq.phone}` : ''}
                      </p>
                      <div className="flex flex-wrap gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => updateEnquiryStatus(enq.id, 'Responded')}
                          className="px-2.5 py-1 text-xs font-bold bg-white border border-[#E6E0D4] rounded hover:border-[#174C35] cursor-pointer"
                        >
                          Mark Responded
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteEnquiry(enq.id)}
                          className="px-2.5 py-1 text-xs font-bold text-red-700 bg-white border border-red-200 rounded hover:bg-red-50 cursor-pointer"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
