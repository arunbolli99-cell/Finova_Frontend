import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import { updateProfile } from '../../services/api';
import { User, Camera, Save, LogOut, Mail, Phone, Calendar, Loader2, Edit3, X, Check } from 'lucide-react';

export default function ProfilePanel() {
  const { user, logout, updateLocalUser } = useAuth();
  const fileInputRef = useRef(null);

  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    phone: '',
    gender: 'N',
    date_of_birth: '',
    bio: '',
    profile_pic_base64: ''
  });

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (user) {
      setFormData({
        email: user.email || '',
        phone: user.profile?.phone || '',
        gender: user.profile?.gender || 'N',
        date_of_birth: user.profile?.date_of_birth || '',
        bio: user.profile?.bio || '',
        profile_pic_base64: user.profile?.profile_pic_base64 || ''
      });
    }
  }, [user]);

  if (!user) return null;

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setSuccess(false);
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData({ ...formData, profile_pic_base64: reader.result });
        setSuccess(false);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await updateProfile(formData);
      updateLocalUser({
          ...res.profile,
          email: res.user_email
      });
      setSuccess(true);
      setIsEditing(false);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getGenderLabel = (code) => {
      const labels = { 'M': 'Male', 'F': 'Female', 'O': 'Other', 'N': 'Not Specified' };
      return labels[code] || 'Not Specified';
  };

  return (
    <div className="max-w-2xl mx-auto glass-card p-8 pt-6 rounded-3xl relative overflow-hidden fade-in border border-white/10 shadow-2xl">
      {/* Dynamic Background Glow */}
      <div className="absolute -top-24 -right-24 w-96 h-96 bg-accent-blue/10 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-accent-cyan/10 rounded-full blur-[80px] pointer-events-none" />

      <div className="flex items-center justify-between mb-6 relative z-10">
        <h3 className="text-2xl font-black flex items-center gap-4 tracking-tight">
          <div className="p-2.5 rounded-2xl bg-accent-blue/10 text-accent-blue">
            <User size={20} />
          </div>
          Account Settings
        </h3>
        
        <button 
          onClick={() => setIsEditing(!isEditing)}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold transition-all ${
            isEditing 
            ? 'bg-accent-red/10 text-accent-red hover:bg-accent-red/20' 
            : 'bg-accent-blue/10 text-accent-blue hover:bg-accent-blue/20'
          }`}
        >
          {isEditing ? <><X size={18} /> Cancel</> : <><Edit3 size={18} /> Edit Profile</>}
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4 relative z-10">
        {/* Avatar Section - Centered */}
        <div className="flex flex-col items-center justify-center gap-4 mb-4">
          <div className="relative group/avatar">
            <div className={`w-48 h-48 rounded-full border-4 border-bg-card shadow-2xl overflow-hidden bg-gradient-to-br from-accent-blue to-accent-cyan flex justify-center items-center transition-all ${isEditing ? 'ring-8 ring-accent-blue/10' : ''}`}>
              {formData.profile_pic_base64 ? (
                <img src={formData.profile_pic_base64} alt="Profile" className="w-full h-full object-cover" />
              ) : (
                <span className="text-8xl font-black text-white uppercase drop-shadow-xl">{user.username.charAt(0)}</span>
              )}
            </div>
            
            {isEditing && (
                <button 
                  type="button"
                  onClick={() => fileInputRef.current.click()}
                  className="absolute bottom-2 right-2 bg-accent-blue text-white rounded-full p-4 shadow-2xl hover:scale-110 active:scale-95 transition-all border-4 border-bg-card"
                >
                  <Camera size={24} />
                </button>
            )}
            
            <input type="file" accept="image/*" className="hidden" ref={fileInputRef} onChange={handleFileChange} />
          </div>
          
          <div className="text-center">
            <h4 className="text-3xl font-black text-text-primary tracking-tighter">{user.username}</h4>
            <div className="flex items-center gap-2 justify-center mt-1 text-text-muted">
                <div className="w-2 h-2 rounded-full bg-accent-green" />
                <span className="text-xs font-bold uppercase tracking-widest opacity-60">Verified Member</span>
            </div>
          </div>
        </div>

        {/* Detailed Info Grid - Centered in View Mode */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4 pt-1">
          {/* Email Field */}
          <div className="space-y-2">
            <label className={`flex items-center gap-2 text-[11px] font-black uppercase tracking-[0.2em] text-text-muted ml-1 ${!isEditing ? 'justify-center' : ''}`}>
              <Mail size={12} className="text-accent-blue" /> Email Address
            </label>
            {isEditing ? (
              <input 
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                className="w-full bg-bg-secondary/50 border border-border-subtle text-text-primary rounded-2xl py-4 px-5 focus:outline-none focus:border-accent-blue focus:shadow-[var(--glow-blue)] transition-all font-bold"
              />
            ) : (
              <div className="py-4 px-5 bg-white/5 rounded-2xl border border-white/5 font-bold text-text-primary text-center">
                {formData.email}
              </div>
            )}
          </div>

          {/* Phone Field */}
          <div className="space-y-2">
            <label className={`flex items-center gap-2 text-[11px] font-black uppercase tracking-[0.2em] text-text-muted ml-1 ${!isEditing ? 'justify-center' : ''}`}>
              <Phone size={12} className="text-accent-blue" /> Phone Number
            </label>
            {isEditing ? (
              <input 
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="+91 98765 43210"
                className="w-full bg-bg-secondary/50 border border-border-subtle text-text-primary rounded-2xl py-4 px-5 focus:outline-none focus:border-accent-blue focus:shadow-[var(--glow-blue)] transition-all font-bold"
              />
            ) : (
              <div className="py-4 px-5 bg-white/5 rounded-2xl border border-white/5 font-bold text-text-primary text-center">
                {formData.phone || 'Add phone number...'}
              </div>
            )}
          </div>

          {/* Gender Field */}
          <div className="space-y-2">
            <label className={`flex items-center gap-2 text-[11px] font-black uppercase tracking-[0.2em] text-text-muted ml-1 ${!isEditing ? 'justify-center' : ''}`}>
              <User size={12} className="text-accent-blue" /> Gender
            </label>
            {isEditing ? (
              <select 
                name="gender"
                value={formData.gender}
                onChange={handleChange}
                className="w-full bg-bg-secondary/50 border border-border-subtle text-text-primary rounded-2xl py-4 px-5 focus:outline-none focus:border-accent-blue focus:shadow-[var(--glow-blue)] transition-all font-bold appearance-none"
              >
                <option value="M">Male</option>
                <option value="F">Female</option>
                <option value="O">Other</option>
                <option value="N">Prefer not to say</option>
              </select>
            ) : (
              <div className="py-4 px-5 bg-white/5 rounded-2xl border border-white/5 font-bold text-text-primary text-center">
                {getGenderLabel(formData.gender)}
              </div>
            )}
          </div>

          {/* DOB Field */}
          <div className="space-y-2">
            <label className={`flex items-center gap-2 text-[11px] font-black uppercase tracking-[0.2em] text-text-muted ml-1 ${!isEditing ? 'justify-center' : ''}`}>
              <Calendar size={12} className="text-accent-blue" /> Date of Birth
            </label>
            {isEditing ? (
              <input 
                name="date_of_birth"
                type="date"
                value={formData.date_of_birth}
                onChange={handleChange}
                className="w-full bg-bg-secondary/50 border border-border-subtle text-text-primary rounded-2xl py-4 px-5 focus:outline-none focus:border-accent-blue focus:shadow-[var(--glow-blue)] transition-all font-bold color-scheme-dark"
              />
            ) : (
              <div className="py-4 px-5 bg-white/5 rounded-2xl border border-white/5 font-bold text-text-primary text-center">
                {formData.date_of_birth || 'Set your birthday...'}
              </div>
            )}
          </div>
        </div>

        {/* Bio Section */}
        <div className="space-y-2">
          <label className={`flex items-center gap-2 text-[11px] font-black uppercase tracking-[0.2em] text-text-muted ml-1 ${!isEditing ? 'justify-center' : ''}`}>
            Bio / Profile Description
          </label>
          {isEditing ? (
            <textarea 
              name="bio"
              value={formData.bio}
              onChange={handleChange}
              placeholder="Tell us a bit about your investment strategy..."
              className="w-full min-h-[100px] bg-bg-secondary/50 border border-border-subtle text-text-primary rounded-2xl py-4 px-5 focus:outline-none focus:border-accent-blue focus:shadow-[var(--glow-blue)] transition-all resize-none font-medium leading-relaxed"
            />
          ) : (
            <div className="py-4 px-6 bg-white/5 rounded-2xl border border-white/5 text-text-secondary leading-relaxed font-medium text-center">
              {formData.bio || "No profile biography provided yet."}
            </div>
          )}
        </div>

        {/* Action Footer - Centered Logout */}
        <div className="flex flex-col items-center gap-2 pt-0">
          <div className="flex items-center gap-6 w-full justify-center min-h-[32px]">
            {success && (
                <div className="flex items-center gap-2 text-accent-green font-bold animate-in fade-in slide-in-from-right-4">
                    <Check size={20} /> Profile Updated
                </div>
            )}
            
            {isEditing && (
                <button 
                  type="submit" 
                  disabled={loading}
                  className="btn-primary py-4 px-10 flex items-center gap-3 relative overflow-hidden group/save h-14"
                >
                  {loading ? (
                    <Loader2 className="animate-spin" size={20} />
                  ) : (
                    <><Save size={20} className="group-hover/save:scale-110 transition-transform" /> Save Profile</>
                  )}
                </button>
            )}
          </div>

          <button 
            type="button" 
            onClick={logout} 
            className="flex items-center gap-2 text-text-muted hover:text-accent-red font-black uppercase text-[12px] tracking-[0.2em] transition-all px-8 py-3 hover:bg-accent-red/10 rounded-full border border-white/5 hover:border-accent-red/20 hover:shadow-lg active:scale-95"
          >
            <LogOut size={18} /> Logout
          </button>
        </div>
      </form>
    </div>
  );
}
