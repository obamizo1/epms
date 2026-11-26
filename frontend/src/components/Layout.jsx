import React from 'react';
import Sidebar from './Sidebar';
import Navbar from './Navbar';

export default function Layout({ children, title }) {
  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar />
      <div className="flex-1 ml-72 flex flex-col min-h-screen">
        <Navbar title={title} />
        <main className="flex-1 p-8 animate-fadeIn">
          {children}
        </main>
      </div>
    </div>
  );
}
