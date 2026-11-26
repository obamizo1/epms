import React from 'react';

export default function Navbar({ title }) {
  const now = new Date().toLocaleDateString('en-RW', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
  });

  return (
    <header className="h-20 bg-white border-b border-slate-100 flex items-center justify-between px-8 shadow-sm sticky top-0 z-30">
      <div>
        <h1 className="text-2xl font-bold text-navy">{title}</h1>
        <p className="text-sm text-slate-400">{now}</p>
      </div>
      <div className="flex items-center gap-3">
        <div className="text-sm text-slate-500 bg-primary-50 text-primary-700 border border-primary-100 px-4 py-2 rounded-full font-medium">
          SmartPark Rwanda
        </div>
      </div>
    </header>
  );
}
