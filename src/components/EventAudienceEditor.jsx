import React from 'react';

export default function EventAudienceEditor({ value, onChange }) {
  return (
    <fieldset className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
      <legend className="px-1 text-sm font-semibold text-slate-800">Audience / description box</legend>
      <p className="text-sm text-slate-600">For the standard event page. Leave blank to use the existing audience defaults. Custom HTML pages manage their own content.</p>
      <label className="block text-sm font-medium text-slate-700">Box heading
        <input value={value.audienceHeading || ''} maxLength={160} placeholder="Audience"
          onChange={e => onChange({ audienceHeading: e.target.value })}
          className="mt-1 w-full rounded-lg border border-slate-300 bg-white p-2" />
      </label>
      <label className="block text-sm font-medium text-slate-700">Box details
        <textarea value={value.audienceDetails || ''} maxLength={10000} rows={5}
          placeholder="Enter audience, programme description, or other details..."
          onChange={e => onChange({ audienceDetails: e.target.value })}
          className="mt-1 w-full rounded-lg border border-slate-300 bg-white p-2" />
      </label>
    </fieldset>
  );
}
