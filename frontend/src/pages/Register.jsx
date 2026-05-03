import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { registerUser } from '../services/api';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import { HiOutlineMail, HiOutlineLockClosed, HiOutlineUser, HiOutlineEye, HiOutlineEyeOff, HiOutlineShieldCheck } from 'react-icons/hi';

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'member' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPw, setShowPw] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password.length < 6) { setError('Password must be at least 6 characters'); return; }
    setLoading(true);
    try {
      const res = await registerUser(form);
      login(res.data.token, res.data.data);
      toast.success('Account created! 🚀');
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || err.response?.data?.errors?.[0]?.msg || 'Registration failed');
    } finally { setLoading(false); }
  };

  return (
    <div className="flex min-h-screen bg-[var(--bg)] overflow-hidden relative">
      <div className="auth-orb" style={{ width: 500, height: 500, background: 'rgba(124,58,237,0.15)', top: '-150px', right: '-100px' }} />
      <div className="auth-orb" style={{ width: 400, height: 400, background: 'rgba(37,99,235,0.12)', bottom: '-100px', left: '-80px', animationDelay: '3s' }} />

      {/* Left Side - 3D Illustration */}
      <div className="hidden lg:flex w-1/2 flex-col items-center justify-center relative p-12 z-10">
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="text-center"
        >
          <img 
            src="/3d-tasks.png" 
            alt="Task Manager 3D" 
            className="w-full max-w-lg object-contain drop-shadow-[0_0_40px_rgba(124,58,237,0.3)] animate-[orbFloat_6s_ease-in-out_infinite]"
          />
          <h2 className="text-3xl font-bold text-white mt-8 mb-2">Manage tasks like a pro</h2>
          <p className="text-[#9898b8]">Streamline your workflow with our intelligent task management dashboard.</p>
        </motion.div>
      </div>

      {/* Right Side - Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 z-10">
        <motion.div
          initial={{ opacity: 0, y: 30, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.5, ease: [0.34, 1.56, 0.64, 1] }}
          className="w-full max-w-md"
        >
          <div className="text-center mb-8 lg:hidden">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl mb-4 text-white font-black text-2xl"
              style={{ background: 'linear-gradient(135deg, #7c3aed, #2563eb)', boxShadow: '0 10px 40px rgba(124,58,237,0.4)' }}>
              T
            </div>
            <h1 className="text-3xl font-bold gradient-text mb-1">Create Account</h1>
            <p className="text-sm" style={{ color: 'rgba(255,255,255,0.4)' }}>Join Team Task Manager today</p>
          </div>
          
          <div className="hidden lg:block mb-8">
            <h1 className="text-3xl font-bold gradient-text mb-1">Create Account</h1>
            <p className="text-sm" style={{ color: 'rgba(255,255,255,0.4)' }}>Join Team Task Manager today</p>
          </div>

          <div className="glass p-8" style={{ boxShadow: '0 30px 80px rgba(0,0,0,0.5), 0 0 60px rgba(124,58,237,0.08)' }}>
            {error && (
              <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
                className="mb-5 p-3 rounded-xl text-sm font-medium"
                style={{ background: 'rgba(248,113,113,0.1)', border: '1px solid rgba(248,113,113,0.25)', color: '#f87171' }}>
                ⚠️ {error}
              </motion.div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="form-label">Full Name</label>
                <div className="relative">
                  <HiOutlineUser className="absolute left-3 top-1/2 -translate-y-1/2" size={16} style={{ color: 'rgba(255,255,255,0.3)' }} />
                  <input id="register-name" className="form-input" style={{ paddingLeft: 38 }} type="text"
                    placeholder="John Doe" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
                </div>
              </div>

              <div>
                <label className="form-label">Email Address</label>
                <div className="relative">
                  <HiOutlineMail className="absolute left-3 top-1/2 -translate-y-1/2" size={16} style={{ color: 'rgba(255,255,255,0.3)' }} />
                  <input id="register-email" className="form-input" style={{ paddingLeft: 38 }} type="email"
                    placeholder="you@company.com" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
                </div>
              </div>

              <div>
                <label className="form-label">Password</label>
                <div className="relative">
                  <HiOutlineLockClosed className="absolute left-3 top-1/2 -translate-y-1/2" size={16} style={{ color: 'rgba(255,255,255,0.3)' }} />
                  <input id="register-password" className="form-input" style={{ paddingLeft: 38, paddingRight: 40 }}
                    type={showPw ? 'text' : 'password'} placeholder="Min 6 characters"
                    value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required />
                  <button type="button" onClick={() => setShowPw(!showPw)}
                    className="absolute right-3 top-1/2 -translate-y-1/2"
                    style={{ color: 'rgba(255,255,255,0.3)', background: 'none', border: 'none', cursor: 'pointer' }}>
                    {showPw ? <HiOutlineEyeOff size={16} /> : <HiOutlineEye size={16} />}
                  </button>
                </div>
              </div>

              <div>
                <label className="form-label">Role</label>
                <div className="relative">
                  <HiOutlineShieldCheck className="absolute left-3 top-1/2 -translate-y-1/2" size={16} style={{ color: 'rgba(255,255,255,0.3)' }} />
                  <select id="register-role" className="form-select" style={{ paddingLeft: 38 }}
                    value={form.role} onChange={e => setForm({ ...form, role: e.target.value })}>
                    <option value="member">Member</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
              </div>

              <button id="register-submit" type="submit" disabled={loading}
                className="w-full btn-gradient py-3 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 mt-2"
                style={{ opacity: loading ? 0.7 : 1, cursor: loading ? 'not-allowed' : 'pointer' }}>
                {loading ? (
                  <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Creating account...</>
                ) : 'Create Account →'}
              </button>
            </form>

            <p className="text-center mt-6 text-sm" style={{ color: 'rgba(255,255,255,0.4)' }}>
              Already have an account?{' '}
              <Link to="/login" className="font-semibold" style={{ color: '#a78bfa' }}>Sign in →</Link>
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
