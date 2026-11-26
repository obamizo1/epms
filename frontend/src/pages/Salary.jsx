import React, { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import ConfirmDialog from '../components/ConfirmDialog';
import { salaryAPI, employeeAPI, departmentAPI } from '../services/api';
import { useToast } from '../context/ToastContext';

const MONTHS = [
  'January','February','March','April','May','June',
  'July','August','September','October','November','December',
];

const EMPTY = { SalaryID: null, EmployeeNumber: '', GrossSalary: '', TotalDeduction: '', Month: '' };

export default function Salary() {
  const [salaries,    setSalaries]    = useState([]);
  const [employees,   setEmployees]   = useState([]);
  const [departments, setDepartments] = useState([]);
  const [form,        setForm]        = useState(EMPTY);
  const [showForm,    setShowForm]    = useState(false);
  const [isEdit,      setIsEdit]      = useState(false);
  const [loading,     setLoading]     = useState(true);
  const [submitting,  setSubmitting]  = useState(false);
  const [deleting,    setDeleting]    = useState(false);
  const [confirmId,   setConfirmId]   = useState(null);
  const [errors,      setErrors]      = useState({});
  const { addToast } = useToast();

  const load = async () => {
    setLoading(true);
    try {
      const [salRes, empRes, deptRes] = await Promise.all([
        salaryAPI.read(), employeeAPI.read(), departmentAPI.read(),
      ]);
      if (salRes.data.success)  setSalaries(salRes.data.data);
      if (empRes.data.success)  setEmployees(empRes.data.data);
      if (deptRes.data.success) setDepartments(deptRes.data.data);
    } catch { addToast('Failed to load salary data', 'error'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  // Auto-fill GrossSalary from employee's department
  const handleEmployeeChange = (empNum) => {
    setForm(p => ({ ...p, EmployeeNumber: empNum, GrossSalary: '', TotalDeduction: '' }));
    if (!empNum) return;
    const emp  = employees.find(e => String(e.EmployeeNumber) === String(empNum));
    const dept = departments.find(d => d.DepartmentCode === emp?.DepartmentCode);
    if (dept) {
      const deductions = { CW: 20000, ST: 5000, MC: 40000, ADMS: 70000 };
      setForm(p => ({
        ...p,
        GrossSalary:    dept.GrossSalary,
        TotalDeduction: deductions[dept.DepartmentCode] ?? 0,
      }));
    }
  };

  const netSalary = () => {
    const g = Number(form.GrossSalary) || 0;
    const d = Number(form.TotalDeduction) || 0;
    return g - d;
  };

  const validate = () => {
    const e = {};
    if (!form.EmployeeNumber)  e.EmployeeNumber  = 'Required';
    if (!form.GrossSalary || isNaN(form.GrossSalary) || Number(form.GrossSalary) <= 0)
      e.GrossSalary = 'Enter a valid salary';
    if (form.TotalDeduction === '' || isNaN(form.TotalDeduction))
      e.TotalDeduction = 'Enter a valid deduction';
    if (!form.Month)           e.Month           = 'Required';
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setSubmitting(true);
    try {
      const payload = {
        EmployeeNumber: Number(form.EmployeeNumber),
        GrossSalary:    Number(form.GrossSalary),
        TotalDeduction: Number(form.TotalDeduction),
        Month:          form.Month,
        ...(isEdit ? { SalaryID: form.SalaryID } : {}),
      };
      const res = isEdit ? await salaryAPI.update(payload) : await salaryAPI.create(payload);
      if (res.data.success) {
        addToast(isEdit ? 'Salary updated!' : 'Salary record created!', 'success');
        setForm(EMPTY); setShowForm(false); setIsEdit(false); setErrors({});
        load();
      } else {
        addToast(res.data.message || 'Operation failed', 'error');
      }
    } catch (err) {
      addToast(err?.response?.data?.message || 'Error saving record', 'error');
    } finally { setSubmitting(false); }
  };

  const startEdit = (sal) => {
    setForm({
      SalaryID:       sal.SalaryID,
      EmployeeNumber: sal.EmployeeNumber,
      GrossSalary:    sal.GrossSalary,
      TotalDeduction: sal.TotalDeduction,
      Month:          sal.Month,
    });
    setIsEdit(true);
    setShowForm(true);
    setErrors({});
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      const res = await salaryAPI.delete({ SalaryID: confirmId });
      if (res.data.success) {
        addToast('Salary record deleted.', 'success');
        setConfirmId(null);
        load();
      } else {
        addToast(res.data.message || 'Delete failed', 'error');
      }
    } catch { addToast('Error deleting record', 'error'); }
    finally { setDeleting(false); }
  };

  const set = (f, v) => { setForm(p => ({ ...p, [f]: v })); setErrors(p => ({ ...p, [f]: '' })); };

  return (
    <Layout title="Salary Management">
      <div className="flex items-center justify-between gap-4 mb-6 flex-wrap">
        <div>
          <h2 className="text-xl font-bold text-navy">Salary Records</h2>
          <p className="text-slate-500 text-sm">{salaries.length} payroll record{salaries.length !== 1 ? 's' : ''}</p>
        </div>
        <button id="add-salary-btn" onClick={() => { setShowForm(s => !s); setIsEdit(false); setForm(EMPTY); setErrors({}); }} className="btn-primary">
          {showForm && !isEdit ? 'Close Form' : 'Add Salary Record'}
        </button>
      </div>

      {/* Form */}
      {showForm && (
        <div className="card mb-6 animate-fadeIn">
          <h3 className="text-base font-bold text-navy mb-5 flex items-center gap-2">
            <span className="w-8 h-8 bg-primary-100 text-primary-600 rounded-lg flex items-center justify-center"></span>
            {isEdit ? 'Edit Salary Record' : 'New Salary Record'}
          </h3>
          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {/* Employee */}
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">Employee</label>
                <select id="sal-employee" value={form.EmployeeNumber}
                  onChange={e => handleEmployeeChange(e.target.value)}
                  disabled={isEdit}
                  className={`input-field ${errors.EmployeeNumber ? 'border-red-400' : ''} ${isEdit ? 'bg-slate-50' : ''}`}>
                  <option value="">Select employee</option>
                  {employees.map(e => (
                    <option key={e.EmployeeNumber} value={e.EmployeeNumber}>
                      {e.FirstName} {e.LastName} — {e.DepartmentName}
                    </option>
                  ))}
                </select>
                {errors.EmployeeNumber && <p className="text-red-500 text-xs mt-1">{errors.EmployeeNumber}</p>}
              </div>

              {/* Month */}
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">Month</label>
                <select id="sal-month" value={form.Month} onChange={e => set('Month', e.target.value)}
                  className={`input-field ${errors.Month ? 'border-red-400' : ''}`}>
                  <option value="">Select month</option>
                  {MONTHS.map(m => <option key={m}>{m}</option>)}
                </select>
                {errors.Month && <p className="text-red-500 text-xs mt-1">{errors.Month}</p>}
              </div>

              {/* Gross Salary */}
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">Gross Salary (RWF)</label>
                <input id="sal-gross" type="number" min="0" value={form.GrossSalary}
                  onChange={e => set('GrossSalary', e.target.value)}
                  placeholder="Auto-filled from department"
                  className={`input-field ${errors.GrossSalary ? 'border-red-400' : ''}`} />
                {errors.GrossSalary && <p className="text-red-500 text-xs mt-1">{errors.GrossSalary}</p>}
              </div>

              {/* Deduction */}
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">Total Deduction (RWF)</label>
                <input id="sal-deduction" type="number" min="0" value={form.TotalDeduction}
                  onChange={e => set('TotalDeduction', e.target.value)}
                  placeholder="e.g. 20000"
                  className={`input-field ${errors.TotalDeduction ? 'border-red-400' : ''}`} />
                {errors.TotalDeduction && <p className="text-red-500 text-xs mt-1">{errors.TotalDeduction}</p>}
              </div>

              {/* Net (preview) */}
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">Net Salary (Preview)</label>
                <div className="input-field bg-emerald-50 border-emerald-200 text-emerald-700 font-bold">
                  {netSalary() >= 0 ? netSalary().toLocaleString() + ' RWF' : '—'}
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 mt-6">
              <button type="button" className="btn-secondary" onClick={() => { setShowForm(false); setIsEdit(false); setErrors({}); }}>Cancel</button>
              <button type="submit" className="btn-primary" disabled={submitting}>
                {submitting
                  ? <><span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />Saving...</>
                  : isEdit ? 'Update Record' : 'Save Record'}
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
        ) : salaries.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-5xl mb-3"></div>
            <p className="text-slate-500 font-medium">No salary records yet. Add one above!</p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-slate-100">
            <table className="w-full text-sm">
              <thead>
                <tr>
                  {['ID', 'Employee', 'Department', 'Month', 'Gross (RWF)', 'Deduction (RWF)', 'Net (RWF)', 'Actions'].map(h => (
                    <th key={h} className="table-th first:rounded-tl-xl last:rounded-tr-xl">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {salaries.map(s => (
                  <tr key={s.SalaryID} className="border-t border-slate-50 hover:bg-primary-50/40 transition-colors">
                    <td className="table-td font-semibold text-primary-600">#{s.SalaryID}</td>
                    <td className="table-td font-semibold text-navy">{s.FirstName} {s.LastName}</td>
                    <td className="table-td">
                      <span className="badge bg-blue-100 text-blue-700">{s.DepartmentName}</span>
                    </td>
                    <td className="table-td">
                      <span className="badge bg-slate-100 text-slate-600">{s.Month}</span>
                    </td>
                    <td className="table-td text-slate-600">{Number(s.GrossSalary).toLocaleString()}</td>
                    <td className="table-td text-red-500">-{Number(s.TotalDeduction).toLocaleString()}</td>
                    <td className="table-td font-bold text-emerald-700">{Number(s.NetSalary).toLocaleString()}</td>
                    <td className="table-td">
                      <div className="flex gap-2">
                        <button onClick={() => startEdit(s)} className="text-xs bg-primary-100 text-primary-700 hover:bg-primary-200 px-3 py-1.5 rounded-lg font-medium transition-all">
                          Edit
                        </button>
                        <button onClick={() => setConfirmId(s.SalaryID)} className="text-xs bg-red-100 text-red-600 hover:bg-red-200 px-3 py-1.5 rounded-lg font-medium transition-all">
                          Del
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={!!confirmId}
        onConfirm={handleDelete}
        onCancel={() => setConfirmId(null)}
        loading={deleting}
      />
    </Layout>
  );
}
