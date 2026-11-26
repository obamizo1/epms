import React, { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import { dashboardAPI } from '../services/api';

const statCards = [
  { key: 'totalEmployees',   label: 'Total Employees',   icon: '', gradient: 'from-blue-500 to-blue-600',    desc: 'Registered staff' },
  { key: 'totalDepartments', label: 'Departments',        icon: '', gradient: 'from-indigo-500 to-indigo-600', desc: 'Active departments' },
  { key: 'totalSalaryRecs',  label: 'Salary Records',    icon: '', gradient: 'from-cyan-500 to-cyan-600',    desc: 'Total payroll entries' },
  { key: 'totalPayroll',     label: 'Total Payroll',     icon: '', gradient: 'from-emerald-500 to-emerald-600', desc: 'Net payroll (RWF)', isCurrency: true },
];

function StatCard({ icon, label, value, desc, gradient, isCurrency, loading }) {
  const display = loading ? '—' : isCurrency
    ? 'RWF ' + Number(value || 0).toLocaleString()
    : Number(value || 0).toLocaleString();

  return (
    <div className={`stat-card bg-gradient-to-br ${gradient} text-white`}>
      <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center text-3xl shadow-inner flex-shrink-0">
        {icon}
      </div>
      <div>
        <p className="text-white/70 text-sm font-medium uppercase tracking-wide">{label}</p>
        <p className="text-3xl font-black mt-1 leading-tight">
          {loading
            ? <span className="inline-block w-20 h-7 bg-white/20 rounded animate-pulse" />
            : display}
        </p>
        <p className="text-white/60 text-sm mt-1.5">{desc}</p>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [stats, setStats]     = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardAPI.statistics()
      .then(r => { if (r.data.success) setStats(r.data.data); })
      .finally(() => setLoading(false));
  }, []);

  return (
    <Layout title="Dashboard">
      {/* Welcome banner */}
      <div className="bg-gradient-to-r from-primary-700 to-primary-500 rounded-2xl p-8 mb-8 text-white shadow-card">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h2 className="text-3xl font-black">Welcome to SmartPark EPMS</h2>
            <p className="text-primary-100 text-base mt-2">
              Employee Payroll Management System · Rubavu District, Rwanda
            </p>
          </div>
          <div className="text-6xl opacity-60"></div>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-8">
        {statCards.map(c => (
          <StatCard key={c.key} {...c} value={stats[c.key]} loading={loading} />
        ))}
      </div>

      {/* Info Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* About */}
        <div className="card">
          <h3 className="text-lg font-bold text-navy mb-5 flex items-center gap-2">
            <span className="text-primary-600"></span> About SmartPark
          </h3>
          <ul className="space-y-3 text-base text-slate-600">
            {[
              ['Company',  'SmartPark Rwanda'],
              ['Location', 'Rubavu District, Rwanda'],
              ['Industry', 'Parking & Vehicle Services'],
              ['System',   'Employee Payroll Management System'],
            ].map(([k, v]) => (
              <li key={k} className="flex justify-between border-b border-slate-50 pb-2">
                <span className="font-medium text-slate-500">{k}</span>
                <span className="text-navy font-semibold">{v}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Departments quick view */}
        <div className="card">
          <h3 className="text-lg font-bold text-navy mb-5 flex items-center gap-2">
            <span className="text-primary-600"></span> Salary Scale by Department
          </h3>
          <div className="space-y-3">
            {[
              { name: 'Carwash',               code: 'CW',   salary: 300000, deduction: 20000, color: 'bg-blue-100 text-blue-700' },
              { name: 'Stock',                 code: 'ST',   salary: 200000, deduction: 5000,  color: 'bg-cyan-100 text-cyan-700' },
              { name: 'Mechanic',              code: 'MC',   salary: 450000, deduction: 40000, color: 'bg-indigo-100 text-indigo-700' },
              { name: 'Administration Staff',  code: 'ADMS', salary: 600000, deduction: 70000, color: 'bg-emerald-100 text-emerald-700' },
            ].map(d => (
              <div key={d.code} className="flex items-center justify-between text-base">
                <div className="flex items-center gap-2">
                  <span className={`badge ${d.color}`}>{d.code}</span>
                  <span className="text-slate-600">{d.name}</span>
                </div>
                <span className="text-primary-700 font-bold">
                  {(d.salary - d.deduction).toLocaleString()} RWF
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Layout>
  );
}
