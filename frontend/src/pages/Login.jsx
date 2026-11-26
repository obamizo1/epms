import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function Login() {
  const [form, setForm]       = useState({ username: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');
  const { login }             = useAuth();
  const { addToast }          = useToast();
  const navigate              = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.username || !form.password) {
      setError('Please enter username and password.');
      return;
    }
    setLoading(true);
    try {
      const res = await login(form.username, form.password);
      if (res.success) {
        addToast(`Welcome back, ${res.data.username}!`, 'success');
        navigate('/dashboard');
      } else {
        setError(res.message || 'Login failed');
      }
    } catch (err) {
      setError(err?.response?.data?.message || 'Login failed. Check your connection.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-900 via-primary-800 to-navy flex items-center justify-center p-4">
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-32 -left-32 w-96 h-96 bg-primary-500/20 rounded-full blur-3xl" />
        <div className="absolute -bottom-32 -right-32 w-96 h-96 bg-blue-400/20 rounded-full blur-3xl" />
      </div>

      <div className="relative w-full max-w-md">
        {/* Card */}
        <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl shadow-2xl p-8 animate-fadeIn">
          {/* Logo */}
          <div className="text-center mb-8">
            <div className="w-20 h-20 bg-white/20 rounded-2xl flex items-center justify-center text-4xl font-black text-white mx-auto mb-4 shadow-glass">
              SP
            </div>
            <h1 className="text-3xl font-black text-white">SmartPark EPMS</h1>
            <p className="text-primary-200 text-sm mt-1">Employee Payroll Management System</p>
            <p className="text-primary-300 text-xs mt-1">Rubavu District, Rwanda</p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="bg-red-500/20 border border-red-400/40 text-red-200 rounded-xl px-4 py-3 text-sm">
                {error}
              </div>
            )}

            <div>
              <label className="block text-primary-200 text-xs font-semibold mb-1.5 uppercase tracking-wide">Username</label>
              <input
                type="text"
                id="username"
                value={form.username}
                onChange={e => setForm(p => ({ ...p, username: e.target.value }))}
                placeholder="Enter username"
                className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-primary-300 focus:outline-none focus:ring-2 focus:ring-white/40 transition-all text-sm"
                autoComplete="username"
              />
            </div>

            <div>
              <label className="block text-primary-200 text-xs font-semibold mb-1.5 uppercase tracking-wide">Password</label>
              <input
                type="password"
                id="password"
                value={form.password}
                onChange={e => setForm(p => ({ ...p, password: e.target.value }))}
                placeholder="Enter password"
                className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-primary-300 focus:outline-none focus:ring-2 focus:ring-white/40 transition-all text-sm"
                autoComplete="current-password"
              />
            </div>

            <button
              type="submit"
              id="login-btn"
              disabled={loading}
              className="w-full bg-white text-primary-800 font-bold py-3.5 rounded-xl hover:bg-primary-50 active:bg-primary-100 transition-all duration-200 shadow-lg text-sm mt-2 flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <span className="w-4 h-4 border-2 border-primary-400 border-t-transparent rounded-full animate-spin" />
                  Signing in...
                </>
              ) : 'Sign In'}
            </button>
          </form>

          <p className="text-center text-primary-400 text-xs mt-6">
            Default: <span className="text-white font-mono">admin</span> / <span className="text-white font-mono">password</span>
          </p>
        </div>

        <p className="text-center text-primary-400 text-xs mt-4">
          © 2026 SmartPark Rwanda · All rights reserved
        </p>
      </div>
    </div>
  );
}
