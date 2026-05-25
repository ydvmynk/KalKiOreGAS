/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { Compass, AlertCircle, RefreshCw, KeyRound, Mail } from "lucide-react";
import { ThemeToggle } from "../components/ThemeToggle";

interface LoginProps {
  onNavigate: (page: string) => void;
}

export const Login: React.FC<LoginProps> = ({ onNavigate }) => {
  const { login, error, clearError } = useAuth();
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [uiError, setUiError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setUiError(null);
    clearError();

    if (!email.trim() || !password) {
      setUiError("Please fill in both email and password fields.");
      return;
    }

    setLoading(true);
    const success = await login(email, password);
    setLoading(false);

    if (success) {
      onNavigate("dashboard");
    }
  };

  return (
    <div id="login_view" className="min-h-screen bg-stone-100 flex items-center justify-center p-6 font-sans relative">
      <div className="absolute top-6 right-6">
        <ThemeToggle />
      </div>
      <div className="w-full max-w-md bg-white border border-stone-200 rounded-3xl p-8 shadow-sm space-y-6">
        
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex p-2.5 bg-olive-100 border border-stone-200 rounded-xl text-olive-800 mb-2 cursor-pointer" onClick={() => onNavigate("home")}>
            <Compass className="h-6 w-6" />
          </div>
          <h2 className="text-2xl font-serif font-bold text-stone-900 tracking-tight">Welcome Back</h2>
          <p className="text-xs text-stone-500">Log in to check eligibility engine parameters and chats</p>
        </div>

        {/* Global Error Banner */}
        {(error || uiError) && (
          <div className="p-3 bg-red-50 border border-red-150 rounded-lg text-red-800 text-xs flex items-center space-x-2 leading-relaxed">
            <AlertCircle className="h-4.5 w-4.5 text-red-600 shrink-0" />
            <span>{uiError || error}</span>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-stone-600 uppercase tracking-wider mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-stone-400">
                <Mail className="h-4 w-4" />
              </span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="email@students.in"
                className="w-full bg-white border border-stone-200 rounded-xl pl-9 pr-3.5 py-2 text-sm focus:outline-hidden focus:border-olive-600 text-stone-800"
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label className="block text-xs font-semibold text-stone-600 uppercase tracking-wider">
                Password
              </label>
            </div>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-stone-400">
                <KeyRound className="h-4 w-4" />
              </span>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-white border border-stone-200 rounded-xl pl-9 pr-3.5 py-2 text-sm focus:outline-hidden focus:border-olive-600 text-stone-800"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 bg-olive-800 hover:bg-olive-900 text-white font-medium rounded-xl text-sm transition font-sans flex items-center justify-center space-x-2 shadow-xs cursor-pointer"
          >
            {loading ? (
              <>
                <RefreshCw className="h-4 w-4 animate-spin" />
                <span>Authenticating...</span>
              </>
            ) : (
              <span>Sign In</span>
            )}
          </button>
        </form>

        {/* Form Footer links */}
        <div className="pt-4 border-t border-stone-150 text-center text-xs text-stone-500">
          <span>Not registered yet? </span>
          <button
            onClick={() => onNavigate("signup")}
            className="text-olive-800 hover:underline font-semibold cursor-pointer"
          >
            Create an account
          </button>
        </div>

      </div>
    </div>
  );
};
