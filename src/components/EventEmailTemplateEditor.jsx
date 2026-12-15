import React, { useId, useState } from 'react';
import { API_BASE, handleApiResponse } from '../config';

const fields = [
  ['emailSubject', 'Subject'], ['emailHeading', 'Heading'],
  ['emailBody', 'Message'], ['emailFooter', 'Footer'],
];

export default function EventEmailTemplateEditor({ value = null, onChange, eventId }) {
  const id = useId();
  const [preview, setPreview] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const update = next => { onChange(next); setPreview(null); setError(''); };
  const showPreview = async () => {
    setLoading(true); setError('');
    try {
      const res = await fetch(`${API_BASE}/admin/events/${eventId}/email-preview`, {
        method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('admin_token')}` },
        body: JSON.stringify({ emailTemplate: value }),
      });
      setPreview(await handleApiResponse(res));
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  };

  return (
    <section className="rounded-xl border border-amber-200 bg-amber-50/50 p-4 space-y-4">
      <div><h3 className="text-lg font-bold">Confirmation email template</h3><p className="mt-1 text-sm text-slate-700">Optional, for this event only. Without a custom template, the same standard format is used for all events. Sender and CC follow the assigned institute.</p></div>
      <label className="flex items-center gap-2 text-sm font-semibold">
        <input type="checkbox" checked={value !== null} onChange={e => update(e.target.checked ? {} : null)} />
        Use a custom email template for this event
      </label>
      {value !== null && <>
        <p className="text-sm text-slate-600">Leave individual fields blank to keep their standard wording.</p>
        {fields.map(([field, label]) => <label key={field} htmlFor={`${id}-${field}`} className="block text-sm font-semibold">{label}
          {field === 'emailSubject' || field === 'emailHeading'
            ? <input id={`${id}-${field}`} value={value[field] || ''} onChange={e => update({ ...value, [field]: e.target.value })} className="mt-1 block w-full rounded-lg border border-slate-300 bg-white p-2 text-sm font-normal" />
            : <textarea id={`${id}-${field}`} value={value[field] || ''} onChange={e => update({ ...value, [field]: e.target.value })} rows={field === 'emailBody' ? 6 : 3} className="mt-1 block w-full rounded-lg border border-slate-300 bg-white p-2 text-sm font-normal" />}
        </label>)}
        <p className="text-sm text-slate-600">Available placeholders: {'{name}, {eventName}, {date}, {venue}, {amount}, {txnid}, {instituteName}'}</p>
      </>}
      {eventId && <button type="button" disabled={loading} onClick={showPreview} className="rounded-lg border border-amber-400 bg-white px-4 py-2 text-sm font-semibold disabled:opacity-50">{loading ? 'Generating preview...' : 'Preview confirmation email'}</button>}
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      {preview && <div className="space-y-2 rounded-lg border border-slate-200 bg-white p-3">
        <p className="text-sm font-semibold">{preview.subject}</p><p className="text-sm text-slate-600">From: {preview.from}</p>
        <p className="text-sm text-slate-500">Preview only; no email is sent. Uses the saved event details and default fee.</p>
        <iframe title="Confirmation email preview" srcDoc={preview.html} sandbox="allow-popups allow-popups-to-escape-sandbox" referrerPolicy="no-referrer" className="h-[38rem] w-full border-0" />
      </div>}
    </section>
  );
}
