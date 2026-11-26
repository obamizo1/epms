import React, { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import { employeeAPI, departmentAPI } from '../services/api';
import { useToast } from '../context/ToastContext';

const EMPTY = {
  FirstName: '', LastName: '', Position: '', Address: '',
  Telephone: '', Gender: '', HiredDate: '', DepartmentCode: '',
};

const InputField = ({ label, name, type = 'text', children, placeholder, errors, form, setForm, setErrors, maxLength }) => (
  <div>
    <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">{label}</label>
    {children || (
      <input
        id={name}
        type={type}
        value={form[name]}
        onChange={e => { setForm(p => ({ ...p, [name]: e.target.value })); setErrors(p => ({ ...p, [name]: '' })); }}
        placeholder={placeholder}
        min={type === 'date' ? '2026-01-01' : undefined}
        max={type === 'date' ? '2026-12-31' : undefined}
        maxLength={maxLength}
        className={`input-field ${errors[name] ? 'border-red-400 ring-1 ring-red-300' : ''}`}
      />
    )}
    {errors[name] && <p className="text-red-500 text-xs mt-1">{errors[name]}</p>}
  </div>
);

export default function Employees() {
  const [employees,    setEmployees]    = useState([]);
  const [departments,  setDepartments]  = useState([]);
  const [form,         setForm]         = useState(EMPTY);
  const [showForm,     setShowForm]     = useState(false);
  const [loading,      setLoading]      = useState(true);
  const [submitting,   setSubmitting]   = useState(false);
  const [search,       setSearch]       = useState('');
  const [errors,       setErrors]       = useState({});
  const { addToast } = useToast();

  const load = async () => {
    setLoading(true);
    try {
      const [empRes, deptRes] = await Promise.all([employeeAPI.read(), departmentAPI.read()]);
      if (empRes.data.success)  setEmployees(empRes.data.data);
      if (deptRes.data.success) setDepartments(deptRes.data.data);
    } catch { addToast('Failed to load data', 'error'); }
    finally  { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const validate = () => {
    const e = {};
    if (!form.FirstName.trim())      e.FirstName      = 'Required';
    if (!form.LastName.trim())       e.LastName       = 'Required';
    if (!form.Position.trim())       e.Position       = 'Required';
    if (!form.Address.trim())        e.Address        = 'Required';
    if (!form.Telephone.trim())      e.Telephone      = 'Required';
    if (!form.Gender)                e.Gender         = 'Required';
    if (!form.HiredDate)             e.HiredDate      = 'Required';
    if (!form.DepartmentCode)        e.DepartmentCode = 'Required';
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setSubmitting(true);
    try {
      const res = await employeeAPI.create(form);
      if (res.data.success) {
        addToast('Employee added successfully!', 'success');
        setForm(EMPTY); setShowForm(false); setErrors({});
        load();
      } else {
        addToast(res.data.message || 'Failed to add employee', 'error');
      }
    } catch (err) {
      addToast(err?.response?.data?.message || 'Error adding employee', 'error');
    } finally { setSubmitting(false); }
  };

  const filtered = employees.filter(e =>
    `${e.FirstName} ${e.LastName} ${e.Position} ${e.DepartmentName}`
      .toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Layout title="Employees">
      {/* Header row */}
      <div className="flex items-center justify-between gap-4 mb-6 flex-wrap">
        <div>
          <h2 className="text-xl font-bold text-navy">Employee Records</h2>
          <p className="text-slate-500 text-sm">{employees.length} employee{employees.length !== 1 ? 's' : ''} registered</p>
        </div>
        <button id="add-employee-btn" onClick={() => { setShowForm(s => !s); setErrors({}); setForm(EMPTY); }} className="btn-primary">
          {showForm ? 'Close Form' : 'Add Employee'}
        </button>
      </div>

      {/* Add Form */}
      {showForm && (
        <div className="card mb-6 animate-fadeIn">
          <h3 className="text-base font-bold text-navy mb-5 flex items-center gap-2">
            <span className="w-8 h-8 bg-primary-100 text-primary-600 rounded-lg flex items-center justify-center"></span>
            New Employee
          </h3>
          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <InputField label="First Name"  name="FirstName"  placeholder="e.g. Jean" form={form} setForm={setForm} errors={errors} setErrors={setErrors} />
              <InputField label="Last Name"   name="LastName"   placeholder="e.g. Mugisha" form={form} setForm={setForm} errors={errors} setErrors={setErrors} />
              <InputField label="Position"    name="Position"   placeholder="e.g. Supervisor" form={form} setForm={setForm} errors={errors} setErrors={setErrors} />
              <InputField label="Address"     name="Address"    placeholder="e.g. Rubavu, Rwanda" form={form} setForm={setForm} errors={errors} setErrors={setErrors} />
              <InputField label="Telephone"   name="Telephone"  placeholder="e.g. 0788123456" form={form} setForm={setForm} errors={errors} setErrors={setErrors} maxLength={10} />
              <InputField label="Hired Date"  name="HiredDate"  type="date" form={form} setForm={setForm} errors={errors} setErrors={setErrors} />

              <InputField label="Gender" name="Gender" form={form} setForm={setForm} errors={errors} setErrors={setErrors}>
                <select
                  id="Gender"
                  value={form.Gender}
                  onChange={e => { setForm(p => ({ ...p, Gender: e.target.value })); setErrors(p => ({ ...p, Gender: '' })); }}
                  className={`input-field ${errors.Gender ? 'border-red-400' : ''}`}
                >
                  <option value="">Select gender</option>
                  <option>Male</option>
                  <option>Female</option>
                  <option>Other</option>
                </select>
              </InputField>

              <InputField label="Department" name="DepartmentCode" form={form} setForm={setForm} errors={errors} setErrors={setErrors}>
                <select
                  id="DepartmentCode"
                  value={form.DepartmentCode}
                  onChange={e => { setForm(p => ({ ...p, DepartmentCode: e.target.value })); setErrors(p => ({ ...p, DepartmentCode: '' })); }}
                  className={`input-field ${errors.DepartmentCode ? 'border-red-400' : ''}`}
                >
                  <option value="">Select department</option>
                  {departments.map(d => (
                    <option key={d.DepartmentCode} value={d.DepartmentCode}>{d.DepartmentName}</option>
                  ))}
                </select>
              </InputField>
            </div>

            <div className="flex justify-end gap-3 mt-6">
              <button type="button" className="btn-secondary" onClick={() => { setShowForm(false); setErrors({}); }}>Cancel</button>
              <button type="submit" className="btn-primary" disabled={submitting}>
                {submitting
                  ? <><span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" /> Saving...</>
                  : 'Save Employee'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Search */}
      <div className="card">
        <div className="flex items-center gap-3 mb-5">
          <div className="relative flex-1 max-w-sm">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm"></span>
            <input
              id="employee-search"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search employees..."
              className="input-field pl-9"
            />
          </div>
          <span className="text-xs text-slate-400">{filtered.length} result{filtered.length !== 1 ? 's' : ''}</span>
        </div>

        {/* Table */}
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <span className="w-8 h-8 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-5xl mb-3"></div>
            <p className="text-slate-500 font-medium">{search ? 'No employees match your search.' : 'No employees yet. Add one above!'}</p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-slate-100">
            <table className="w-full text-sm">
              <thead>
                <tr>
                  {['#', 'Name', 'Position', 'Department', 'Gender', 'Telephone', 'Hired Date'].map(h => (
                    <th key={h} className="table-th first:rounded-tl-xl last:rounded-tr-xl">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((emp, i) => (
                  <tr key={emp.EmployeeNumber} className="border-t border-slate-50 hover:bg-primary-50/40 transition-colors">
                    <td className="table-td font-semibold text-primary-600">{emp.EmployeeNumber}</td>
                    <td className="table-td font-semibold text-navy">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 bg-primary-100 text-primary-700 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0">
                          {emp.FirstName[0]}{emp.LastName[0]}
                        </div>
                        {emp.FirstName} {emp.LastName}
                      </div>
                    </td>
                    <td className="table-td">{emp.Position}</td>
                    <td className="table-td">
                      <span className="badge bg-blue-100 text-blue-700">{emp.DepartmentName}</span>
                    </td>
                    <td className="table-td">
                      <span className={`badge ${emp.Gender === 'Male' ? 'bg-sky-100 text-sky-700' : emp.Gender === 'Female' ? 'bg-pink-100 text-pink-700' : 'bg-slate-100 text-slate-600'}`}>
                        {emp.Gender}
                      </span>
                    </td>
                    <td className="table-td text-slate-500">{emp.Telephone}</td>
                    <td className="table-td text-slate-500">{emp.HiredDate}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </Layout>
  );
}
