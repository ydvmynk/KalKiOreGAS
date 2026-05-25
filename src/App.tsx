/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { Home } from "./pages/Home";
import { Login } from "./pages/Login";
import { Signup } from "./pages/Signup";
import { ProfileWizard } from "./pages/ProfileWizard";
import { Dashboard } from "./pages/Dashboard";
import { CounsellingChat } from "./components/CounsellingChat";
import { Compass } from "lucide-react";

const NavigationController: React.FC = () => {
  const { user, loading } = useAuth();
  const [currentPage, setCurrentPage] = useState<string>("home");

  // Determine starting view based on state
  useEffect(() => {
    if (!loading) {
      if (user) {
        if (user.hasCompletedProfile) {
          setCurrentPage("dashboard");
        } else {
          setCurrentPage("profile");
        }
      } else {
        // Fallback to landings if no active tokens present
        if (["dashboard", "profile"].includes(currentPage)) {
          setCurrentPage("home");
        }
      }
    }
  }, [user, loading]);

  const handleNavigate = (page: string) => {
    setCurrentPage(page);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center space-y-3 font-sans">
        <Compass className="h-10 w-10 text-indigo-600 animate-spin" />
        <span className="text-sm font-semibold text-slate-500">Recalibrating student session tokens...</span>
      </div>
    );
  }

  return (
    <>
      {currentPage === "home" && <Home onNavigate={handleNavigate} user={user} />}
      {currentPage === "login" && <Login onNavigate={handleNavigate} />}
      {currentPage === "signup" && <Signup onNavigate={handleNavigate} />}
      {currentPage === "profile" && <ProfileWizard onNavigate={handleNavigate} />}
      {currentPage === "dashboard" && <Dashboard onNavigate={handleNavigate} />}

      {/* Globally mounted counseling bot on the profiling page */}
      {user && currentPage === "profile" && (
        <CounsellingChat />
      )}
    </>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <NavigationController />
    </AuthProvider>
  );
}
