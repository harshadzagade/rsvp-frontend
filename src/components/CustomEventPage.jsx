import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { API_BASE, handleApiResponse } from '../config';
import EventClosed from './EventClosed';

// Preserve existing hand-built pages unless an administrator has supplied HTML for that event.
export function ConfiguredEventRoute({ slug, children }) {
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let active = true;
    setLoading(true);
    fetch(`${API_BASE}/events/slug/${slug}`).then(handleApiResponse)
      .then(data => { if (active) setEvent(data); })
      .catch(() => { if (active) setEvent(null); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [slug]);
  if (loading) return <p className="p-6 text-center">Loading event...</p>;
  if (event?.isActive === false) return <EventClosed event={event} />;
  if (event?.landingHtml) return <CustomEventPage event={event} />;
  return children;
}

export default function CustomEventPage({ event }) {
  return (
    <main className="min-h-screen bg-white">
      <iframe title={event.title} srcDoc={event.landingHtml}
        sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox" referrerPolicy="no-referrer"
        className="block w-full border-0" style={{ height: event.registrationEnabled === false ? '100dvh' : 'calc(100dvh - 5rem)' }} />
      {event.registrationEnabled !== false && (
        <nav aria-label="Event registration" className="flex min-h-20 items-center justify-center border-t border-slate-200 bg-white p-4">
          <Link to={`/register/${event.id}`} className="rounded-xl bg-red-700 px-6 py-3 text-base font-semibold text-white">{Number(event.fee) > 0 ? 'Register and pay' : 'Register free'}</Link>
        </nav>
      )}
    </main>
  );
}
