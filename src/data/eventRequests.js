// Share only requests that are in flight. A later visit reads fresh activation and event data.
export function createEventRequestLoader(request) {
  const pending = new Map();
  return slug => {
    if (pending.has(slug)) return pending.get(slug);
    const promise = Promise.resolve().then(() => request(slug)).finally(() => pending.delete(slug));
    pending.set(slug, promise);
    return promise;
  };
}
