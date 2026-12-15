import React, { useEffect, useState } from 'react';
import { API_BASE, handleApiResponse } from '../config';

const actions = ['EVENT_CREATED', 'EVENT_UPDATED', 'EVENT_EMAIL_TEMPLATE_UPDATED', 'EVENT_GATEWAY_CHANGED', 'EVENT_ACTIVATED', 'EVENT_DEACTIVATED', 'EVENT_DELETED', 'INSTITUTE_SETTINGS_UPDATED', 'PAYMENT_VERIFIED', 'PAYMENT_CALLBACK_SUCCESS', 'PAYMENT_CALLBACK_FAILURE', 'PAYMENT_AUTO_SYNC', 'USER_CREATED', 'USER_UPDATED', 'USER_DELETED', 'LOGIN_SUCCESS', 'LOGIN_FAILED', 'LOGOUT'];
const label = action => action.toLowerCase().replaceAll('_', ' ');

export default function AdminAuditLog() {
  const [page, setPage] = useState(1);
  const [action, setAction] = useState('');
  const [search, setSearch] = useState('');
  const [draft, setDraft] = useState('');
  const [result, setResult] = useState({ logs: [], total: 0, totalPages: 1 });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [refresh, setRefresh] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true); setError('');
    const query = new URLSearchParams({ page: String(page), action, search });
    fetch(`${API_BASE}/admin/audit-logs?${query}`, { signal: controller.signal, headers: { Authorization: `Bearer ${localStorage.getItem('admin_token')}` } })
      .then(handleApiResponse).then(setResult)
      .catch(err => { if (err.name !== 'AbortError') setError(err.message); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [page, action, search, refresh]);

  return (
    <section className="rounded-3xl bg-white p-6 shadow-sm space-y-5">
      <div className="flex flex-wrap justify-between gap-3">
        <div><h2 className="text-2xl font-bold">Activity logs</h2><p className="mt-1 text-sm text-slate-600">Who changed what and when. Times are shown in IST. Passwords, salts and tokens are excluded.</p></div>
        <button onClick={() => setRefresh(p => p + 1)} className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold">Refresh</button>
      </div>
      <form onSubmit={e => { e.preventDefault(); setPage(1); setSearch(draft); }} className="flex flex-wrap gap-3">
        <input aria-label="Search activity logs" value={draft} onChange={e => setDraft(e.target.value)} placeholder="Search user, action or record ID" className="min-w-56 flex-1 rounded-xl border border-slate-300 px-3 py-2 text-sm" />
        <select aria-label="Filter activity type" value={action} onChange={e => { setAction(e.target.value); setPage(1); }} className="rounded-xl border border-slate-300 px-3 py-2 text-sm">
          <option value="">All actions</option>{actions.map(a => <option key={a} value={a}>{label(a)}</option>)}
        </select>
        <button type="submit" className="rounded-xl bg-red-700 px-4 py-2 text-sm font-semibold text-white">Search</button>
      </form>
      {error && <p role="alert" className="text-red-700">{error}</p>}
      {loading ? <p>Loading activity...</p> : !error && (
        <>
          <p className="text-sm text-slate-600">{result.total} recorded actions</p>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-100"><tr>{['Time (IST)', 'User', 'Action', 'Record', 'Changes'].map(h => <th key={h} className="p-3 font-semibold">{h}</th>)}</tr></thead>
              <tbody>{result.logs.map(log => <tr key={log.id} className="border-b border-slate-100 align-top">
                <td className="p-3 whitespace-nowrap">{new Date(log.createdAt).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}</td>
                <td className="p-3">{log.actorName || (log.actorId ? `User #${log.actorId}` : 'Unknown user')}<span className="block text-xs text-slate-500">{log.actorRole}</span></td>
                <td className="p-3 capitalize">{label(log.action)}</td>
                <td className="p-3 break-all">{log.targetType || 'Session'} {log.targetId || ''}</td>
                <td className="p-3"><details><summary className="cursor-pointer font-semibold text-red-700">View details</summary><pre className="mt-2 max-w-md whitespace-pre-wrap break-words rounded-lg bg-slate-50 p-3 text-xs">{JSON.stringify(log.details, null, 2)}</pre></details></td>
              </tr>)}</tbody>
            </table>
            {!result.logs.length && <p className="p-6 text-center text-slate-500">No matching activity recorded.</p>}
          </div>
          <div className="flex items-center justify-between gap-3 text-sm">
            <button disabled={page <= 1} onClick={() => setPage(p => p - 1)} className="rounded-lg border px-4 py-2 disabled:opacity-40">Previous</button>
            <span>Page {page} of {result.totalPages}</span>
            <button disabled={page >= result.totalPages} onClick={() => setPage(p => p + 1)} className="rounded-lg border px-4 py-2 disabled:opacity-40">Next</button>
          </div>
        </>
      )}
    </section>
  );
}
