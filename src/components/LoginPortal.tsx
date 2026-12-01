'use client';

import React, { useState } from 'react';
import { useCrimeStore, UserRole, getApiBaseUrl } from '@/app/store/useCrimeStore';
import { Lock, User, ShieldAlert, Eye, EyeOff, Radio } from 'lucide-react';

export default function LoginPortal() {
  const loginUser = useCrimeStore((state) => state.loginUser);
  const [badgeId, setBadgeId] = useState('');
  const [password, setPassword] = useState('');
  const [selectedRole, setSelectedRole] = useState<UserRole>('Investigator');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Fallback pre-seeded credentials map in case python backend is offline
  const fallbackUsers = [
    { badgeId: 'KGID-1001', name: 'Ramesh Swamy', role: 'Investigator' as UserRole, password: 'investigator' },
    { badgeId: 'KGID-1002', name: 'Sneha Patil', role: 'Analyst' as UserRole, password: 'analyst' },
    { badgeId: 'KGID-1003', name: 'ACP Manjunath', role: 'Supervisor' as UserRole, password: 'supervisor' },
    { badgeId: 'KGID-1004', name: 'DG Commissioner', role: 'Policymaker' as UserRole, password: 'policymaker' },
  ];

  // Helper to quickly autofill credentials for testing
  const autofillUser = (roleType: UserRole) => {
    const user = fallbackUsers.find(u => u.role === roleType);
    if (user) {
      setBadgeId(user.badgeId);
      setPassword(user.password);
      setSelectedRole(user.role);
      setError(null);
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      // 1. Attempt to authenticate against the Python FastAPI backend
      const response = await fetch(`${getApiBaseUrl()}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          badgeId: badgeId.trim(),
          password: password,
          role: selectedRole
        })
      });

      if (response.ok) {
        const user = await response.json();
        // Server issues a signed token; pass it through for authenticated API calls.
        // Role stored here is for display only; enforcement is server-side.
        loginUser(user.badgeId, user.role as UserRole, user.name, user.access_token ?? null);
        setIsLoading(false);
        return;
      } else {
        const errData = await response.json().catch(() => ({}));
        setError(errData.detail || "AUTHORIZATION DENIED: Invalid credentials or role clearance.");
        setIsLoading(false);
        return;
      }
    } catch (netError) {
      console.warn("FastAPI backend offline. Falling back to local credentials engine.", netError);
      
      // 2. Fallback validation logic
      const user = fallbackUsers.find(
        (u) => u.badgeId.toLowerCase() === badgeId.trim().toLowerCase() && 
               u.role === selectedRole && 
               u.password === password
      );

      if (user) {
        // Offline: no signed token available; server-side auth can't be reached.
        // Role-based masking still applies client-side; server enforcement is
        // inactive until the backend is reachable.
        loginUser(user.badgeId, user.role, user.name, null);
      } else {
        setError("AUTHORIZATION DENIED: Invalid Badge ID, password, or role clearance.");
      }
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-slate-100 px-4 relative">
      {/* Background Cyber Grid */}
      <div className="absolute inset-0 cyber-grid pointer-events-none opacity-40 z-0" />

      <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl p-8 shadow-xl relative z-10 backdrop-blur-md">
        
        {/* Portal Header */}
        <div className="text-center mb-8">
          <div className="inline-flex p-3 bg-sky-500/10 border border-sky-500/30 rounded-full mb-3">
            <Radio className="w-8 h-8 text-sky-600 animate-pulse" />
          </div>
          <h2 className="text-lg font-black uppercase tracking-widest text-slate-800">
            KAVACH Command Access
          </h2>
          <p className="text-[10px] text-slate-400 mt-1 uppercase tracking-wider font-semibold">
            Law Enforcement Portal Authentication
          </p>
        </div>

        {/* Access Form */}
        <form onSubmit={handleLoginSubmit} className="space-y-4">
          
          {/* Role / Clearance Level selector */}
          <div className="space-y-1.5">
            <label className="text-[9px] text-slate-400 uppercase tracking-widest font-bold">
              Access Clearance Level
            </label>
            <select
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value as UserRole)}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:border-sky-600 transition-all text-xs cursor-pointer shadow-sm"
            >
              <option value="Investigator">Clearance Level: Investigator</option>
              <option value="Analyst">Clearance Level: Analyst (PII Masked)</option>
              <option value="Supervisor">Clearance Level: Supervisor</option>
              <option value="Policymaker">Clearance Level: Policymaker</option>
            </select>
          </div>

          {/* Badge ID Input */}
          <div className="space-y-1.5">
            <label className="text-[9px] text-slate-400 uppercase tracking-widest font-bold">
              Officer Badge ID (KGID)
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                <User className="w-4 h-4" />
              </span>
              <input
                type="text"
                required
                value={badgeId}
                onChange={(e) => setBadgeId(e.target.value)}
                placeholder="e.g. KGID-1001"
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-700 placeholder-slate-400 focus:outline-none focus:border-sky-600 transition-all text-xs font-mono shadow-sm"
              />
            </div>
          </div>

          {/* Password Input */}
          <div className="space-y-1.5">
            <label className="text-[9px] text-slate-400 uppercase tracking-widest font-bold">
              Security Key / Password
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                <Lock className="w-4 h-4" />
              </span>
              <input
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-10 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-700 placeholder-slate-400 focus:outline-none focus:border-sky-600 transition-all text-xs font-mono shadow-sm"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-450 hover:text-slate-600 cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Error Banner */}
          {error && (
            <div className="bg-rose-50 border border-rose-100 text-rose-700 p-3 rounded-lg text-[10px] flex items-start gap-2 animate-pulse font-medium">
              <ShieldAlert className="w-4 h-4 mt-0.5 shrink-0 text-rose-600" />
              <span>{error}</span>
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 bg-sky-600 hover:bg-sky-500 text-white rounded-lg font-bold text-[10px] uppercase tracking-widest transition-all cursor-pointer border border-sky-600/30 shadow-md shadow-sky-500/10 flex items-center justify-center gap-2"
          >
            {isLoading ? "Validating Clearence..." : "Authorize Terminal Connection"}
          </button>
        </form>

        {/* Hackathon Fast-access seed account helper */}
        <div className="mt-6 border-t border-slate-200 pt-4 space-y-2">
          <span className="text-[9px] text-slate-400 uppercase tracking-widest font-bold block">
            Test Access Shortcuts (Fast Auto-fill)
          </span>
          <div className="grid grid-cols-2 gap-2 text-[10px]">
            <button
              onClick={() => autofillUser('Investigator')}
              className="py-2 px-2.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded text-slate-600 hover:text-slate-800 transition-all text-left font-mono cursor-pointer font-semibold shadow-sm"
            >
              Investigator
            </button>
            <button
              onClick={() => autofillUser('Analyst')}
              className="py-2 px-2.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded text-slate-600 hover:text-slate-800 transition-all text-left font-mono cursor-pointer font-semibold shadow-sm"
            >
              Analyst (Masked PII)
            </button>
            <button
              onClick={() => autofillUser('Supervisor')}
              className="py-2 px-2.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded text-slate-600 hover:text-slate-800 transition-all text-left font-mono cursor-pointer font-semibold shadow-sm"
            >
              Supervisor
            </button>
            <button
              onClick={() => autofillUser('Policymaker')}
              className="py-2 px-2.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded text-slate-600 hover:text-slate-800 transition-all text-left font-mono cursor-pointer font-semibold shadow-sm"
            >
              Policymaker
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
