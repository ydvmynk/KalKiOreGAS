/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { BookOpen, ShieldCheck, Sparkles, Wand2, Compass, Award, BrainCircuit, Landmark, Map, UserRound, GraduationCap, Trophy, Globe, ClipboardCheck, ArrowRight } from "lucide-react";
import { ThemeToggle } from "../components/ThemeToggle";

interface HomeProps {
  onNavigate: (page: string) => void;
  user: any;
}

export const Home: React.FC<HomeProps> = ({ onNavigate, user }) => {
  return (
    <div id="home_view" className="min-h-screen bg-stone-100 dark:bg-stone-950 flex flex-col justify-between text-stone-800 dark:text-stone-200 font-sans transition-colors duration-150">
      {/* Navigation Bar */}
      <header className="border-b border-stone-200 dark:border-stone-800 bg-white/90 dark:bg-stone-900/90 backdrop-blur-md sticky top-0 z-30 transition-colors">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          
          {/* Logo brand */}
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-indigo-600/10 text-indigo-600 dark:text-indigo-400 rounded-2xl flex items-center justify-center">
              <Compass className="h-6 w-6 animate-pulse" />
            </div>
            <div className="flex flex-col">
              <span className="font-sans font-bold text-lg text-stone-900 dark:text-white tracking-tight leading-none">EduGuide AI</span>
              <span className="font-sans text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 tracking-wider mt-0.5">KalKiOre</span>
            </div>
          </div>

          {/* Center Links as shown in screenshot */}
          <nav className="hidden md:flex items-center space-x-8">
            <a href="#home_view" className="text-sm font-semibold text-indigo-600 dark:text-indigo-400 transition hover:text-indigo-700">Home</a>
            <a href="#about" className="text-sm font-medium text-stone-550 dark:text-stone-400 transition hover:text-stone-900 dark:hover:text-stone-100">About</a>
            <a href="#features" className="text-sm font-medium text-stone-550 dark:text-stone-400 transition hover:text-stone-900 dark:hover:text-stone-100">Features</a>
            <a href="#how_it_works" className="text-sm font-medium text-stone-550 dark:text-stone-400 transition hover:text-stone-900 dark:hover:text-stone-100">How It Works</a>
            <a href="#contact" className="text-sm font-medium text-stone-550 dark:text-stone-400 transition hover:text-stone-900 dark:hover:text-stone-100">Contact</a>
          </nav>

          {/* Action buttons */}
          <div className="flex items-center space-x-4">
            <ThemeToggle />
            {user ? (
              <button
                id="btn_hero_dashboard"
                onClick={() => onNavigate(user.hasCompletedProfile ? "dashboard" : "profile")}
                className="text-xs font-bold px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl transition duration-150 shadow-sm active:scale-95 cursor-pointer"
              >
                Go to Dashboard
              </button>
            ) : (
              <>
                <button
                  id="btn_login_nav"
                  onClick={() => onNavigate("login")}
                  className="text-xs font-bold px-4 py-2.5 text-stone-700 dark:text-stone-300 hover:text-indigo-600 dark:hover:text-indigo-400 border border-stone-200 dark:border-stone-800 bg-transparent rounded-xl hover:bg-stone-50 transition cursor-pointer"
                >
                  Login
                </button>
                <button
                  id="btn_signup_nav"
                  onClick={() => onNavigate("signup")}
                  className="text-xs font-bold px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl transition duration-150 shadow-md hover:shadow-indigo-500/20 active:scale-95 cursor-pointer"
                >
                  Sign Up
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1">
        <section className="py-16 md:py-24 max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Left Column Text details */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* Pill Badge */}
            <div className="inline-flex items-center space-x-2 bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-900/55 rounded-full px-4 py-1.5 text-indigo-600 dark:text-indigo-400 text-xs font-semibold animate-fade-in">
              <Sparkles className="h-3.5 w-3.5" />
              <span>AI-Powered Guidance for Your Bright Future</span>
            </div>

            {/* Main Headlines */}
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-sans font-extrabold tracking-tight text-stone-900 dark:text-white leading-[1.10] flex flex-col space-y-1">
              <span>Your Career.</span>
              <span>Our Guidance.</span>
              <span className="bg-gradient-to-r from-indigo-600 via-indigo-500 to-purple-600 dark:from-indigo-400 dark:via-indigo-300 dark:to-purple-400 bg-clip-text text-transparent">
                Endless Possibilities.
              </span>
            </h1>

            {/* Sub description */}
            <p className="text-base sm:text-lg text-stone-500 dark:text-stone-400 max-w-xl leading-relaxed">
              Discover the right career path, find eligible entrance exams, and unlock scholarships – all with the power of AI.
            </p>

            {/* Action CTAS */}
            <div className="flex flex-col sm:flex-row items-center gap-4 pt-2">
              <button
                id="btn_hero_get_started"
                onClick={() => onNavigate(user ? (user.hasCompletedProfile ? "dashboard" : "profile") : "signup")}
                className="w-full sm:w-auto px-7 py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-sm transition duration-150 shadow-md hover:shadow-indigo-500/20 flex items-center justify-center space-x-2 cursor-pointer active:scale-95"
              >
                <span>Get Started</span>
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                id="btn_hero_learn_more"
                onClick={() => {
                  const el = document.getElementById("features");
                  el?.scrollIntoView({ behavior: "smooth" });
                }}
                className="w-full sm:w-auto px-7 py-3.5 bg-transparent border border-stone-250 dark:border-stone-850 hover:bg-stone-50 dark:hover:bg-stone-900 text-stone-705 dark:text-stone-300 font-bold rounded-xl text-sm transition cursor-pointer"
              >
                Learn More
              </button>
            </div>
          </div>

          {/* Right Column Graphic - Beautiful CSS-built student carrying a book with orbital glowing lines & floating icons */}
          <div className="lg:col-span-5 flex justify-center items-center relative py-12">
            
            {/* Background glowing blobs */}
            <div className="absolute w-72 h-72 bg-indigo-400/20 dark:bg-indigo-500/10 rounded-full filter blur-3xl animate-pulse"></div>
            
            {/* Main Interactive Orbit System */}
            <div className="relative w-80 h-80 flex items-center justify-center">
              
              {/* Outer orbit path */}
              <div className="absolute inset-0 border border-dashed border-indigo-200 dark:border-indigo-800/40 rounded-full animate-[spin_40s_linear_infinite]"></div>
              
              {/* Inner orbit path */}
              <div className="absolute inset-8 border border-dotted border-indigo-150 dark:border-indigo-800/20 rounded-full animate-[spin_20s_linear_infinite_reverse]"></div>

              {/* Central Premium Avatar frame portraying a student holding a book */}
              <div className="relative z-10 w-48 h-48 rounded-full border-4 border-white dark:border-stone-800 bg-indigo-50 dark:bg-stone-900 overflow-hidden flex items-end justify-center shadow-2xl">
                
                {/* Simulated cartoon student */}
                <div className="flex flex-col items-center">
                  
                  {/* Hair */}
                  <div className="h-20 w-24 bg-stone-800 dark:bg-stone-700 rounded-t-full relative -bottom-2 z-10">
                    <div className="absolute -top-1 left-2 h-4 w-6 bg-stone-800 dark:bg-stone-700 rotate-12 rounded-full"></div>
                    <div className="absolute -top-1 right-2 h-4 w-6 bg-stone-800 dark:bg-stone-700 -rotate-12 rounded-full"></div>
                  </div>

                  {/* Face */}
                  <div className="h-24 w-20 bg-amber-100 dark:bg-amber-150/90 rounded-b-3xl relative flex flex-col justify-end pb-4 items-center">
                    {/* Eyes */}
                    <div className="flex space-x-4 mb-2">
                      <div className="h-3 w-3 bg-stone-900 dark:bg-stone-800 rounded-full flex items-center justify-center">
                        <div className="h-1 w-1 bg-white rounded-full relative -top-0.5 -left-0.5"></div>
                      </div>
                      <div className="h-3 w-3 bg-stone-900 dark:bg-stone-800 rounded-full flex items-center justify-center">
                        <div className="h-1 w-1 bg-white rounded-full relative -top-0.5 -left-0.5"></div>
                      </div>
                    </div>
                    {/* Smile */}
                    <div className="h-2.5 w-6 border-b-2 border-stone-800/80 rounded-b-full"></div>
                  </div>

                  {/* Hoodie with jacket and shoulder bag */}
                  <div className="h-24 w-36 bg-indigo-600 dark:bg-indigo-500 rounded-t-3xl relative flex justify-center items-start pt-2">
                    {/* Yellow/Gold Book being held */}
                    <div className="absolute bottom-2 left-6 h-14 w-10 bg-amber-500 dark:bg-amber-600 border border-amber-400 rounded-md rotate-12 flex flex-col justify-between p-1 shadow-md">
                      <div className="h-1 bg-white/70 rounded-full"></div>
                      <div className="h-1 bg-white/70 rounded-full w-2/3"></div>
                      <div className="h-1 bg-white/70 rounded-full w-1/2"></div>
                    </div>
                    {/* Hand holding book */}
                    <div className="absolute bottom-2 left-10 h-4 w-4 bg-amber-100 rounded-full border border-stone-200"></div>
                  </div>

                </div>
              </div>

              {/* Interactive/Glow Orbital Floating Items */}
              {/* Item 1: Graduation Cap */}
              <div className="absolute top-0 left-12 p-2.5 bg-white dark:bg-stone-800 rounded-2xl border border-indigo-100 dark:border-stone-700 shadow-md hover:scale-110 transition duration-150 animate-bounce cursor-pointer [animation-delay:0.2s]">
                <GraduationCap className="h-5 w-5 text-indigo-500" />
              </div>

              {/* Item 2: Trophy */}
              <div className="absolute top-12 right-2 p-2.5 bg-white dark:bg-stone-800 rounded-2xl border border-indigo-100 dark:border-stone-700 shadow-md hover:scale-110 transition duration-150 animate-bounce cursor-pointer [animation-delay:0.8s]">
                <Trophy className="h-5 w-5 text-amber-500" />
              </div>

              {/* Item 3: Verified Check */}
              <div className="absolute bottom-16 left-0 p-2.5 bg-white dark:bg-stone-800 rounded-2xl border border-indigo-100 dark:border-stone-700 shadow-md hover:scale-110 transition duration-150 animate-bounce cursor-pointer">
                <ShieldCheck className="h-5 w-5 text-emerald-500" />
              </div>

              {/* Item 4: Document Checklist */}
              <div className="absolute bottom-8 right-6 p-2.5 bg-white dark:bg-stone-800 rounded-2xl border border-indigo-100 dark:border-stone-700 shadow-md hover:scale-110 transition duration-150 animate-bounce cursor-pointer [animation-delay:0.5s]">
                <ClipboardCheck className="h-5 w-5 text-sky-500" />
              </div>

              {/* Item 5: Globe Network */}
              <div className="absolute top-36 left-48 p-2.5 bg-indigo-50/100 dark:bg-stone-800 rounded-2xl border border-indigo-100 dark:border-stone-700 shadow-md hover:scale-110 transition duration-150 animate-bounce cursor-pointer [animation-delay:1.2s]">
                <Globe className="h-5 w-5 text-purple-500" />
              </div>

            </div>
          </div>
        </section>

        {/* Bento Board / Bottom Row (Cards 1, 2, 3, 4) */}
        <section id="features" className="py-20 bg-stone-50 dark:bg-stone-900/40 border-t border-stone-200 dark:border-stone-800 transition-colors">
          <div className="max-w-7xl mx-auto px-6">
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              
              {/* Bento Card 1 */}
              <div className="bg-white dark:bg-stone-900 border border-stone-150 dark:border-stone-800 rounded-3xl p-6 shadow-xs leading-relaxed space-y-4 hover:border-indigo-300 dark:hover:border-indigo-900 transition-colors duration-200">
                <div className="p-3 bg-indigo-600/10 text-indigo-600 dark:text-indigo-400 rounded-2xl inline-block">
                  <BrainCircuit className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="font-sans font-bold text-sm text-stone-900 dark:text-white uppercase tracking-wider">AI Career Guidance</h3>
                  <p className="text-xs text-stone-500 dark:text-stone-400 mt-2 leading-relaxed">
                    Personalized career recommendations powered by Gemini AI.
                  </p>
                </div>
              </div>

              {/* Bento Card 2 */}
              <div className="bg-white dark:bg-stone-900 border border-stone-150 dark:border-stone-800 rounded-3xl p-6 shadow-xs leading-relaxed space-y-4 hover:border-indigo-300 dark:hover:border-indigo-900 transition-colors duration-200">
                <div className="p-3 bg-indigo-600/10 text-indigo-600 dark:text-indigo-400 rounded-2xl inline-block">
                  <Wand2 className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="font-sans font-bold text-sm text-stone-900 dark:text-white uppercase tracking-wider">Smart Exam Finder</h3>
                  <p className="text-xs text-stone-500 dark:text-stone-400 mt-2 leading-relaxed">
                    Discover entrance exams you're eligible for based on stream.
                  </p>
                </div>
              </div>

              {/* Bento Card 3 */}
              <div className="bg-white dark:bg-stone-900 border border-stone-150 dark:border-stone-800 rounded-3xl p-6 shadow-xs leading-relaxed space-y-4 hover:border-indigo-300 dark:hover:border-indigo-900 transition-colors duration-200">
                <div className="p-3 bg-indigo-600/10 text-indigo-600 dark:text-indigo-400 rounded-2xl inline-block">
                  <Landmark className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="font-sans font-bold text-sm text-stone-900 dark:text-white uppercase tracking-wider">Scholarship Matching</h3>
                  <p className="text-xs text-stone-500 dark:text-stone-400 mt-2 leading-relaxed">
                    Find and save scholarships that match your dynamic academic profile.
                  </p>
                </div>
              </div>

              {/* Bento Card 4 */}
              <div className="bg-white dark:bg-stone-900 border border-stone-150 dark:border-stone-800 rounded-3xl p-6 shadow-xs leading-relaxed space-y-4 hover:border-indigo-300 dark:hover:border-indigo-900 transition-colors duration-200">
                <div className="p-3 bg-indigo-600/10 text-indigo-600 dark:text-indigo-400 rounded-2xl inline-block">
                  <Map className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="font-sans font-bold text-sm text-stone-900 dark:text-white uppercase tracking-wider">Personalized Roadmap</h3>
                  <p className="text-xs text-stone-500 dark:text-stone-400 mt-2 leading-relaxed">
                    Get a step-by-step roadmap with advisor actions for your future.
                  </p>
                </div>
              </div>

            </div>

          </div>
        </section>

        {/* About section */}
        <section id="about" className="py-20 max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <h2 className="text-3xl font-bold text-stone-900 dark:text-white tracking-tight">Logical Academic Steering</h2>
              <p className="text-sm text-stone-500 dark:text-stone-400 leading-relaxed">
                Traditional counseling tools are riddled with form fatigue, requesting detailed inputs immediately on day one. KalKiOre utilizes progressive profiling to fetch and digest relevant details dynamically when they offer high-value.
              </p>
              <div className="space-y-4">
                <div className="flex items-start space-x-3">
                  <div className="p-2 bg-indigo-50 dark:bg-stone-900 text-indigo-600 dark:text-indigo-400 rounded-xl">
                    <UserRound className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-stone-900 dark:text-white">Minimalist Onboarding Wizard</h4>
                    <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">A clean multi-step profiling layout, supporting Tesseract.js mark-sheet scanning.</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="p-2 bg-indigo-50 dark:bg-stone-900 text-indigo-600 dark:text-indigo-400 rounded-xl">
                    <ShieldCheck className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-stone-900 dark:text-white">Logical Steered Filters</h4>
                    <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">Never view inappropriate exams. Arts/Commerce students are blocked from medical courses to minimize frustration.</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-820 rounded-3xl p-8 shadow-md">
              <span className="text-[10px] uppercase font-bold text-indigo-600 dark:text-indigo-400 tracking-wider font-mono">Expert Advisor Counsel</span>
              <p className="italic text-stone-605 dark:text-stone-400 text-sm leading-relaxed mt-4">
                "EduGuide KalKiOre is perfect for students navigating entrance exams and scholarship guidelines. The real-time interactive roadmap lets them organize preparation stages, download PDF handouts, and chat directly with AI."
              </p>
              <div className="flex items-center space-x-3 mt-6">
                <div className="h-10 w-10 bg-indigo-600 text-white font-bold rounded-full flex items-center justify-center text-xs">
                  SM
                </div>
                <div>
                  <h5 className="text-xs font-bold text-stone-900 dark:text-white">Smaraki Mohanty</h5>
                  <p className="text-[10px] text-stone-400">Delhi University Advisor</p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer id="contact" className="border-t border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 py-8 text-center text-xs text-stone-400 dark:text-stone-500 px-6 transition-colors font-sans">
        <p>© 2026 EduGuide AI — KalKiOre. Designed for professional academic counsel and scholarship navigation.</p>
      </footer>
    </div>
  );
};

