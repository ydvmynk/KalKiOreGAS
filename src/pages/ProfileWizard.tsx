/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { MarksheetOCR } from "../components/MarksheetOCR";
import { STATES_AND_CITIES, STATES, CAREER_OPTIONS } from "../data";
import { ThemeToggle } from "../components/ThemeToggle";
import { Compass, BookOpen, User, CreditCard, ClipboardCheck, Award, Eye, ArrowLeft, ArrowRight, ShieldCheck, Sparkles, LogOut } from "lucide-react";

interface ProfileWizardProps {
  onNavigate: (page: string) => void;
}

export const ProfileWizard: React.FC<ProfileWizardProps> = ({ onNavigate }) => {
  const { user, profile, updateProfile, logout } = useAuth();
  const [currentStep, setCurrentStep] = useState<number>(0); // 0 is entry style, 1 to 5 are Sections A to E
  const [inputStyle, setInputStyle] = useState<"ocr" | "manual" | null>(null);

  // SECTION A: Academic DETAILS State
  const [qualification, setQualification] = useState<string>("12th");
  const [stream, setStream] = useState<"Science" | "Commerce" | "Arts" | "None">("Science");
  const [board, setBoard] = useState<"CBSE" | "ICSE" | "State Board" | "Other">("CBSE");
  const [percentage, setPercentage] = useState<number>(85);

  // SECTION B: CAREER INTERESTS State
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);
  const [workStyle, setWorkStyle] = useState<string>("Technical");

  // SECTION C: SCHOLARSHIP ELIGIBILITY State
  const [category, setCategory] = useState<"General" | "OBC" | "SC" | "ST" | "EWS">("General");
  const [annualIncome, setAnnualIncome] = useState<number>(350000);
  const [selectedState, setSelectedState] = useState<string>("Delhi");
  const [selectedCity, setSelectedCity] = useState<string>("");
  const [gender, setGender] = useState<"Male" | "Female" | "Other" | "">("Male");

  // SECTION D: EXAM PREFERENCES State
  const [preparingExams, setPreparingExams] = useState<string[]>([]);

  // SECTION E: GOALS State
  const [dreamCareer, setDreamCareer] = useState<string>("");
  const [collegeType, setCollegeType] = useState<string>("Government");
  const [shortTermGoal, setShortTermGoal] = useState<string>("");
  const [longTermGoal, setLongTermGoal] = useState<string>("");

  const [saving, setSaving] = useState<boolean>(false);
  const [errors, setErrors] = useState<string | null>(null);

  // Load existing profile details if any
  useEffect(() => {
    if (profile) {
      setQualification(profile.academic?.currentQualification || "12th");
      setStream(profile.academic?.stream || "Science");
      setBoard(profile.academic?.board || "CBSE");
      setPercentage(profile.academic?.percentage || 85);

      setSelectedInterests(profile.career?.interests || []);
      setWorkStyle(profile.career?.preferredWorkStyle || "Technical");

      setCategory(profile.scholarship?.category || "General");
      setAnnualIncome(profile.scholarship?.annualFamilyIncome || 350000);
      setSelectedState(profile.scholarship?.state || "Delhi");
      setSelectedCity(profile.scholarship?.city || "");
      setGender(profile.scholarship?.gender || "Male");

      setPreparingExams(profile.exams?.preparingExams || []);

      setDreamCareer(profile.goals?.dreamCareer || "");
      setCollegeType(profile.goals?.preferredCollegeType || "Government");
      setShortTermGoal(profile.goals?.shortTermGoal || "");
      setLongTermGoal(profile.goals?.longTermGoal || "");
      
      setInputStyle("manual");
      setCurrentStep(1); // Go straight to academically forms
    }
  }, [profile]);

  // Synchronize city listings when state loads
  useEffect(() => {
    const list = STATES_AND_CITIES[selectedState];
    if (list && list.length > 0) {
      if (!list.includes(selectedCity)) {
        setSelectedCity(list[0]);
      }
    } else {
      setSelectedCity("");
    }
  }, [selectedState]);

  // Enforce logical stream cleanups
  // E.g. If someone flips stream to Arts, filter out Medical/Engineering interests and exams!
  useEffect(() => {
    if (stream === "Arts" || stream === "Commerce") {
      // De-select Science specific items
      setSelectedInterests(prev => prev.filter(i => i !== "Medicine" && i !== "AI/ML" && i !== "Software Engineering" && i !== "Research"));
      setPreparingExams(prev => prev.filter(e => e !== "JEE" && e !== "NEET" && e !== "GATE"));
    }
  }, [stream]);

  const handleOcrData = (extractedPercentage: number, predictedBoard: string) => {
    setPercentage(extractedPercentage);
    if (["CBSE", "ICSE", "State Board", "Other"].includes(predictedBoard)) {
      setBoard(predictedBoard as any);
    }
    setInputStyle("manual"); // Move forward to form corrections step
    setCurrentStep(1);
  };

  const nextStep = () => {
    if (currentStep < 5) {
      setCurrentStep(prev => prev + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(prev => prev - 1);
    } else if (currentStep === 1) {
      setCurrentStep(0); // Go back to choice screen
      setInputStyle(null);
    }
  };

  const handleInterestToggle = (interest: string) => {
    if (selectedInterests.includes(interest)) {
      setSelectedInterests(prev => prev.filter(i => i !== interest));
    } else {
      setSelectedInterests(prev => [...prev, interest]);
    }
  };

  const handleExamToggle = (exam: string) => {
    if (preparingExams.includes(exam)) {
      setPreparingExams(prev => prev.filter(e => e !== exam));
    } else {
      setPreparingExams(prev => [...prev, exam]);
    }
  };

  const handleSubmitProfile = async () => {
    setSaving(true);
    setErrors(null);

    const fullPayload = {
      academic: {
        currentQualification: qualification,
        stream,
        board,
        percentage: Number(percentage)
      },
      career: {
        interests: selectedInterests,
        preferredWorkStyle: workStyle as any
      },
      scholarship: {
        category,
        annualFamilyIncome: Number(annualIncome),
        state: selectedState,
        city: selectedCity,
        gender: gender as any
      },
      exams: {
        preparingExams
      },
      goals: {
        dreamCareer,
        preferredCollegeType: collegeType as any,
        shortTermGoal,
        longTermGoal
      }
    };

    const success = await updateProfile(fullPayload);
    setSaving(false);

    if (success) {
      onNavigate("dashboard");
    } else {
      setErrors("Failed to submit profile. Please verify all selected items are complete.");
    }
  };

  const stepLabels = [
    "Academic Profiles",
    "Career Interests",
    "Scholarship Status",
    "Exam Schedules",
    "Future Milestones"
  ];

  return (
    <div id="profile_wizard_view" className="min-h-screen bg-stone-100 flex flex-col justify-between font-sans text-stone-800">
      
      {/* Mini wizard header */}
      <header className="border-b border-stone-200 bg-white px-6 py-4 sticky top-0 z-30 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Compass className="h-5 w-5 text-olive-800" />
          <span className="font-serif font-bold text-stone-900 text-sm tracking-tight">KalKiOre Profiling Hub</span>
        </div>
        <div className="flex items-center space-x-4">
          <ThemeToggle />
          <span className="text-xs text-stone-500 font-medium hidden sm:inline">Active User: <span className="font-semibold text-stone-700">{user?.fullName}</span></span>
          <button
            onClick={() => {
              logout();
              onNavigate("home");
            }}
            className="text-xs font-semibold px-3 py-1.5 border border-stone-200 rounded-xl hover:bg-stone-50 text-stone-600 flex items-center space-x-1 cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </header>

      <main className="flex-1 py-10 max-w-4xl w-full mx-auto px-6">
        
        {/* Choice Screen: OCR vs Manual Entry */}
        {currentStep === 0 && (
          <div className="space-y-8 animate-fade-in">
            <div className="text-center space-y-3">
              <h2 className="text-3xl font-serif font-bold text-stone-900 leading-tight">Welcome, {user?.fullName}!</h2>
              <p className="text-sm text-stone-500 max-w-xl mx-auto">
                Before exploring scholarships and custom career plans, calibrate your profile counseling credentials below.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
              {/* Box 1: OCR */}
              <button
                onClick={() => setInputStyle("ocr")}
                className={`p-8 border-2 rounded-3xl text-left transition duration-200 cursor-pointer relative ${
                  inputStyle === "ocr" ? "border-olive-800 bg-olive-100/50" : "border-stone-200 bg-white hover:border-olive-600"
                }`}
              >
                <div className="p-3 bg-olive-100 text-olive-800 rounded-2xl inline-block mb-4">
                  <Sparkles className="h-6 w-6" />
                </div>
                <h3 className="font-serif font-bold text-lg text-stone-900 mb-2">Extract Automatically (AI OCR)</h3>
                <p className="text-xs text-stone-500 leading-relaxed">
                  Upload an image of your score report card. Tesseract extracts qualification marks automatically to save pre-fill efforts.
                </p>
              </button>

              {/* Box 2: Manual */}
              <button
                onClick={() => {
                  setInputStyle("manual");
                  setCurrentStep(1);
                }}
                className={`p-8 border-2 rounded-3xl text-left transition duration-200 cursor-pointer ${
                  inputStyle === "manual" ? "border-olive-800 bg-olive-100/50" : "border-stone-200 bg-white hover:border-olive-600"
                }`}
              >
                <div className="p-3 bg-stone-100 text-stone-500 rounded-2xl inline-block mb-4">
                  <BookOpen className="h-6 w-6" />
                </div>
                <h3 className="font-serif font-bold text-lg text-stone-900 mb-2">Fill Manually (Traditional Form)</h3>
                <p className="text-xs text-stone-500 leading-relaxed">
                  Directly input your qualification stream, boards, and aggregate percentages inside the standard structured inputs.
                </p>
              </button>
            </div>

            {inputStyle === "ocr" && (
              <div className="pt-2">
                <MarksheetOCR
                  onOcrComplete={handleOcrData}
                  onCancel={() => setInputStyle(null)}
                />
              </div>
            )}
          </div>
        )}

        {/* Profiling Wizard Form Progress Step Blocks */}
        {currentStep > 0 && (
          <div className="bg-white border border-stone-200 rounded-3xl shadow-xs overflow-hidden">
            
            {/* Top Wizard Steps Status Track */}
            <div className="border-b border-stone-150 bg-stone-50 px-6 py-4 hidden md:flex items-center justify-between font-sans">
              {stepLabels.map((label, index) => {
                const stepNum = index + 1;
                const isCompleted = currentStep > stepNum;
                const isActive = currentStep === stepNum;
                return (
                  <div key={label} className="flex items-center space-x-2">
                    <span
                      className={`h-6 w-6 text-[10px] font-bold rounded-full flex items-center justify-center border ${
                        isCompleted
                          ? "bg-emerald-600 border-emerald-600 text-white"
                          : isActive
                          ? "bg-olive-800 border-olive-800 text-white"
                          : "bg-stone-100 border-stone-200 text-stone-400"
                      }`}
                    >
                      {stepNum}
                    </span>
                    <span className={`text-xs font-semibold ${isActive ? "text-stone-900" : "text-stone-400"}`}>
                      {label}
                    </span>
                    {index < stepLabels.length - 1 && <span className="text-stone-300 text-xs">/</span>}
                  </div>
                );
              })}
            </div>

            {/* Mobile Progress Bar */}
            <div className="md:hidden border-b border-stone-150 px-6 py-3 flex items-center justify-between bg-stone-50">
              <span className="text-xs font-semibold text-stone-600">Section {currentStep} of 5: {stepLabels[currentStep - 1]}</span>
              <span className="text-xs font-mono text-olive-800">{currentStep * 20}%</span>
            </div>

            {/* Wizard Main Content Container */}
            <div className="p-6 md:p-8 space-y-6">
              
              {errors && (
                <div className="p-3 bg-red-50 border border-red-200 text-red-800 text-xs rounded-lg">
                  {errors}
                </div>
              )}

              {/* SECTION 1: ACADEMIC DETAILS */}
              {currentStep === 1 && (
                <div className="space-y-5 animate-fade-in">
                  <div className="space-y-1">
                    <h3 className="text-lg font-bold font-serif text-stone-900 tracking-tight">SECTION A — Academic Details</h3>
                    <p className="text-xs text-stone-400 leading-normal">Confirm qualification state and actual terminal aggregate grades correctly.</p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-2">
                    <div>
                      <label className="block text-xs font-semibold text-stone-650 uppercase tracking-wider mb-1.5">
                        Current Qualification
                      </label>
                      <select
                        value={qualification}
                        onChange={(e) => setQualification(e.target.value)}
                        className="w-full bg-white border border-stone-200 rounded-xl px-3 py-2 text-sm text-stone-800 focus:border-olive-600"
                      >
                        <option value="10th">Class 10th</option>
                        <option value="12th">Class 12th / Sr. Secondary</option>
                        <option value="Diploma">Polytechnic Diploma</option>
                        <option value="Graduation">Under-Graduation</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-stone-655 uppercase tracking-wider mb-1.5">
                        Academic Stream
                      </label>
                      <select
                        value={stream}
                        onChange={(e) => setStream(e.target.value as any)}
                        className="w-full bg-white border border-stone-200 rounded-xl px-3 py-2 text-sm text-olive-800 font-semibold focus:border-olive-600"
                      >
                        <option value="Science">Science (Medical / Technical)</option>
                        <option value="Commerce">Commerce & Finance</option>
                        <option value="Arts">Humanities & Arts</option>
                        <option value="None">Vocational / General Degrees</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-stone-650 uppercase tracking-wider mb-1.5">
                        Education Board
                      </label>
                      <select
                        value={board}
                        onChange={(e) => setBoard(e.target.value as any)}
                        className="w-full bg-white border border-stone-200 rounded-xl px-3 py-2 text-sm text-stone-800 focus:border-olive-600"
                      >
                        <option value="CBSE">CBSE (Central Board)</option>
                        <option value="ICSE">ICSE/ISC</option>
                        <option value="State Board">State Board</option>
                        <option value="Other">Other / Regional</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-stone-650 uppercase tracking-wider mb-1.5">
                        Aggregate Marks Percentage (%)
                      </label>
                      <input
                        type="number"
                        min="30"
                        max="100"
                        step="0.1"
                        value={percentage}
                        onChange={(e) => setPercentage(parseFloat(e.target.value) || 0)}
                        className="w-full bg-white border border-stone-200 rounded-xl px-3 py-1.5 text-sm text-stone-850 font-bold font-mono focus:border-olive-600"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* SECTION 2: CAREER INTERESTS */}
              {currentStep === 2 && (
                <div className="space-y-5 animate-fade-in">
                  <div className="space-y-1">
                    <h3 className="text-lg font-bold font-serif text-stone-900 tracking-tight">SECTION B — Career Interest</h3>
                    <p className="text-xs text-stone-400 leading-normal">Configure what interests match your future motivation. The options listed comply strictly with your chosen stream: <span className="font-bold underline text-olive-800">{stream}</span>.</p>
                  </div>

                  <div className="space-y-3 pt-2">
                    <label className="block text-xs font-semibold text-stone-650 uppercase tracking-wider">
                      Specify Career Focuses <span className="text-stone-400 font-normal">Select matching areas</span>
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {CAREER_OPTIONS.map((option) => {
                        // STREAM LIMIT LOGIC:
                        // Be logical like if someone stream is arts how could you recommend them for medical
                        // Hide or disable medicine/engineering options if stream is Arts or Commerce!
                        const isCompatible = option.streams.includes(stream);
                        const isSelected = selectedInterests.includes(option.value);

                        return (
                          <div
                            key={option.value}
                            onClick={() => isCompatible && handleInterestToggle(option.value)}
                            className={`p-3 border rounded-xl flex items-start space-x-3 transition duration-155 ${
                              !isCompatible
                                ? "bg-stone-50 border-stone-100 opacity-40 cursor-not-allowed"
                                : isSelected
                                ? "border-olive-800 bg-olive-100/50 cursor-pointer"
                                : "border-stone-200 bg-white hover:border-stone-300 cursor-pointer"
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={isSelected}
                              disabled={!isCompatible}
                              readOnly
                              className="mt-1 accent-olive-800"
                            />
                            <div>
                              <p className={`text-xs font-semibold ${isSelected ? "text-olive-900 font-bold" : "text-stone-800"}`}>
                                {option.label}
                              </p>
                              {!isCompatible && (
                                <p className="text-[10px] text-red-500 font-medium">Requires Sci stream</p>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="pt-2">
                    <label className="block text-xs font-semibold text-stone-650 uppercase tracking-wider mb-2">
                      Preferred Work Style
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                      {["Technical", "Creative", "Analytical", "Social", "Leadership"].map((style) => (
                        <button
                          key={style}
                          type="button"
                          onClick={() => setWorkStyle(style)}
                          className={`py-2 text-xs font-bold rounded-xl border text-center transition cursor-pointer ${
                            workStyle === style
                              ? "border-olive-800 bg-olive-800 text-white"
                              : "border-stone-200 bg-white text-stone-700 hover:bg-stone-50"
                          }`}
                        >
                          {style}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* SECTION 3: SCHOLARSHIP ELIGIBILITY */}
              {currentStep === 3 && (
                <div className="space-y-5 animate-fade-in">
                  <div className="space-y-1">
                    <h3 className="text-lg font-bold font-serif text-stone-900 tracking-tight">SECTION C — Scholarship Eligibility</h3>
                    <p className="text-xs text-stone-400 leading-normal">These details verify matching public/private scholarship thresholds.</p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-2">
                    <div>
                      <label className="block text-xs font-semibold text-stone-650 uppercase tracking-wider mb-1.5">
                        Category Block
                      </label>
                      <select
                        value={category}
                        onChange={(e) => setCategory(e.target.value as any)}
                        className="w-full bg-white border border-stone-200 rounded-xl px-3 py-2 text-sm text-stone-800 focus:border-olive-600"
                      >
                        <option value="General">General (Unreserved)</option>
                        <option value="OBC">OBC (Other Backward Classes)</option>
                        <option value="SC">Scheduled Caste (SC)</option>
                        <option value="ST">Scheduled Tribe (ST)</option>
                        <option value="EWS">Economically Weaker Section (EWS)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-stone-655 uppercase tracking-wider mb-1.5">
                        Annual Family Income (INR)
                      </label>
                      <input
                        type="number"
                        value={annualIncome}
                        onChange={(e) => setAnnualIncome(Number(e.target.value) || 0)}
                        placeholder="e.g. 250000"
                        className="w-full bg-white border border-stone-200 rounded-xl px-3 py-1.5 text-sm text-stone-850 font-bold font-mono focus:border-olive-600"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-stone-650 uppercase tracking-wider mb-1.5">
                        Home State
                      </label>
                      <select
                        value={selectedState}
                        onChange={(e) => setSelectedState(e.target.value)}
                        className="w-full bg-white border border-stone-200 rounded-xl px-3 py-2 text-sm text-stone-800 focus:border-olive-600"
                      >
                        {STATES.map((st) => (
                          <option key={st} value={st}>{st}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-stone-650 uppercase tracking-wider mb-1.5">
                        Home City
                      </label>
                      <select
                        value={selectedCity}
                        onChange={(e) => setSelectedCity(e.target.value)}
                        className="w-full bg-white border border-stone-200 rounded-xl px-3 py-2 text-sm text-stone-800 focus:border-olive-600"
                      >
                        {(STATES_AND_CITIES[selectedState] || []).map((cty) => (
                          <option key={cty} value={cty}>{cty}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-stone-650 uppercase tracking-wider mb-1.5">
                        Gender
                      </label>
                      <select
                        value={gender}
                        onChange={(e) => setGender(e.target.value as any)}
                        className="w-full bg-white border border-stone-200 rounded-xl px-3 py-2 text-sm text-stone-800 focus:border-olive-600"
                      >
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                  </div>
                </div>
              )}

              {/* SECTION 4: EXAM PREFERENCES */}
              {currentStep === 4 && (
                <div className="space-y-5 animate-fade-in">
                  <div className="space-y-1">
                    <h3 className="text-lg font-bold font-serif text-stone-900 tracking-tight">SECTION D — Exam Preferences</h3>
                    <p className="text-xs text-stone-400 leading-normal">Which competitive examinations are you preparing for? Non-applicable scientific exams are logically locked based on stream: <span className="font-semibold text-olive-800">{stream}</span>.</p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                    {[
                      { key: "JEE", label: "JEE (Engineering)", restrict: "Science" },
                      { key: "NEET", label: "NEET (Medicinal)", restrict: "Science" },
                      { key: "CUET", label: "CUET (U.G. Central Univ)", restrict: "" },
                      { key: "CLAT", label: "CLAT (Law Entrance)", restrict: "" },
                      { key: "GATE", label: "GATE (Post-Grad Engineering)", restrict: "Science" },
                      { key: "CAT", label: "CAT (IIM Admissions)", restrict: "" },
                      { key: "UPSC", label: "Civil Services (UPSC)", restrict: "" },
                      { key: "SSC", label: "SSC (Govt Staff)", restrict: "" },
                      { key: "NDA", label: "NDA (National Defence)", restrict: "" },
                    ].map((examObj) => {
                      const isLocked = examObj.restrict !== "" && stream !== examObj.restrict;
                      const isSelected = preparingExams.includes(examObj.key);

                      return (
                        <div
                          key={examObj.key}
                          onClick={() => !isLocked && handleExamToggle(examObj.key)}
                          className={`p-4 border-2 rounded-2xl text-left transition duration-200 ${
                            isLocked
                              ? "bg-stone-50 border-stone-100 opacity-30 cursor-not-allowed"
                              : isSelected
                              ? "border-olive-800 bg-olive-100/60 cursor-pointer"
                              : "border-stone-200 bg-white hover:border-stone-300 cursor-pointer"
                          }`}
                        >
                          <h4 className="font-bold text-sm text-stone-900 mb-1">{examObj.key}</h4>
                          <p className="text-[10px] text-stone-400 leading-tight">{examObj.label}</p>
                          {isLocked && (
                            <span className="text-[9px] text-red-500 font-semibold mt-1 block">Locked (requires {examObj.restrict})</span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* SECTION 5: GOALS */}
              {currentStep === 5 && (
                <div className="space-y-5 animate-fade-in">
                  <div className="space-y-1">
                    <h3 className="text-lg font-bold font-serif text-stone-900 tracking-tight">SECTION E — Personal Career Goals</h3>
                    <p className="text-xs text-stone-400 leading-normal">Outline your long-term aspirations. These populate your interactive hierarchy diagram roadmap.</p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-2">
                    <div>
                      <label className="block text-xs font-semibold text-stone-655 uppercase tracking-wider mb-1.5">
                        Dream Career Sector / Designation
                      </label>
                      <input
                        type="text"
                        required
                        value={dreamCareer}
                        onChange={(e) => setDreamCareer(e.target.value)}
                        placeholder="e.g. AI Research Scientist, Corporate Lawyer, CA"
                        className="w-full bg-white border border-stone-200 rounded-xl px-3 py-2 text-sm text-stone-800 focus:border-olive-600"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-stone-650 uppercase tracking-wider mb-1.5">
                        Target Institution Category
                      </label>
                      <select
                        value={collegeType}
                        onChange={(e) => setCollegeType(e.target.value)}
                        className="w-full bg-white border border-stone-200 rounded-xl px-3 py-2 text-sm text-stone-800 focus:border-olive-600"
                      >
                        <option value="IIT">IITs / NITs</option>
                        <option value="Government">Central / State Government Universities</option>
                        <option value="Private">Top Tier Private Campuses</option>
                        <option value="Abroad">Foreign Universities (Abroad)</option>
                        <option value="Other">General Colleges</option>
                      </select>
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-stone-650 uppercase tracking-wider mb-1.5">
                        Short-term Objectives (Next 1-2 years)
                      </label>
                      <textarea
                        rows={2}
                        value={shortTermGoal}
                        onChange={(e) => setShortTermGoal(e.target.value)}
                        placeholder="e.g., Score above 95% in terminal board exam and master CA foundation logic patterns."
                        className="w-full bg-white border border-stone-200 rounded-xl px-3 py-2 text-sm text-stone-800 focus:border-olive-600"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-stone-655 uppercase tracking-wider mb-1.5">
                        Long-term Ambitions (Next 5+ years)
                      </label>
                      <textarea
                        rows={2}
                        value={longTermGoal}
                        onChange={(e) => setLongTermGoal(e.target.value)}
                        placeholder="e.g., Graduate from high-ranking National Law University and scale my corporate legal firm."
                        className="w-full bg-white border border-stone-200 rounded-xl px-3 py-2 text-sm text-stone-800 focus:border-olive-600"
                      />
                    </div>
                  </div>
                </div>
              )}

            </div>

            {/* Wizard Navigation Footer controls */}
            <div className="bg-stone-50 border-t border-stone-150 px-6 py-4 flex items-center justify-between">
              <button
                type="button"
                onClick={prevStep}
                className="px-4 py-2 border border-stone-250 text-stone-700 bg-white font-medium hover:bg-stone-100 rounded-xl text-xs flex items-center space-x-1.5 transition cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Previous Stage</span>
              </button>

              {currentStep < 5 ? (
                <button
                  type="button"
                  onClick={nextStep}
                  className="px-4 py-2 bg-olive-800 hover:bg-olive-900 text-white font-medium rounded-xl text-xs flex items-center space-x-1.5 transition cursor-pointer"
                >
                  <span>Continue</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleSubmitProfile}
                  disabled={saving}
                  className="px-6 py-2 bg-olive-800 hover:bg-olive-900 text-white font-semibold rounded-xl text-xs transition shadow-xs flex items-center space-x-1 cursor-pointer"
                >
                  <ShieldCheck className="h-4.5 w-4.5" />
                  <span>{saving ? "Compiling Counsel Settings..." : "Save details & Load Dashboard"}</span>
                </button>
              )}
            </div>

          </div>
        )}

      </main>

      <footer className="py-6 border-t border-stone-150 text-center text-xs text-slate-400 bg-white">
        <span>Pragmatic counseling profile powered securely by Google Gemini 1.5 Flash.</span>
      </footer>

    </div>
  );
};
