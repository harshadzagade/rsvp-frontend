import React, { cloneElement, lazy, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { API_BASE, handleApiResponse } from '../config';
const EventClosed = lazy(() => import('./EventClosed'));
import EventPageSkeleton from './EventPageSkeleton';
import { createEventRequestLoader } from '../data/eventRequests';

export const loadEventMetadata = createEventRequestLoader(slug =>
  fetch(`${API_BASE}/events/slug/${encodeURIComponent(slug)}?view=page`).then(handleApiResponse));

// Preserve existing hand-built pages unless an administrator has supplied HTML for that event.
export function ConfiguredEventRoute({ slug, children }) {
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    loadEventMetadata(slug)
      .then(data => { if (active) setEvent(data); })
      .catch(() => { if (active) { setEvent(null); setError('This event could not be loaded. Please try again.'); } })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [slug]);
  if (loading) return <EventPageSkeleton />;
  if (error) return <main className="min-h-screen flex items-center justify-center bg-slate-50 p-6"><div className="space-y-4 text-center"><p role="alert">{error}</p><button onClick={() => window.location.reload()} className="rounded-xl bg-red-700 px-5 py-3 text-white">Try again</button></div></main>;
  if (event?.isActive === false) return <EventClosed event={event} />;
  if (event?.hasCustomHtml || event?.landingHtml) return <CustomEventPage event={event} />;
  return cloneElement(children, { initialEvent: event, key: event?.id || slug });
}

export default function CustomEventPage({ event }) {
  const pageKey = `${event.id}:${event.updatedAt || ''}`;
  const [loadedKey, setLoadedKey] = useState('');
  const loaded = loadedKey === pageKey;
  const htmlUrl = `${API_BASE}/events/slug/${encodeURIComponent(event.slug)}/html?v=${encodeURIComponent(event.updatedAt || '')}`;
  return (
    <main className="relative min-h-screen bg-slate-50" aria-busy={!loaded}>
      {!loaded && <div className="absolute inset-0 z-10 overflow-hidden"><EventPageSkeleton /></div>}
      <iframe key={pageKey} title={event.title} {...(event.landingHtml ? { srcDoc: event.landingHtml } : { src: htmlUrl })}
        sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox" referrerPolicy="no-referrer"
        onLoad={() => setLoadedKey(pageKey)}
        className="block w-full border-0 bg-white" style={{ visibility: loaded ? 'visible' : 'hidden', height: event.registrationEnabled === false ? '100dvh' : 'calc(100dvh - 5rem)' }} />
      {event.registrationEnabled !== false && (
        <nav aria-label="Event registration" className="flex min-h-20 items-center justify-center border-t border-slate-200 bg-white p-4">
          <Link to={`/register/${event.id}`} className="rounded-xl bg-red-700 px-6 py-3 text-base font-semibold text-white">{Number(event.fee) > 0 ? 'Register and pay' : 'Register free'}</Link>
        </nav>
      )}
    </main>
  );
}
