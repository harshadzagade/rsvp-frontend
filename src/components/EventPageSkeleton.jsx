import React from 'react';
import METLogo from '../assets/MET_College_in_Mumbai_logo.png';

export default function EventPageSkeleton() {
  return (
    <div role="status" aria-label="Loading event" className="min-h-screen bg-slate-50 text-slate-900">
      <div className="border-b border-slate-200 bg-white px-6 py-4"><div className="mx-auto flex max-w-6xl items-center gap-4"><img src={METLogo} alt="MET" className="h-12 w-auto" /><span className="text-lg font-bold">MET Events</span></div></div>
      <div aria-hidden="true" className="mx-auto max-w-6xl px-6 py-10 motion-safe:animate-pulse">
        <div className="rounded-3xl bg-slate-900 p-8 sm:p-12 space-y-6">
          <div className="h-4 w-28 rounded bg-slate-600" /><div className="h-10 w-3/4 rounded bg-slate-700" /><div className="h-6 w-1/2 rounded bg-slate-700" />
          <div className="flex gap-4 pt-6"><div className="h-12 w-36 rounded-xl bg-slate-700" /><div className="h-12 w-28 rounded-xl bg-red-800" /></div>
        </div>
        <div className="mt-8 grid gap-6 sm:grid-cols-2"><div className="h-48 rounded-3xl bg-white shadow-sm" /><div className="h-48 rounded-3xl bg-white shadow-sm" /></div>
      </div>
    </div>
  );
}
