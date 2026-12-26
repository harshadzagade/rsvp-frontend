import React, { useEffect, useState } from 'react';
import EventClosed from '../../components/EventClosed';
import EventPageSkeleton from '../../components/EventPageSkeleton';
import { API_BASE } from '../../config';

export default function PGDMHRConclave({ initialEvent = null }) {
  const [event, setEvent] = useState(initialEvent);
  const [loading, setLoading] = useState(!initialEvent);
  const [frameLoaded, setFrameLoaded] = useState(false);

  useEffect(() => {
    document.title = 'National HR Conclave 2026 | MET Institute of PGDM';

    if (initialEvent) return;
    fetch(`${API_BASE}/events/slug/pgdm-hr-conclave`)
      .then((res) => {
        if (!res.ok) throw new Error('Event fetch failed');
        return res.json();
      })
      .then((data) => {
        setEvent(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Error fetching conclave event:', err);
        setLoading(false);
      });
  }, [initialEvent]);

  if (!loading && event && event.isActive === false) {
    return <EventClosed event={event} />;
  }

  return (
    <div style={{ position: 'fixed', inset: 0, width: '100vw', height: '100vh', margin: 0, padding: 0, overflow: 'hidden' }}>
      {!frameLoaded && <div className="absolute inset-0 z-10"><EventPageSkeleton /></div>}
      <iframe
        src="/pgdm-hr-conclave.html"
        title="National HR Conclave 2026 | MET Institute of PGDM"
        onLoad={() => setFrameLoaded(true)}
        style={{
          visibility: frameLoaded ? 'visible' : 'hidden',
          width: '100%',
          height: '100%',
          border: 'none',
          display: 'block'
        }}
      />
    </div>
  );
}
