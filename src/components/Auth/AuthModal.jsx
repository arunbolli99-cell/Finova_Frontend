import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { X, Lock, User, Mail } from 'lucide-react';

export default function AuthModal({ isOpen, onClose }) {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({ username: '', password: '', email: '' });
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const { login, signup } = useAuth();

  if (!isOpen) return null;

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;
    setError(null);

    const trimmedUsername = (formData.username || '').trim();
    if (!trimmedUsername) {
      setError('Username is required.');
      return;
    }

    if (!formData.password || formData.password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setLoading(true);
    try {
      if (isLogin) {
        await login(trimmedUsername, formData.password);
      } else {
        await signup(trimmedUsername, formData.password, formData.email);
      }
      onClose();
    } catch (err) {
      setError(err?.message || 'Authentication failed. Please check your details and try again.');
    } finally {
      setLoading(false);
    }
  };


  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex flex-col items-center justify-center p-4">
      <div className="bg-bg-card border border-border-subtle rounded-2xl p-8 max-w-sm w-full shadow-2xl fade-in relative overflow-hidden">
        
        {/* Glow effect */}
        <div className="absolute -top-32 -left-32 w-64 h-64 bg-accent-blue/20 rounded-full blur-3xl pointer-events-none" />
        
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-text-muted hover:text-text-primary bg-bg-secondary rounded-full hover:bg-bg-primary transition-all"
        >
          <X size={18} />
        </button>

        <h2 className="text-2xl font-bold mb-2 flex items-center gap-2 relative z-10">
          <Lock className="text-accent-blue" size={24} />
          {isLogin ? 'Welcome Back' : 'Create Account'}
        </h2>
        <p className="text-sm text-text-muted mb-6 relative z-10">
          {isLogin ? 'Sign in to access your portfolio and watchlists' : 'Join Finova to personalize your experience'}
        </p>

        {error && (
          <div className="bg-accent-red/10 border border-accent-red/20 text-accent-red text-sm px-4 py-3 rounded-xl mb-4">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 relative z-10">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-text-muted mb-1 ml-1">Username</label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" size={16} />
              <input 
                type="text"
                name="username"
                required
                value={formData.username}
                onChange={handleChange}
                className="w-full bg-bg-secondary border border-border-subtle text-text-primary rounded-xl py-2.5 pl-10 pr-4 focus:outline-none focus:border-accent-blue transition-all"
                placeholder="johndoe"
              />
            </div>
          </div>
          
          {!isLogin && (
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-text-muted mb-1 ml-1">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" size={16} />
                <input 
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full bg-bg-secondary border border-border-subtle text-text-primary rounded-xl py-2.5 pl-10 pr-4 focus:outline-none focus:border-accent-blue transition-all"
                  placeholder="john@example.com"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-text-muted mb-1 ml-1">Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" size={16} />
              <input 
                type="password"
                name="password"
                required
                minLength={6}
                value={formData.password}
                onChange={handleChange}
                className="w-full bg-bg-secondary border border-border-subtle text-text-primary rounded-xl py-2.5 pl-10 pr-4 focus:outline-none focus:border-accent-blue transition-all"
                placeholder="••••••••"
              />
            </div>
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="w-full btn-primary py-3 !mt-6 shadow-[var(--glow-blue)]"
          >
            {loading ? 'Processing...' : (isLogin ? 'Log In' : 'Sign Up')}
          </button>
        </form>

        <div className="mt-6 text-center text-sm text-text-muted relative z-10">
          {isLogin ? "Don't have an account? " : "Already have an account? "}
          <button 
            type="button" 
            onClick={() => { setIsLogin(!isLogin); setError(null); }}
            className="text-accent-blue font-semibold hover:underline"
          >
            {isLogin ? 'Sign up' : 'Log in'}
          </button>
        </div>
      </div>
    </div>
  );
}
