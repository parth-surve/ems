import React, { useEffect, useState } from 'react';
import { useForm } from 'react-form-hook';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import gsap from 'gsap';
import toast from 'react-hot-toast';
import { Mail, Lock, CheckCircle2 } from 'lucide-react';

const Login = () => {
  const { login, user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  useEffect(() => {
    if (user) navigate('/dashboard');
    
    gsap.fromTo('.login-box', 
      { opacity: 0, y: 30, scale: 0.95 },
      { opacity: 1, y: 0, scale: 1, duration: 0.8, ease: 'power3.out' }
    );
    gsap.fromTo('.stagger-item',
      { opacity: 0, x: -15 },
      { opacity: 1, x: 0, stagger: 0.1, duration: 0.5, delay: 0.2, ease: 'power2.out' }
    );
  }, [user, navigate]);

  const onSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(email, password);
      toast.success('Login successful! Welcome back.');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden bg-[var(--bg-primary)] p-4">
      {/* Background aesthetics */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-indigo-600/20 blur-[120px]"></div>
      <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] rounded-full bg-cyan-600/20 blur-[120px]"></div>

      <div className="login-box w-full max-w-md p-8 glass-card relative z-10 border border-indigo-500/20">
        <div className="text-center mb-10 stagger-item">
          <div className="inline-flex items-center justify-center p-3 mb-4 rounded-xl bg-indigo-500/20 ring-1 ring-indigo-500/40 glow-purple">
            <CheckCircle2 className="w-8 h-8 text-indigo-400" />
          </div>
          <h1 className="text-3xl font-black mb-2 tracking-tight gradient-text">EMS.Pro Platform</h1>
          <p className="text-sm font-medium text-[var(--text-muted)] uppercase tracking-wider">Access Your Workspace</p>
        </div>

        <form onSubmit={onSubmit} className="space-y-6">
          <div className="stagger-item relative">
            <Mail className="absolute top-3 left-4 text-indigo-400/60 w-5 h-5" />
            <input
              type="email"
              placeholder="Enter your email address"
              className="input-field pl-12 h-12"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="stagger-item relative">
            <Lock className="absolute top-3 left-4 text-indigo-400/60 w-5 h-5" />
            <input
              type="password"
              placeholder="Enter your password"
              className="input-field pl-12 h-12"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="stagger-item btn-primary w-full h-12 justify-center text-lg mt-4 shadow-lg shadow-indigo-500/25"
          >
            {loading ? <div className="spinner border-t-white w-5 h-5"></div> : 'Secure Sign In'}
          </button>
        </form>

        <div className="mt-8 text-center text-xs text-[var(--text-muted)] stagger-item font-medium tracking-wide">
          <p>Demo Admin: admin@ems.com | Admin@123</p>
          <p>Demo Manager: manager1@ems.com | Manager@123</p>
          <p>Demo Employee: arjun@ems.com | Employee@123</p>
        </div>
      </div>
    </div>
  );
};

export default Login;
