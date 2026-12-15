import React, { useState } from 'react';

export const MAX_EVENT_HTML_BYTES = 20 * 1024 * 1024;

export default function EventHtmlEditor({ value = '', onChange }) {
  const [error, setError] = useState('');
  const [preview, setPreview] = useState(false);

  const upload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!/\.html?$/i.test(file.name) || file.size > MAX_EVENT_HTML_BYTES) {
      setError('Choose an HTML file of 20 MB or smaller.');
      e.target.value = '';
      return;
    }
    try {
      onChange(await file.text());
      setError('');
    } catch {
      setError('The HTML file could not be read. Try pasting the code instead.');
    }
    e.target.value = '';
  };

  return (
    <section className="rounded-xl border border-slate-300 bg-slate-50 p-4 space-y-3">
      <h3 className="font-bold text-lg">Custom event page (optional)</h3>
      <p className="text-sm text-slate-600">Upload a ready HTML file or paste its code. Use a self-contained file with embedded images or absolute image URLs. Leave blank to use the standard page.</p>
      <label className="block text-sm font-semibold">
        Upload HTML file (up to 20 MB)
        <input type="file" accept=".html,.htm,text/html" onChange={upload} className="block w-full mt-2 text-sm" />
      </label>
      <label className="block text-sm font-semibold">
        Or paste HTML code
        <textarea value={value || ''} onChange={e => { onChange(e.target.value); setError(''); }} rows={8}
          placeholder="<!doctype html>..." spellCheck={false}
          className="block mt-2 w-full rounded-lg border border-slate-300 p-3 font-mono text-sm font-normal" />
      </label>
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      {value && (
        <div className="flex gap-3">
          <button type="button" onClick={() => setPreview(p => !p)} className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold">{preview ? 'Hide preview' : 'Preview HTML'}</button>
          <button type="button" onClick={() => { onChange(''); setPreview(false); }} className="rounded-lg border border-slate-300 px-4 py-2 text-sm">Remove custom HTML</button>
        </div>
      )}
      {preview && value && <iframe title="Custom event HTML preview" srcDoc={value} sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox" referrerPolicy="no-referrer" className="h-[32rem] w-full rounded-lg border border-slate-300 bg-white" />}
    </section>
  );
}
