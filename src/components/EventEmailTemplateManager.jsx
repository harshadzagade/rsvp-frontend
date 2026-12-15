import React, { useEffect, useState } from 'react';
import { API_BASE, handleApiResponse } from '../config';
import EventEmailTemplateEditor from './EventEmailTemplateEditor';

export default function EventEmailTemplateManager({ events, initialEventId, onSaved }) {
  const [selectedId, setSelectedId] = useState(() => events.some(e => String(e.id) === initialEventId) ? initialEventId : String(events[0]?.id || ''));
  const [draft, setDraft] = useState(null);
  const [loadedId, setLoadedId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  useEffect(() => {
    if (!selectedId) return;
    let active = true; setLoading(true); setLoadedId(null); setError(''); setMessage('');
    fetch(`${API_BASE}/admin/events/${selectedId}?view=email`, { headers: { Authorization: `Bearer ${localStorage.getItem('admin_token')}` } })
      .then(handleApiResponse).then(event => { if (active) { setDraft(event.emailTemplate || null); setLoadedId(selectedId); } })
      .catch(err => { if (active) setError(err.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [selectedId]);
  const save = async () => {
    if (loadedId !== selectedId) return;
    setSaving(true); setError(''); setMessage('');
    try {
      const event = await fetch(`${API_BASE}/events/${selectedId}`, {
        method: 'PUT', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('admin_token')}` },
        body: JSON.stringify({ emailTemplate: draft }),
      }).then(handleApiResponse);
      onSaved(event); setDraft(event.emailTemplate || null);
      setMessage(draft === null ? 'Standard format restored for this event.' : 'Custom template saved for this event only.');
    } catch (err) { setError(err.message); }
    finally { setSaving(false); }
  };
  if (!events.length) return <p className="py-6 text-slate-600">Create an event first to configure its email template.</p>;
  return (
    <section className="space-y-4">
      <p className="rounded-xl bg-blue-50 p-4 text-sm text-blue-950">Select an event to edit its own confirmation email. Events without a custom template use the common standard format; changing one event does not change another.</p>
      <label className="block text-sm font-semibold">Event email template
        <select value={selectedId} disabled={saving} onChange={e => setSelectedId(e.target.value)} className="mt-1 block w-full rounded-xl border border-slate-300 p-3">
          {events.map(e => <option key={e.id} value={e.id}>{e.title} (/{e.slug})</option>)}
        </select>
      </label>
      {loading ? <p>Loading event template...</p> : loadedId === selectedId && <fieldset disabled={saving} className="min-w-0"><EventEmailTemplateEditor key={selectedId} value={draft} onChange={setDraft} eventId={selectedId} /></fieldset>}
      {error && <p role="alert" className="text-red-700 text-sm">{error}</p>}
      {message && <p role="status" className="text-emerald-700 text-sm">{message}</p>}
      <button type="button" disabled={loading || saving || !selectedId || loadedId !== selectedId} onClick={save} className="rounded-xl bg-red-700 px-5 py-3 text-sm font-semibold text-white disabled:opacity-50">{saving ? 'Saving...' : 'Save event email template'}</button>
    </section>
  );
}
