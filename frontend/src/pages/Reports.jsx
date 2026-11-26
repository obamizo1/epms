import React, { useEffect, useState, useRef } from 'react';
import Layout from '../components/Layout';
import { reportsAPI } from '../services/api';
import { useToast } from '../context/ToastContext';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const MONTHS = [
  'January','February','March','April','May','June',
  'July','August','September','October','November','December',
];

export default function Reports() {
  const [records,    setRecords]    = useState([]);
  const [loading,    setLoading]    = useState(false);
  const [month,      setMonth]      = useState('');
  const [search,     setSearch]     = useState('');
  const { addToast } = useToast();
  const tableRef = useRef(null);

  const load = async () => {
    setLoading(true);
    try {
      const res = await reportsAPI.payroll({ month, search });
      if (res.data.success) setRecords(res.data.data);
    } catch { addToast('Failed to load payroll report', 'error'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [month, search]);

  const totalNet = records.reduce((sum, r) => sum + Number(r.NetSalary), 0);

  const handlePrint = () => window.print();

  const handlePDF = () => {
    const doc = new jsPDF();

    // Header
    doc.setFontSize(18);
    doc.setTextColor(30, 64, 175);
    doc.text('SmartPark Rwanda – EPMS', 14, 18);
    doc.setFontSize(12);
    doc.setTextColor(100);
    doc.text(`Monthly Payroll Report${month ? ' — ' + month : ''}`, 14, 26);
    doc.setFontSize(9);
    doc.text(`Generated: ${new Date().toLocaleDateString()}`, 14, 32);

    autoTable(doc, {
      startY: 38,
      head: [['First Name', 'Last Name', 'Position', 'Department', 'Gross (RWF)', 'Deduction (RWF)', 'Net (RWF)', 'Month']],
      body: records.map(r => [
        r.FirstName, r.LastName, r.Position, r.DepartmentName,
        Number(r.GrossSalary).toLocaleString(),
        Number(r.TotalDeduction).toLocaleString(),
        Number(r.NetSalary).toLocaleString(),
        r.Month,
      ]),
      foot: [['', '', '', 'TOTAL', '', '', totalNet.toLocaleString() + ' RWF', '']],
      styles:     { fontSize: 8 },
      headStyles: { fillColor: [30, 64, 175], textColor: 255 },
      footStyles: { fillColor: [240, 244, 255], textColor: [30, 64, 175], fontStyle: 'bold' },
      alternateRowStyles: { fillColor: [247, 250, 255] },
    });

    doc.save(`EPMS_Payroll_Report_${month || 'All'}.pdf`);
    addToast('PDF exported successfully!', 'success');
  };

  return (
    <Layout title="Payroll Reports">
      <div className="flex items-center justify-between gap-4 mb-6 flex-wrap">
        <div>
          <h2 className="text-xl font-bold text-navy">Monthly Payroll Report</h2>
          <p className="text-slate-500 text-sm">{records.length} record{records.length !== 1 ? 's' : ''} found</p>
        </div>
        <div className="flex gap-2">
          <button id="print-btn" onClick={handlePrint} className="btn-secondary text-sm">Print</button>
          <button id="pdf-btn" onClick={handlePDF} className="btn-primary text-sm">Export PDF</button>
        </div>
      </div>

      {/* Filters */}
      <div className="card mb-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">Filter by Month</label>
            <select id="report-month" value={month} onChange={e => setMonth(e.target.value)} className="input-field">
              <option value="">All Months</option>
              {MONTHS.map(m => <option key={m}>{m}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">Search Employee</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm"></span>
              <input
                id="report-search"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search by name or position..."
                className="input-field pl-9"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      {records.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          <div className="bg-primary-50 border border-primary-100 rounded-2xl p-4 text-center">
            <p className="text-xs text-primary-500 font-semibold uppercase tracking-wide">Employees in Report</p>
            <p className="text-2xl font-black text-primary-700 mt-1">{records.length}</p>
          </div>
          <div className="bg-amber-50 border border-amber-100 rounded-2xl p-4 text-center">
            <p className="text-xs text-amber-500 font-semibold uppercase tracking-wide">Total Deductions</p>
            <p className="text-2xl font-black text-amber-700 mt-1">
              {records.reduce((s, r) => s + Number(r.TotalDeduction), 0).toLocaleString()} <span className="text-sm">RWF</span>
            </p>
          </div>
          <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-4 text-center">
            <p className="text-xs text-emerald-500 font-semibold uppercase tracking-wide">Total Net Payroll</p>
            <p className="text-2xl font-black text-emerald-700 mt-1">
              {totalNet.toLocaleString()} <span className="text-sm">RWF</span>
            </p>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="card" ref={tableRef}>
        <div className="hidden print:block mb-4 text-center">
          <h1 className="text-xl font-bold">SmartPark Rwanda – EPMS</h1>
          <p className="text-sm text-gray-500">Payroll Report {month && `— ${month}`} | Printed: {new Date().toLocaleDateString()}</p>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-16">
            <span className="w-8 h-8 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin" />
          </div>
        ) : records.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-5xl mb-3"></div>
            <p className="text-slate-500 font-medium">No payroll records found. Try a different filter.</p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto rounded-xl border border-slate-100">
              <table className="w-full text-sm">
                <thead>
                  <tr>
                    {['#', 'First Name', 'Last Name', 'Position', 'Department', 'Gross (RWF)', 'Deduction (RWF)', 'Net Salary (RWF)', 'Month'].map(h => (
                      <th key={h} className="table-th first:rounded-tl-xl last:rounded-tr-xl">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {records.map((r, i) => (
                    <tr key={i} className="border-t border-slate-50 hover:bg-primary-50/40 transition-colors">
                      <td className="table-td text-slate-400 font-mono text-xs">{i + 1}</td>
                      <td className="table-td font-semibold text-navy">{r.FirstName}</td>
                      <td className="table-td font-semibold text-navy">{r.LastName}</td>
                      <td className="table-td text-slate-600">{r.Position}</td>
                      <td className="table-td">
                        <span className="badge bg-blue-100 text-blue-700">{r.DepartmentName}</span>
                      </td>
                      <td className="table-td text-slate-600">{Number(r.GrossSalary).toLocaleString()}</td>
                      <td className="table-td text-red-500">-{Number(r.TotalDeduction).toLocaleString()}</td>
                      <td className="table-td font-bold text-emerald-700">{Number(r.NetSalary).toLocaleString()}</td>
                      <td className="table-td">
                        <span className="badge bg-slate-100 text-slate-600">{r.Month}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="bg-primary-50 border-t-2 border-primary-200">
                    <td colSpan={7} className="table-td font-bold text-primary-700 text-right">TOTAL NET PAYROLL</td>
                    <td className="table-td font-black text-primary-800 text-lg">{totalNet.toLocaleString()} RWF</td>
                    <td />
                  </tr>
                </tfoot>
              </table>
            </div>
          </>
        )}
      </div>
    </Layout>
  );
}
