import React, { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import { departmentAPI } from '../services/api';
import { useToast } from '../context/ToastContext';

const EMPTY = { DepartmentCode: '', DepartmentName: '', GrossSalary: '' };

const DEDUCTIONS = { CW: 20000, ST: 5000, MC: 40000, ADMS: 70000 };

export default function Departments() {
  const [departments, setDepartments] = useState([]);
  const [form,        setForm]        = useState(EMPTY);
  const [showForm,    setShowForm]    = useState(false);
  const [loading,     setLoading]     = useState(true);
  const [submitting,  setSubmitting]  = useState(false);
  const [errors,      setErrors]      = useState({});
  const { addToast } = useToast();

  const load = async () => {
    setLoading(true);
    try {
      const res = await departmentAPI.read();
      if (res.data.success) setDepartments(res.data.data);
    } catch { addToast('Failed to load departments', 'error'); }
    finally  { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const validate = () => {
    const e = {};
    if (!form.DepartmentCode.trim()) e.DepartmentCode = 'Required';
    if (!form.DepartmentName.trim()) e.DepartmentName = 'Required';
    if (!form.GrossSalary || isNaN(form.GrossSalary) || Number(form.GrossSalary) <= 0)
      e.GrossSalary = 'Enter a valid positive salary';
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setSubmitting(true);
    try {
      const res = await departmentAPI.create({ ...form, GrossSalary: Number(form.GrossSalary) });
      if (res.data.success) {
        addToast('Department added successfully!', 'success');
        setForm(EMPTY); setShowForm(false); setErrors({});
        load();
      } else {
        addToast(res.data.message || 'Failed to add department', 'error');
      }
    } catch (err) {
      addToast(err?.response?.data?.message || 'Error adding department', 'error');
    } finally { setSubmitting(false); }
  };

  const set = (field, val) => { setForm(p => ({ ...p, [field]: val })); setErrors(p => ({ ...p, [field]: '' })); };

  return (
    <Layout title="Departments">
      <div className="flex items-center justify-between gap-4 mb-6 flex-wrap">
        <div>
          <h2 className="text-xl font-bold text-navy">Departments</h2>
          <p className="text-slate-500 text-sm">{departments.length} department{departments.length !== 1 ? 's' : ''} registered</p>
        </div>
        <button id="add-dept-btn" onClick={() => { setShowForm(s => !s); setErrors({}); setForm(EMPTY); }} className="btn-primary">
          {showForm ? 'Close Form' : 'Add Department'}
        </button>
      </div>

      {/* Add Form */}
      {showForm && (
        <div className="card mb-6 animate-fadeIn">
          <h3 className="text-base font-bold text-navy mb-5 flex items-center gap-2">
            <span className="w-8 h-8 bg-primary-100 text-primary-600 rounded-lg flex items-center justify-center"></span>
            New Department
          </h3>
          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">Department Code</label>
                <input id="dept-code" value={form.DepartmentCode} onChange={e => set('DepartmentCode', e.target.value.toUpperCase())}
                  placeholder="e.g. HR" className={`input-field ${errors.DepartmentCode ? 'border-red-400' : ''}`} />
                {errors.DepartmentCode && <p className="text-red-500 text-xs mt-1">{errors.DepartmentCode}</p>}
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">Department Name</label>
                <input id="dept-name" value={form.DepartmentName} onChange={e => set('DepartmentName', e.target.value)}
                  placeholder="e.g. Human Resources" className={`input-field ${errors.DepartmentName ? 'border-red-400' : ''}`} />
                {errors.DepartmentName && <p className="text-red-500 text-xs mt-1">{errors.DepartmentName}</p>}
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">Gross Salary (RWF)</label>
                <input id="dept-salary" type="number" min="0" value={form.GrossSalary} onChange={e => set('GrossSalary', e.target.value)}
                  placeholder="e.g. 350000" className={`input-field ${errors.GrossSalary ? 'border-red-400' : ''}`} />
                {errors.GrossSalary && <p className="text-red-500 text-xs mt-1">{errors.GrossSalary}</p>}
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <button type="button" className="btn-secondary" onClick={() => { setShowForm(false); setErrors({}); }}>Cancel</button>
              <button type="submit" className="btn-primary" disabled={submitting}>
                {submitting
                  ? <><span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />Saving...</>
                  : 'Save Department'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Table */}
      <div className="card">
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <span className="w-8 h-8 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin" />
          </div>
        ) : departments.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-5xl mb-3"></div>
            <p className="text-slate-500 font-medium">No departments yet. Add one above!</p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-slate-100">
            <table className="w-full text-sm">
              <thead>
                <tr>
                  {['Code', 'Department Name', 'Gross Salary (RWF)', 'Net Salary (RWF)'].map(h => (
                    <th key={h} className="table-th first:rounded-tl-xl last:rounded-tr-xl">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {departments.map(d => {
                  const deduction = DEDUCTIONS[d.DepartmentCode] ?? 0;
                  const net = Number(d.GrossSalary) - deduction;
                  return (
                    <tr key={d.DepartmentCode} className="border-t border-slate-50 hover:bg-primary-50/40 transition-colors">
                      <td className="table-td">
                        <span className="badge bg-primary-100 text-primary-700 font-mono font-bold">{d.DepartmentCode}</span>
                      </td>
                      <td className="table-td font-semibold text-navy">{d.DepartmentName}</td>
                      <td className="table-td text-slate-600">{Number(d.GrossSalary).toLocaleString()} RWF</td>
                      <td className="table-td">
                        <span className="text-emerald-700 font-bold">{net.toLocaleString()} RWF</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </Layout>
  );
}
