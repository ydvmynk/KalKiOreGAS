/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import { useAuth } from "../context/AuthContext";
import { getRecommendedExams, getRecommendedScholarships, CAREER_OPTIONS } from "../data";
import { Scholarship, EntranceExam, ChatMessage } from "../types";
import { jsPDF } from "jspdf";
import { ThemeToggle } from "../components/ThemeToggle";
import {
  Compass,
  User,
  GraduationCap,
  Calendar,
  AlertCircle,
  FileDown,
  Bookmark,
  BookmarkCheck,
  ChevronRight,
  Sparkles,
  Camera,
  Activity,
  Globe,
  ListCollapse,
  BadgeCheck,
  HelpCircle,
  Target,
  Bell,
  BellRing,
  MessageSquare,
  Settings,
  LogOut,
  Send,
  Bot,
  Layers,
  Sparkle,
  Search
} from "lucide-react";

const getExamTargetDate = (examId: string, stream: string): Date => {
  const streamUpper = (stream || "Science").toUpperCase();
  const currentYear = 2026;
  
  switch (examId) {
    case "jee":
      // JEE Advanced is mid-June
      return new Date("2026-06-14T09:00:00");
    case "neet":
      // NEET UG is usually first weekend of May, set to 2027
      return new Date("2027-05-02T10:00:00");
    case "cuet":
      // CUET dates vary slightly by stream choices
      if (streamUpper.includes("SCIENCE") || streamUpper === "SCIENCE") {
        return new Date("2027-05-18T09:00:00");
      } else if (streamUpper.includes("COMMERCE") || streamUpper === "COMMERCE") {
        return new Date("2027-05-22T09:00:00");
      } else if (streamUpper.includes("ARTS") || streamUpper === "ARTS") {
        return new Date("2027-05-25T09:00:00");
      } else {
        return new Date("2027-05-20T09:00:00");
      }
    case "clat":
      // CLAT matches early December
      if (streamUpper.includes("SCIENCE")) {
        return new Date("2026-12-06T10:00:00");
      } else {
        return new Date("2026-12-13T10:00:00");
      }
    case "gate":
      return new Date("2027-02-06T09:30:00");
    case "cat":
      if (streamUpper.includes("COMMERCE")) {
        return new Date("2026-11-22T08:30:00");
      } else {
        return new Date("2026-11-29T08:30:00");
      }
    case "upsc":
      return new Date("2026-09-18T09:00:00"); // Mains exam
    case "ssc":
      return new Date("2026-08-15T10:00:00");
    case "nda":
      if (streamUpper.includes("SCIENCE")) {
        return new Date("2026-09-06T09:00:00"); // Combined Navy/Airforce Stream Phase
      } else {
        return new Date("2026-09-13T09:00:00"); // Army Stream Phase
      }
    default:
      return new Date("2026-12-31T23:59:59");
  }
};

const ExamDeadline: React.FC<{ examId: string; userStream: string }> = ({ examId, userStream }) => {
  const target = getExamTargetDate(examId, userStream);
  const now = new Date();
  
  // Keep push target to next cycle year if they pass the relative browser datetime
  while (target.getTime() <= now.getTime()) {
    target.setFullYear(target.getFullYear() + 1);
  }

  const formattedDate = target.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric"
  });

  return (
    <div className="flex flex-col items-end text-xs font-semibold leading-tight text-right">
      <span className="text-[8px] uppercase font-bold text-stone-400 dark:text-stone-500 tracking-wider">Exam Deadline</span>
      <span className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 font-mono mt-0.5 whitespace-nowrap">
        {formattedDate}
      </span>
    </div>
  );
};

interface DashboardProps {
  onNavigate: (page: string) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ onNavigate }) => {
  const { user, profile, token, logout, updateProfilePhoto } = useAuth();

  // Sidebar Tab controller state: 'dashboard' | 'counselor' | 'exams' | 'scholarships' | 'saved' | 'roadmap' | 'profile' | 'settings'
  const [activeTab, setActiveTab] = useState<string>("dashboard");

  // Bookmarking state
  const [savedScholarships, setSavedScholarships] = useState<string[]>([]);
  // Active 'Remind Me' target exam indicators state
  const [remindedExams, setRemindedExams] = useState<string[]>([]);
  // Beautiful animated toast alerts
  const [toast, setToast] = useState<{ message: string; show: boolean } | null>(null);

  // Recommended listings
  const [exams, setExams] = useState<EntranceExam[]>([]);
  const [scholarships, setScholarships] = useState<Scholarship[]>([]);

  // Filtering & Sorting for Scholarships tab
  const [filterCategory, setFilterCategory] = useState<string>("all");
  const [sortBy, setSortBy] = useState<string>("relevance");

  // Global keyword search query state
  const [searchQuery, setSearchQuery] = useState<string>("");

  // Selected listings for modal detail view
  const [selectedExam, setSelectedExam] = useState<EntranceExam | null>(null);
  const [selectedScholarship, setSelectedScholarship] = useState<Scholarship | null>(null);

  // Dynamic AI Roadmap state
  const [roadmap, setRoadmap] = useState<any>(null);
  const [loadingRoadmap, setLoadingRoadmap] = useState<boolean>(false);
  const [selectedRoadmapStep, setSelectedRoadmapStep] = useState<any>(null);

  // Photo Uploader
  const [uploadingPhoto, setUploadingPhoto] = useState<boolean>(false);

  // Counselling Chat integrated state
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      sender: "bot",
      text: `Hello ${user?.fullName?.split(" ")[0] || "there"}! I am your AI Career Counselor. I've analyzed your profile (${profile?.academic?.stream || "General"} stream, with a score of ${profile?.academic?.percentage || "N/A"}%). Ask me any questions about exam syllabus, cutoff scores, or college applications!`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [chatInput, setChatInput] = useState<string>("");
  const [chatTyping, setChatTyping] = useState<boolean>(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Auto scroll chat to bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages, chatTyping]);

  // Load recommendations and cached bookmarks on mount
  useEffect(() => {
    if (profile) {
      setExams(getRecommendedExams(profile));
      setScholarships(getRecommendedScholarships(profile));
    }
    
    const saved = localStorage.getItem(`edu_bookmarks_${user?.id}`);
    if (saved) {
      setSavedScholarships(JSON.parse(saved));
    }

    const savedReminders = localStorage.getItem(`edu_exam_reminders_${user?.id}`);
    if (savedReminders) {
      setRemindedExams(JSON.parse(savedReminders));
    }

    fetchCampaignRoadmap();
  }, [profile, user]);

  // Handle toast notification auto-hide countdown
  useEffect(() => {
    if (toast?.show) {
      const timer = setTimeout(() => {
        setToast((prev) => (prev ? { ...prev, show: false } : null));
      }, 3500);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  // Request Custom AI Roadmap from Server powered by Gemini
  const fetchCampaignRoadmap = async () => {
    if (!token) return;
    setLoadingRoadmap(true);
    try {
      const res = await fetch("/api/gemini/roadmap", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        }
      });
      const data = await res.json();
      if (res.ok && data.stages) {
        setRoadmap(data);
        if (data.stages.length > 0) {
          setSelectedRoadmapStep(data.stages[0]);
        }
      }
    } catch (err) {
      console.error("Failed to load custom roadmap", err);
    } finally {
      setLoadingRoadmap(false);
    }
  };

  // Toggle Scholarship stars
  const handleBookmarkToggle = (schId: string) => {
    let updated = [...savedScholarships];
    const isSaved = updated.includes(schId);
    if (isSaved) {
      updated = updated.filter(id => id !== schId);
      setToast({
        message: `Removed scholarship from bookmarks.`,
        show: true
      });
    } else {
      updated.push(schId);
      setToast({
        message: `Scholarship saved to your bookmarks!`,
        show: true
      });
    }
    setSavedScholarships(updated);
    localStorage.setItem(`edu_bookmarks_${user?.id}`, JSON.stringify(updated));
  };

  // Toggle active notifications alert reminder on given exam card
  const handleToggleReminder = (examId: string, examName: string) => {
    let updated = [...remindedExams];
    const isReminded = updated.includes(examId);
    if (isReminded) {
      updated = updated.filter((id) => id !== examId);
      setToast({
        message: `Reminder deactivated for ${examName}.`,
        show: true
      });
    } else {
      updated.push(examId);
      setToast({
        message: `Reminder active! You will get notifications for ${examName}.`,
        show: true
      });
    }
    setRemindedExams(updated);
    localStorage.setItem(`edu_exam_reminders_${user?.id}`, JSON.stringify(updated));
  };

  // Profile image upload base64 converter
  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selected = e.target.files[0];
      if (selected.size > 2 * 1024 * 1024) {
        alert("Photo exceeds 2MB limit. Please upload a smaller image.");
        return;
      }
      setUploadingPhoto(true);
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64 = reader.result as string;
        await updateProfilePhoto(base64);
        setUploadingPhoto(false);
        setToast({
          message: "Profile image upgraded successfully!",
          show: true
        });
      };
      reader.readAsDataURL(selected);
    }
  };

  // Handle Counselor integrated message delivery
  const handleSendChatMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || !token) return;

    const queryText = chatInput;
    setChatInput("");

    const newMsg: ChatMessage = {
      id: crypto.randomUUID(),
      sender: "user",
      text: queryText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setChatMessages(prev => [...prev, newMsg]);
    setChatTyping(true);

    try {
      const chatHistory = chatMessages
        .filter(m => m.id !== "welcome")
        .slice(-8);

      const response = await fetch("/api/gemini/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          message: queryText,
          history: chatHistory
        })
      });

      const data = await response.json();
      setChatTyping(false);

      if (response.ok && data.reply) {
        setChatMessages(prev => [...prev, {
          id: crypto.randomUUID(),
          sender: "bot",
          text: data.reply,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }]);
      } else {
        setChatMessages(prev => [...prev, {
          id: crypto.randomUUID(),
          sender: "bot",
          text: data.error || "Unable to reach counseling services. Try expressing details directly.",
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }]);
      }
    } catch (err) {
      setChatTyping(false);
      setChatMessages(prev => [...prev, {
        id: crypto.randomUUID(),
        sender: "bot",
        text: "The server links lagged. Please reload and express guidance parameters.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);
    }
  };

  // Build structure professional PDF document
  const handleExportPDF = () => {
    if (!profile) return;

    const doc = new jsPDF();
    const primaryColor = "#4F46E5"; // Indigo Theme Primary
    const textColor = "#1F2937";

    // Draw header blocks
    doc.setFillColor(79, 70, 229); // Violet color
    doc.rect(0, 0, 210, 40, "F");

    doc.setFont("Helvetica", "bold");
    doc.setFontSize(22);
    doc.setTextColor(255, 255, 255);
    doc.text("KalKiOre Academic Roadmap Report", 20, 26);

    doc.setFontSize(9);
    doc.setTextColor(240, 240, 255);
    doc.text(`A personalized pathways checklist and action worksheet structured for ${user?.fullName}`, 20, 33);

    // Section 1: User details
    doc.setFontSize(14);
    doc.setTextColor(79, 70, 229);
    doc.text("1. Student Academic Profile Snapshot", 25, 55);

    doc.setDrawColor(229, 231, 235);
    doc.line(25, 58, 185, 58);

    doc.setFont("Helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(31, 41, 55);

    let yOffset = 66;
    doc.text(`Full Name:  ${user?.fullName}`, 25, yOffset);
    doc.text(`Mobile:     ${user?.mobileNumber || "Not provided"}`, 110, yOffset);
    yOffset += 8;
    doc.text(`Stream:     ${profile.academic.stream} (Qualification: ${profile.academic.currentQualification})`, 25, yOffset);
    doc.text(`Average:    ${profile.academic.percentage}% (Board: ${profile.academic.board})`, 110, yOffset);
    yOffset += 8;
    doc.text(`Category:   ${profile.scholarship.category}`, 25, yOffset);
    doc.text(`Income:     INR ${profile.scholarship.annualFamilyIncome.toLocaleString()}`, 110, yOffset);
    yOffset += 8;
    doc.text(`State/City: ${profile.scholarship.state}, ${profile.scholarship.city}`, 25, yOffset);
    doc.text(`Aspiration: ${profile.goals.dreamCareer || "Consult counseling desk"}`, 110, yOffset);

    // Section 2: Recommended Exams
    yOffset += 18;
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(14);
    doc.setTextColor(79, 70, 229);
    doc.text("2. Stream-Aligned Suggested Entrance Exams", 25, yOffset);
    doc.line(25, yOffset + 3, 185, yOffset + 3);
    yOffset += 10;

    doc.setFont("Helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(31, 41, 55);

    if (exams.length > 0) {
      exams.forEach((ex, idx) => {
        if (yOffset > 270) { doc.addPage(); yOffset = 25; }
        doc.setFont("Helvetica", "bold");
        doc.text(`${idx + 1}. ${ex.name} (${ex.fullTitle})`, 25, yOffset);
        doc.setFont("Helvetica", "normal");
        doc.setFontSize(9);
        doc.text(`Schedules: ${ex.date} | Official: ${ex.website}`, 30, yOffset + 5);
        yOffset += 12;
      });
    } else {
      doc.text("No matching exams for current qualification parameters.", 25, yOffset);
      yOffset += 8;
    }

    // Section 3: Strategic Roadmap
    yOffset += 8;
    if (yOffset > 250) { doc.addPage(); yOffset = 25; }
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(14);
    doc.setTextColor(79, 70, 229);
    doc.text("3. Sequential Development Roadmap", 25, yOffset);
    doc.line(25, yOffset + 3, 185, yOffset + 3);
    yOffset += 10;

    if (roadmap && roadmap.stages) {
      roadmap.stages.forEach((stg: any) => {
        if (yOffset > 250) { doc.addPage(); yOffset = 25; }
        doc.setFont("Helvetica", "bold");
        doc.setFontSize(10.5);
        doc.setTextColor(31, 41, 55);
        doc.text(`Phase ${stg.id}: ${stg.title} (Duration: ${stg.duration})`, 25, yOffset);
        yOffset += 5;

        doc.setFont("Helvetica", "normal");
        doc.setFontSize(9.5);
        doc.setTextColor(75, 85, 99);
        doc.text(`Focus: ${stg.description}`, 28, yOffset);
        yOffset += 5;

        doc.setFont("Helvetica", "bold");
        doc.setFontSize(8.5);
        doc.setTextColor(79, 70, 229);
        doc.text("Key Milestones Checklist:", 32, yOffset);
        yOffset += 4.5;

        doc.setFont("Helvetica", "normal");
        doc.setTextColor(75, 85, 99);
        stg.milestones.forEach((mile: string) => {
          doc.text(`- ${mile}`, 35, yOffset);
          yOffset += 4;
        });
        
        doc.setFont("Helvetica", "oblique");
        doc.setTextColor(17, 24, 39);
        doc.text(`Advisor Note: "${stg.counselorTips}"`, 32, yOffset);
        yOffset += 8;
      });
    } else {
      doc.setFont("Helvetica", "normal");
      doc.text("No active roadmap nodes calculated. Visit KalKiOre portal.", 25, yOffset);
    }

    doc.save(`KalKiOre_Roadmap_${user?.fullName.replace(/\s+/g, "_")}.pdf`);
  };

  // Filter scholarships based on picking option
  const filteredScholarships = scholarships.filter(sch => {
    if (filterCategory === "all") return true;
    if (filterCategory === "merit") {
      return sch.description.toLowerCase().includes("merit") || sch.title.toLowerCase().includes("merit") || sch.eligibility.toLowerCase().includes("merit") || sch.title.toLowerCase().includes("inspire");
    }
    if (filterCategory === "minority") {
      return sch.eligibility.toLowerCase().includes("minority") || sch.title.toLowerCase().includes("minority");
    }
    if (filterCategory === "girl") {
      return sch.eligibility.toLowerCase().includes("female") || sch.eligibility.toLowerCase().includes("girl") || sch.title.toLowerCase().includes("pragati");
    }
    return true;
  });

  const filteredExamsForSearch = exams.filter(ex => {
    if (!searchQuery.trim()) return true;
    const query = searchQuery.toLowerCase();
    return (
      ex.name.toLowerCase().includes(query) ||
      ex.fullTitle.toLowerCase().includes(query) ||
      ex.category.toLowerCase().includes(query) ||
      ex.stream.toLowerCase().includes(query) ||
      ex.eligibility.toLowerCase().includes(query) ||
      (ex.syllabus && ex.syllabus.some(s => s.toLowerCase().includes(query)))
    );
  });

  const filteredScholarshipsForSearch = filteredScholarships.filter(sch => {
    if (!searchQuery.trim()) return true;
    const query = searchQuery.toLowerCase();
    return (
      sch.title.toLowerCase().includes(query) ||
      sch.provider.toLowerCase().includes(query) ||
      sch.description.toLowerCase().includes(query) ||
      sch.amount.toLowerCase().includes(query) ||
      sch.eligibility.toLowerCase().includes(query)
    );
  });

  return (
    <div id="dashboard_view_container" className="min-h-screen bg-stone-50 dark:bg-stone-950 flex transition-colors duration-150 font-sans text-stone-800 dark:text-stone-100">
      
      {/* 1. LEFT SIDEBAR PANEL (as shown in standard professional dashboard layouts) */}
      <aside className="w-64 bg-white dark:bg-stone-900 border-r border-stone-200 dark:border-stone-800 flex flex-col justify-between shrink-0 h-screen sticky top-0 transition-colors">
        <div>
          {/* Brand header */}
          <div className="p-6 border-b border-stone-100 dark:border-stone-800 flex items-center space-x-3">
            <div className="p-2 bg-indigo-600 rounded-xl text-white">
              <Compass className="h-5 w-5" />
            </div>
            <div className="flex flex-col">
              <span className="font-sans font-bold text-sm text-stone-900 dark:text-white leading-none">EduGuide AI</span>
              <span className="text-[10px] font-semibold text-indigo-600 dark:text-indigo-400 tracking-wider mt-1">KalKiOre</span>
            </div>
          </div>

          {/* Tab Navigation Menu */}
          <nav className="p-4 space-y-1.5 flex-1">
            <button
              onClick={() => setActiveTab("dashboard")}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-xs font-semibold tracking-wide transition-all ${
                activeTab === "dashboard"
                  ? "bg-indigo-50 dark:bg-indigo-950/45 text-indigo-600 dark:text-indigo-400 border-l-4 border-indigo-600"
                  : "text-stone-500 dark:text-stone-400 hover:bg-stone-50 dark:hover:bg-stone-850 hover:text-stone-900 dark:hover:text-stone-200"
              }`}
            >
              <Activity className="h-4.5 w-4.5" />
              <span>Dashboard</span>
            </button>

            <button
              onClick={() => setActiveTab("counselor")}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-xs font-semibold tracking-wide transition-all ${
                activeTab === "counselor"
                  ? "bg-indigo-50 dark:bg-indigo-950/45 text-indigo-600 dark:text-indigo-400 border-l-4 border-indigo-600"
                  : "text-stone-500 dark:text-stone-400 hover:bg-stone-50 dark:hover:bg-stone-850 hover:text-stone-900 dark:hover:text-stone-200"
              }`}
            >
              <MessageSquare className="h-4.5 w-4.5" />
              <span>AI Counselor</span>
            </button>

            <button
              onClick={() => setActiveTab("exams")}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-xs font-semibold tracking-wide transition-all ${
                activeTab === "exams"
                  ? "bg-indigo-50 dark:bg-indigo-950/45 text-indigo-600 dark:text-indigo-400 border-l-4 border-indigo-600"
                  : "text-stone-500 dark:text-stone-400 hover:bg-stone-50 dark:hover:bg-stone-850 hover:text-stone-900 dark:hover:text-stone-200"
              }`}
            >
              <Calendar className="h-4.5 w-4.5" />
              <span>Exams</span>
            </button>

            <button
              onClick={() => setActiveTab("scholarships")}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-xs font-semibold tracking-wide transition-all ${
                activeTab === "scholarships"
                  ? "bg-indigo-50 dark:bg-indigo-950/45 text-indigo-600 dark:text-indigo-400 border-l-4 border-indigo-600"
                  : "text-stone-500 dark:text-stone-400 hover:bg-stone-50 dark:hover:bg-stone-850 hover:text-stone-900 dark:hover:text-stone-200"
              }`}
            >
              <GraduationCap className="h-4.5 w-4.5" />
              <span>Scholarships</span>
            </button>

            <button
              onClick={() => setActiveTab("saved")}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-xs font-semibold tracking-wide transition-all ${
                activeTab === "saved"
                  ? "bg-indigo-50 dark:bg-indigo-950/45 text-indigo-600 dark:text-indigo-400 border-l-4 border-indigo-600"
                  : "text-stone-500 dark:text-stone-400 hover:bg-stone-50 dark:hover:bg-stone-850 hover:text-stone-900 dark:hover:text-stone-200"
              }`}
            >
              <Bookmark className="h-4.5 w-4.5" />
              <span>Saved Items</span>
            </button>

            <button
              onClick={() => setActiveTab("roadmap")}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-xs font-semibold tracking-wide transition-all ${
                activeTab === "roadmap"
                  ? "bg-indigo-50 dark:bg-indigo-950/45 text-indigo-600 dark:text-indigo-400 border-l-4 border-indigo-600"
                  : "text-stone-500 dark:text-stone-400 hover:bg-stone-50 dark:hover:bg-stone-850 hover:text-stone-900 dark:hover:text-stone-200"
              }`}
            >
              <Layers className="h-4.5 w-4.5" />
              <span>Roadmap</span>
            </button>

            <button
              onClick={() => setActiveTab("profile")}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-xs font-semibold tracking-wide transition-all ${
                activeTab === "profile"
                  ? "bg-indigo-50 dark:bg-indigo-950/45 text-indigo-600 dark:text-indigo-400 border-l-4 border-indigo-600"
                  : "text-stone-500 dark:text-stone-400 hover:bg-stone-50 dark:hover:bg-stone-850 hover:text-stone-900 dark:hover:text-stone-200"
              }`}
            >
              <User className="h-4.5 w-4.5" />
              <span>Profile</span>
            </button>

            <button
              onClick={() => setActiveTab("settings")}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-xs font-semibold tracking-wide transition-all ${
                activeTab === "settings"
                  ? "bg-indigo-50 dark:bg-indigo-950/45 text-indigo-600 dark:text-indigo-400 border-l-4 border-indigo-600"
                  : "text-stone-500 dark:text-stone-400 hover:bg-stone-50 dark:hover:bg-stone-850 hover:text-stone-900 dark:hover:text-stone-200"
              }`}
            >
              <Settings className="h-4.5 w-4.5" />
              <span>Settings</span>
            </button>
          </nav>
        </div>

        {/* Sidebar Footer Logout button */}
        <div className="p-4 border-t border-stone-100 dark:border-stone-800">
          <button
            onClick={() => {
              logout();
              onNavigate("home");
            }}
            className="w-full flex items-center space-x-3 px-4 py-3 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/25 rounded-xl text-xs font-bold transition cursor-pointer"
          >
            <LogOut className="h-4.5 w-4.5" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* 2. MAIN ACTIVE WORKSPACE PANEL */}
      <section className="flex-1 flex flex-col justify-between min-h-screen overflow-x-hidden">
        
        {/* Top Header of Workspace */}
        <header className="h-20 bg-white/40 dark:bg-stone-900/40 backdrop-blur-md px-8 flex items-center justify-between border-b border-stone-200/50 dark:border-stone-800">
          <div className="flex items-center space-x-2">
            <Sparkle className="h-5 w-5 text-indigo-600 dark:text-indigo-400 animate-spin [animation-duration:10s]" />
            <span className="text-[11px] font-bold text-stone-400 dark:text-stone-500 uppercase tracking-widest">
              KalKiOre Academic Console
            </span>
          </div>

          <div className="flex items-center space-x-4">
            <ThemeToggle />
            
            {/* Alarm Reminder Bell Overlay */}
            <div className="relative">
              <button
                onClick={() => {
                  setToast({
                    message: remindedExams.length > 0 
                      ? `You had registered notifications active for ${remindedExams.length} examinations.` 
                      : "No active exam bell-reminders active right now. Highlight a bell icon on exams view.",
                    show: true
                  });
                }}
                className={`p-2 rounded-xl border border-stone-200/60 dark:border-stone-800 hover:bg-stone-50 dark:hover:bg-stone-900 transition text-stone-550 dark:text-stone-400 relative cursor-pointer`}
              >
                <Bell className="h-4.5 w-4.5" />
                {remindedExams.length > 0 && (
                  <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-indigo-600 animate-ping"></span>
                )}
              </button>
            </div>

            {/* User Profile avatar picture with edit access */}
            <div
              onClick={() => setActiveTab("profile")}
              className="flex items-center space-x-3 cursor-pointer pl-2 hover:opacity-85"
            >
              <div className="h-9 w-9 rounded-full bg-indigo-550 border border-stone-250 dark:border-stone-750 overflow-hidden flex items-center justify-center text-sm font-bold text-white shadow-xs">
                {user?.profilePhoto ? (
                  <img
                    src={user.profilePhoto}
                    alt="Current user"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span>{user?.fullName[0].toUpperCase()}</span>
                )}
              </div>
              <div className="hidden sm:flex flex-col">
                <span className="text-xs font-bold text-stone-800 dark:text-white leading-normal">
                  {user?.fullName}
                </span>
                <span className="text-[10px] text-stone-400 dark:text-stone-500 font-medium leading-none">
                  {profile?.academic?.stream || "General"} Student
                </span>
              </div>
            </div>
          </div>
        </header>

        {/* 3. SWITCH RENDER BASED ON ACTIVE TAB STATE */}
        <main className="p-8 flex-1">
          
          {/* TAB 1: DASHBOARD OVERVIEW */}
          {activeTab === "dashboard" && (
            <div className="space-y-8 animate-fade-in">
              
              {/* Dynamic Welcome Heading */}
              <div>
                <h1 className="text-2xl font-sans font-extrabold text-stone-900 dark:text-white tracking-tight leading-normal">
                  Welcome back, {user?.fullName?.split(" ")[0]}! 👋
                </h1>
                <p className="text-xs text-stone-500 dark:text-stone-400 mt-1 leading-normal font-sans">
                  Here's your personalised career overview.
                </p>
              </div>

              {/* Smart Global Keywords Search Bar */}
              <div className="bg-white dark:bg-stone-900 border border-stone-150 dark:border-stone-800 p-5 rounded-3xl shadow-xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 transition-all hover:shadow-indigo-500/5">
                <div className="flex-1 flex items-center space-x-3">
                  <div className="p-3 bg-indigo-50 dark:bg-indigo-950/45 text-indigo-600 dark:text-indigo-400 rounded-2xl">
                    <Search className="h-5 w-5" />
                  </div>
                  <div className="flex-grow">
                    <label className="block text-[9px] font-bold text-stone-400 uppercase tracking-widest leading-none">Smart Global Keywords Search</label>
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search proposed examinations and state scholarships (e.g. Science, Advanced, Merit, female, JEE, AI...)"
                      className="w-full bg-transparent border-none outline-none text-xs text-stone-800 dark:text-stone-100 mt-1.5 p-0 placeholder-stone-400 dark:placeholder-stone-500 focus:ring-0"
                    />
                  </div>
                </div>
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery("")}
                    className="px-4 py-2 border border-stone-200 dark:border-stone-800 text-[10px] uppercase font-bold tracking-wider hover:bg-stone-50 dark:hover:bg-stone-850 text-stone-500 dark:text-stone-300 rounded-xl transition shrink-0 cursor-pointer"
                  >
                    Clear Filter
                  </button>
                )}
              </div>

              {/* 4 Quick Stat Tally Widgets */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                
                {/* Stat 1: score */}
                <div className="bg-white dark:bg-stone-900 border border-stone-150 dark:border-stone-800 p-6 rounded-3xl shadow-xs flex items-center space-x-4">
                  <div className="p-3.5 bg-emerald-100 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 rounded-2xl">
                    <Activity className="h-5 w-5 animate-pulse" />
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-stone-400 dark:text-stone-500 tracking-wider">Your Percentage</span>
                    <p className="text-xl font-extrabold text-stone-900 dark:text-white mt-0.5 leading-none">
                      {profile?.academic?.percentage || "92.4"}%
                    </p>
                  </div>
                </div>

                {/* Stat 2: exam alerts */}
                <div className="bg-white dark:bg-stone-900 border border-stone-150 dark:border-stone-800 p-6 rounded-3xl shadow-xs flex items-center space-x-4">
                  <div className="p-3.5 bg-indigo-100 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400 rounded-2xl">
                    <Calendar className="h-5 w-5" />
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-stone-400 dark:text-stone-500 tracking-wider">Suggested Exams</span>
                    <p className="text-xl font-extrabold text-stone-900 dark:text-white mt-0.5 leading-none">
                      {exams.length}
                    </p>
                  </div>
                </div>

                {/* Stat 3: scholarships total */}
                <div className="bg-white dark:bg-stone-900 border border-stone-150 dark:border-stone-800 p-6 rounded-3xl shadow-xs flex items-center space-x-4">
                  <div className="p-3.5 bg-amber-100 dark:bg-amber-950/30 text-amber-500 dark:text-amber-400 rounded-2xl">
                    <GraduationCap className="h-5 w-5" />
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-stone-400 dark:text-stone-500 tracking-wider">Scholarships Found</span>
                    <p className="text-xl font-extrabold text-stone-900 dark:text-white mt-0.5 leading-none">
                      {scholarships.length}
                    </p>
                  </div>
                </div>

                {/* Stat 4: bookmarked items tally */}
                <div className="bg-white dark:bg-stone-900 border border-stone-150 dark:border-stone-800 p-6 rounded-3xl shadow-xs flex items-center space-x-4">
                  <div className="p-3.5 bg-purple-100 dark:bg-purple-950/30 text-purple-600 dark:text-purple-400 rounded-2xl">
                    <BookmarkCheck className="h-5 w-5" />
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-stone-400 dark:text-stone-500 tracking-wider">Saved Items</span>
                    <p className="text-xl font-extrabold text-stone-900 dark:text-white mt-0.5 leading-none">
                      {savedScholarships.length + remindedExams.length}
                    </p>
                  </div>
                </div>

              </div>

              {/* 3-Column main Layout Grid directly matching screenshot 2 */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                
                {/* Column 1: Recommended Career Paths (lg:col-span-4) */}
                <div className="lg:col-span-4 bg-white dark:bg-stone-900 border border-stone-150 dark:border-stone-800 p-6 rounded-3xl shadow-xs flex flex-col justify-between min-h-[390px] relative">
                  <div>
                    <div className="flex items-center space-x-2 pb-4 border-b border-stone-100 dark:border-stone-855">
                      <Target className="h-4.5 w-4.5 text-indigo-600 dark:text-indigo-400" />
                      <h3 className="font-sans font-bold text-xs text-stone-900 dark:text-white uppercase tracking-wider">Recommended Career Paths</h3>
                    </div>

                    <div className="space-y-4 pt-4">
                      {/* Career Match 1 */}
                      <div>
                        <div className="flex justify-between items-center text-xs">
                          <span className="font-semibold text-stone-800 dark:text-stone-200">Computer Science Engineer</span>
                          <span className="text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/25 px-1.5 py-0.5 rounded-md font-bold text-[9px]">High Match</span>
                        </div>
                        <div className="flex items-center space-x-3 mt-1.5">
                          <div className="flex-1 h-1.5 bg-stone-100 dark:bg-stone-800 rounded-full overflow-hidden">
                            <div className="h-full bg-emerald-500 rounded-full" style={{ width: "95%" }}></div>
                          </div>
                          <span className="text-[10px] font-bold font-mono text-stone-600 dark:text-stone-400">95%</span>
                        </div>
                      </div>

                      {/* Career Match 2 */}
                      <div>
                        <div className="flex justify-between items-center text-xs">
                          <span className="font-semibold text-stone-800 dark:text-stone-200">Data Scientist</span>
                          <span className="text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/25 px-1.5 py-0.5 rounded-md font-bold text-[9px]">High Match</span>
                        </div>
                        <div className="flex items-center space-x-3 mt-1.5">
                          <div className="flex-1 h-1.5 bg-stone-100 dark:bg-stone-800 rounded-full overflow-hidden">
                            <div className="h-full bg-emerald-500 rounded-full" style={{ width: "90%" }}></div>
                          </div>
                          <span className="text-[10px] font-bold font-mono text-stone-600 dark:text-stone-400">90%</span>
                        </div>
                      </div>

                      {/* Career Match 3 */}
                      <div>
                        <div className="flex justify-between items-center text-xs">
                          <span className="font-semibold text-stone-800 dark:text-stone-200">AI & ML Engineer</span>
                          <span className="text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/25 px-1.5 py-0.5 rounded-md font-bold text-[9px]">High Match</span>
                        </div>
                        <div className="flex items-center space-x-3 mt-1.5">
                          <div className="flex-1 h-1.5 bg-stone-100 dark:bg-stone-800 rounded-full overflow-hidden">
                            <div className="h-full bg-indigo-600 rounded-full" style={{ width: "60%" }}></div>
                          </div>
                          <span className="text-[10px] font-bold font-mono text-stone-600 dark:text-stone-400">60%</span>
                        </div>
                      </div>

                      {/* Career Match 4 */}
                      <div>
                        <div className="flex justify-between items-center text-xs">
                          <span className="font-semibold text-stone-800 dark:text-stone-200">Software Developer</span>
                          <span className="text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/25 px-1.5 py-0.5 rounded-md font-bold text-[9px]">High Match</span>
                        </div>
                        <div className="flex items-center space-x-3 mt-1.5">
                          <div className="flex-1 h-1.5 bg-stone-100 dark:bg-stone-800 rounded-full overflow-hidden">
                            <div className="h-full bg-emerald-500 rounded-full" style={{ width: "85%" }}></div>
                          </div>
                          <span className="text-[10px] font-bold font-mono text-stone-600 dark:text-stone-400">85%</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 mt-4 border-t border-stone-100 dark:border-stone-855 text-center">
                    <button
                      onClick={() => setActiveTab("roadmap")}
                      className="text-[11px] font-bold text-indigo-650 dark:text-indigo-400 hover:underline uppercase tracking-wider"
                    >
                      View All
                    </button>
                  </div>
                </div>

                {/* Column 2: Top Exams for You (lg:col-span-4) */}
                <div className="lg:col-span-4 bg-white dark:bg-stone-900 border border-stone-150 dark:border-stone-800 p-6 rounded-3xl shadow-xs flex flex-col justify-between min-h-[390px]">
                  <div>
                    <div className="flex items-center space-x-2 pb-4 border-b border-stone-100 dark:border-stone-855">
                      <Calendar className="h-4.5 w-4.5 text-indigo-600 dark:text-indigo-400" />
                      <h3 className="font-sans font-bold text-xs text-stone-900 dark:text-white uppercase tracking-wider">Top Exams for You</h3>
                    </div>

                    <div className="space-y-1.5 pt-3">
                      {filteredExamsForSearch.slice(0, 5).map((ex) => (
                        <div key={ex.id} className="flex flex-col py-2.5 border-b border-stone-50 dark:border-stone-855">
                          <div className="flex items-center justify-between text-xs gap-2">
                            <span className="font-semibold text-stone-850 dark:text-stone-200 truncate">{ex.name}</span>
                            <button
                              onClick={() => setSelectedExam(ex)}
                              className="text-[10px] font-bold text-indigo-500 hover:text-indigo-700 bg-indigo-50 dark:bg-stone-800 px-2.5 py-1 rounded-xl transition shrink-0"
                            >
                              View Details
                            </button>
                          </div>
                          <div className="flex items-center justify-between mt-1.5 gap-2">
                            <span className="text-[9px] font-medium text-stone-400 dark:text-stone-500 uppercase tracking-wider">{ex.category}</span>
                            <ExamDeadline examId={ex.id} userStream={profile?.academic?.stream || "General"} />
                          </div>
                        </div>
                      ))}
                      {filteredExamsForSearch.length === 0 && (
                        <p className="text-xs text-stone-400 py-6">No matching entrance exams found.</p>
                      )}
                    </div>
                  </div>

                  <div className="pt-4 border-t border-stone-100 dark:border-stone-855 text-center">
                    <button
                      onClick={() => setActiveTab("exams")}
                      className="text-[11px] font-bold text-indigo-650 dark:text-indigo-400 hover:underline uppercase tracking-wider"
                    >
                      View All Exams
                    </button>
                  </div>
                </div>

                {/* Column 3: AI Counselor preview (lg:col-span-4) */}
                <div className="lg:col-span-4 bg-white dark:bg-stone-900 border border-stone-150 dark:border-stone-800 p-6 rounded-3xl shadow-xs flex flex-col justify-between min-h-[390px] relative overflow-hidden">
                  
                  {/* Absolute subtle background illustration */}
                  <div className="absolute -top-12 -right-12 w-32 h-32 bg-indigo-50/50 dark:bg-indigo-950/20 rounded-full filter blur-2xl"></div>

                  <div>
                    <div className="flex items-center space-x-2 pb-4 border-b border-stone-100 dark:border-stone-855">
                      <Bot className="h-4.5 w-4.5 text-indigo-650 dark:text-indigo-400 animated" />
                      <h3 className="font-sans font-bold text-xs text-stone-900 dark:text-white uppercase tracking-wider">AI Counselor</h3>
                    </div>

                    <div className="pt-6 space-y-4 text-center">
                      <div className="inline-flex h-14 w-14 rounded-full bg-indigo-50 dark:bg-indigo-950/50 items-center justify-center text-indigo-650 dark:text-indigo-400">
                        <Bot className="h-8 w-8" />
                      </div>
                      <p className="text-xs text-stone-600 dark:text-stone-300 leading-relaxed max-w-xs mx-auto">
                        Hi {user?.fullName?.split(" ")[0] || "Rohit"}! I'm here to help you with any career or exam related questions.
                      </p>
                    </div>
                  </div>

                  <div className="pt-6">
                    <button
                      onClick={() => setActiveTab("counselor")}
                      className="w-full py-3.5 bg-indigo-550 dark:bg-indigo-600 hover:bg-indigo-600 dark:hover:bg-indigo-700 text-white rounded-2xl text-xs font-bold transition flex items-center justify-center space-x-1.5 shadow-md hover:shadow-indigo-500/10"
                    >
                      <span>Ask me anything...</span>
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>

              </div>

              {/* Bottom horizontal recommended scholarships row */}
              <div className="bg-white dark:bg-stone-900 border border-stone-150 dark:border-stone-800 p-6 rounded-3xl shadow-xs space-y-4">
                <div className="flex items-center justify-between border-b border-stone-100 dark:border-stone-855 pb-4">
                  <div className="flex items-center space-x-2">
                    <GraduationCap className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                    <h3 className="text-sm font-sans font-bold text-stone-900 dark:text-white uppercase tracking-wide">Scholarships for You</h3>
                  </div>
                  <button
                    onClick={() => setActiveTab("scholarships")}
                    className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
                  >
                    View All Scholarships
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
                  {filteredScholarshipsForSearch.slice(0, 3).map((sch) => {
                    const isSaved = savedScholarships.includes(sch.id);
                    return (
                      <div
                        key={sch.id}
                        className="bg-stone-50 dark:bg-stone-900/60 border border-stone-150 dark:border-stone-830 p-5 rounded-3xl hover:border-indigo-450 transition flex flex-col justify-between space-y-4 shadow-2xs"
                      >
                        <div className="space-y-1.5">
                          <span className="text-[9px] font-bold text-stone-400 dark:text-stone-500 uppercase font-mono tracking-wider">
                            {sch.provider.slice(0, 24)}...
                          </span>
                          <h4 className="font-sans font-bold text-xs text-stone-900 dark:text-white leading-tight">
                            {sch.title}
                          </h4>
                        </div>

                        <div className="pt-3 border-t border-stone-200/50 dark:border-stone-800 flex justify-between items-center text-[11px]">
                          <div>
                            <span className="text-[8px] text-stone-400 uppercase font-semibold block">Benefits</span>
                            <span className="font-bold text-stone-900 dark:text-white">{sch.amount}</span>
                          </div>
                          
                          <div className="flex space-x-2">
                            <button
                              onClick={() => setSelectedScholarship(sch)}
                              className="text-[10px] font-bold bg-indigo-50 dark:bg-indigo-950/40 text-indigo-650 dark:text-indigo-400 px-2.5 py-1.5 rounded-xl cursor-pointer"
                            >
                              View
                            </button>
                            <button
                              onClick={() => handleBookmarkToggle(sch.id)}
                              className="p-1 px-1.5 border border-stone-200 dark:border-stone-800 rounded-xl hover:bg-white dark:hover:bg-stone-850 transition"
                            >
                              <Bookmark className={`h-3.5 w-3.5 ${isSaved ? "text-indigo-600 fill-indigo-600" : "text-stone-400"}`} />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                  {filteredScholarshipsForSearch.length === 0 && (
                    <p className="text-xs text-stone-400 py-6 col-span-3 text-center">No matching active scholarships found for the given keywords.</p>
                  )}
                </div>
              </div>

            </div>
          )}

          {/* TAB 2: AI COUNSELOR INTEGRATED CHAT DESK */}
          {activeTab === "counselor" && (
            <div className="h-[calc(100vh-160px)] bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-3xl flex flex-col overflow-hidden animate-fade-in transition-colors shadow-xs">
              
              {/* Chat Header banner */}
              <div className="px-6 py-5 bg-stone-900 border-b border-indigo-950 flex items-center justify-between text-white">
                <div className="flex items-center space-x-3">
                  <div className="p-2.5 bg-indigo-500/20 text-indigo-400 rounded-xl">
                    <Bot className="h-6 w-6 animate-pulse" />
                  </div>
                  <div>
                    <h3 className="font-sans font-bold text-sm tracking-tight text-white uppercase tracking-wider leading-none">AI Counselling Office</h3>
                    <div className="flex items-center space-x-1 mt-1.5">
                      <span className="h-2 w-2 bg-emerald-500 rounded-full animate-ping"></span>
                      <span className="text-[9px] text-stone-400 uppercase font-mono tracking-wider font-semibold">Autonomous Advisory Link active</span>
                    </div>
                  </div>
                </div>

                <div className="hidden sm:flex space-x-2">
                  <span className="text-[10px] bg-white/10 dark:bg-white/5 py-1 px-3 border border-white/15 rounded-full text-indigo-300 font-bold uppercase tracking-wider font-mono">
                    PCM & Arts eligibility rules fully indexed
                  </span>
                </div>
              </div>

              {/* Chat messages viewport */}
              <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-stone-50 dark:bg-stone-950/20">
                {chatMessages.map(msg => (
                  <div
                    key={msg.id}
                    className={`flex items-start ${msg.sender === "user" ? "justify-end" : "justify-start"}`}
                  >
                    {msg.sender === "bot" && (
                      <div className="mr-3 p-1.5 bg-indigo-50 dark:bg-stone-800 text-indigo-600 dark:text-indigo-400 rounded-lg shrink-0 mt-0.5">
                        <Bot className="h-4 w-4" />
                      </div>
                    )}
                    <div
                      className={`max-w-[80%] rounded-2xl px-5 py-3 text-xs leading-relaxed ${
                        msg.sender === "user"
                          ? "bg-indigo-600 text-white rounded-tr-none shadow-md"
                          : "bg-white dark:bg-stone-900 border border-stone-150 dark:border-stone-810 text-stone-850 dark:text-stone-100 rounded-tl-none shadow-sm"
                      }`}
                    >
                      <div className="whitespace-pre-wrap font-sans">{msg.text}</div>
                      <div className="text-[8px] mt-1 text-right font-mono opacity-60">
                        {msg.timestamp}
                      </div>
                    </div>
                    {msg.sender === "user" && (
                      <div className="ml-3 p-1.5 bg-indigo-950 text-white rounded-lg shrink-0 mt-0.5">
                        <User className="h-4 w-4" />
                      </div>
                    )}
                  </div>
                ))}

                {chatTyping && (
                  <div className="flex items-start">
                    <div className="mr-3 p-1.5 bg-indigo-50 dark:bg-stone-800 text-indigo-600 dark:text-indigo-400 rounded-lg shrink-0 mt-0.5">
                      <Bot className="h-4 w-4 animate-spin" />
                    </div>
                    <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl rounded-tl-none px-5 py-3.5 shadow-sm flex items-center space-x-1.5">
                      <span className="h-2 w-2 bg-indigo-600 rounded-full animate-bounce"></span>
                      <span className="h-2 w-2 bg-indigo-600 rounded-full animate-bounce [animation-delay:0.2s]"></span>
                      <span className="h-2 w-2 bg-indigo-600 rounded-full animate-bounce [animation-delay:0.4s]"></span>
                    </div>
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>

              {/* Chat Send Form */}
              <form onSubmit={handleSendChatMessage} className="p-4 bg-white dark:bg-stone-900 border-t border-stone-100 dark:border-stone-800 flex items-center space-x-3">
                <input
                  type="text"
                  value={chatInput}
                  onChange={e => setChatInput(e.target.value)}
                  placeholder="Ask about colleges eligibility, JEE syllabus preparation, or cutoff marks limit..."
                  className="flex-grow bg-stone-50 dark:bg-stone-950/60 border border-stone-200 dark:border-stone-800 rounded-xl px-4 py-3.5 text-xs text-stone-800 dark:text-white focus:outline-hidden focus:border-indigo-550 transition"
                />
                <button
                  type="submit"
                  disabled={!chatInput.trim() || chatTyping}
                  className="p-3 bg-indigo-650 hover:bg-indigo-700 text-white rounded-xl transition duration-150 font-bold text-xs shrink-0 cursor-pointer disabled:opacity-50"
                >
                  <Send className="h-4.5 w-4.5" />
                </button>
              </form>
            </div>
          )}

          {/* TAB 3: STREAM FILTERED ENTRANCE EXAMS */}
          {activeTab === "exams" && (
            <div className="space-y-6 animate-fade-in">
              <div>
                <h2 className="text-xl font-sans font-extrabold text-stone-900 dark:text-white tracking-tight">Stream-Aligned Entrance Examinations</h2>
                <p className="text-xs text-stone-400 mt-1">
                  We compiled list matching your stream ({profile?.academic?.stream || "General"}). Tap on card to view candidates syllabus guidelines. Use bell icons to register reminders.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {filteredExamsForSearch.map((ex) => {
                  const isReminded = remindedExams.includes(ex.id);
                  return (
                    <div
                      key={ex.id}
                      onClick={() => setSelectedExam(ex)}
                      className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-3xl p-6 hover:border-indigo-400 dark:hover:border-indigo-900 cursor-pointer shadow-xs transition flex flex-col justify-between min-h-[190px]"
                    >
                      <div className="space-y-3">
                        <div className="flex justify-between items-center">
                          <span className="text-[9px] font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/40 px-2 py-0.5 rounded-md font-mono uppercase tracking-wider">
                            {ex.category}
                          </span>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleToggleReminder(ex.id, ex.name);
                            }}
                            className={`p-1.5 rounded-xl transition cursor-pointer ${
                              isReminded 
                                ? "bg-indigo-100 text-indigo-750 hover:bg-indigo-200" 
                                : "text-stone-300 hover:text-stone-600 dark:hover:text-stone-300 hover:bg-stone-50 dark:hover:bg-stone-850"
                            }`}
                            title={isReminded ? "Deactivate notifications alert bell" : "Set remind me alert bell"}
                          >
                            {isReminded ? (
                              <BellRing className="h-4.5 w-4.5 text-indigo-600 animate-bounce" />
                            ) : (
                              <Bell className="h-4.5 w-4.5" />
                            )}
                          </button>
                        </div>
                        <h4 className="font-sans font-bold text-sm text-stone-900 dark:text-white leading-tight">
                          {ex.name}
                        </h4>
                        <p className="text-xs text-stone-500 dark:text-stone-400 line-clamp-1">
                          {ex.fullTitle}
                        </p>
                      </div>

                      <div className="pt-4 border-t border-stone-100 dark:border-stone-855 flex justify-between items-end text-[11px] mt-4">
                        <div>
                          <span className="text-stone-400 uppercase font-bold text-[9px] font-sans block">Official Schedule</span>
                          <span className="font-bold text-stone-750 dark:text-stone-200 font-sans leading-none block mt-1">{ex.date.split("|")[0]}</span>
                        </div>
                        <ExamDeadline examId={ex.id} userStream={profile?.academic?.stream || "General"} />
                      </div>
                    </div>
                  );
                })}

                {filteredExamsForSearch.length === 0 && (
                  <p className="text-xs text-stone-500 italic py-12 text-center col-span-3">No active exams fit your parameters or search keywords.</p>
                )}
              </div>
            </div>
          )}

          {/* TAB 4: RECOMMENDED ACTIVE SCHOLARSHIPS (Exactly like Screen 1) */}
          {activeTab === "scholarships" && (
            <div className="space-y-6 animate-fade-in">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <h2 className="text-xl font-sans font-extrabold text-stone-900 dark:text-white tracking-tight">Scholarships for You</h2>
                  <p className="text-xs text-stone-450 mt-1">Based on your profile eligibility and annual household income.</p>
                </div>

                {/* Categories & Sorting selectors precisely matching Screen 1 */}
                <div className="flex items-center space-x-3 text-xs">
                  <select
                    value={filterCategory}
                    onChange={e => setFilterCategory(e.target.value)}
                    className="p-2 border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 rounded-xl font-semibold shadow-xs"
                  >
                    <option value="all">All Categories</option>
                    <option value="merit">Merit Based Only</option>
                    <option value="girl">For Female Candidates</option>
                    <option value="minority">For Minorities Communities</option>
                  </select>

                  <select
                    value={sortBy}
                    onChange={e => setSortBy(e.target.value)}
                    className="p-2 border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 rounded-xl font-semibold shadow-xs"
                  >
                    <option value="relevance">Sort by: Relevance</option>
                    <option value="highest">Sort by: Benefit Amount</option>
                  </select>
                </div>
              </div>

              {/* Grid matching Layout Screen 1 */}
              <div className="space-y-4">
                {filteredScholarshipsForSearch.map((sch) => {
                  const isSaved = savedScholarships.includes(sch.id);
                  return (
                    <div
                      key={sch.id}
                      className="p-6 bg-white dark:bg-stone-900 border border-stone-200/60 dark:border-stone-810 rounded-3xl shadow-sm hover:shadow-md transition-shadow flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6"
                    >
                      <div className="space-y-2 flex-1">
                        <div className="flex items-center space-x-3">
                          <span className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/40 px-2.5 py-1 rounded-md font-mono uppercase">
                            {sch.provider}
                          </span>
                        </div>
                        <h4 className="font-sans font-bold text-sm text-stone-900 dark:text-white leading-tight">
                          {sch.title}
                        </h4>
                        <p className="text-xs text-stone-500 dark:text-stone-450 leading-relaxed max-w-2xl">
                          {sch.description}
                        </p>
                      </div>

                      {/* Benefit amount and save star matching styling Screen 1 */}
                      <div className="flex sm:flex-col items-end justify-between w-full sm:w-auto gap-4 pt-4 sm:pt-0 border-t sm:border-t-0 border-stone-100 dark:border-stone-800 shrink-0">
                        <div className="text-right">
                          <span className="text-[9px] uppercase font-bold text-stone-400 dark:text-stone-500">Up to benefit</span>
                          <p className="text-sm font-extrabold text-stone-900 dark:text-white mt-1 leading-none">
                            {sch.amount}
                          </p>
                        </div>

                        <div className="flex space-x-2">
                          <button
                            onClick={() => setSelectedScholarship(sch)}
                            className="text-xs font-bold text-indigo-550 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/40 hover:bg-indigo-100 px-3.5 py-2 rounded-xl transition cursor-pointer"
                          >
                            View Details
                          </button>
                          <button
                            id={`btn_bookmark_sch_${sch.id}`}
                            onClick={() => handleBookmarkToggle(sch.id)}
                            className={`px-4 py-2 text-xs font-bold rounded-xl transition cursor-pointer  ${
                              isSaved 
                                ? "bg-indigo-600 hover:bg-indigo-700 text-white" 
                                : "bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 hover:bg-stone-150"
                            }`}
                          >
                            {isSaved ? "Saved" : "Save"}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}

                {filteredScholarshipsForSearch.length === 0 && (
                  <div className="p-12 hover:border-indigo-200 border-2 border-dashed border-stone-200 dark:border-stone-800 rounded-3xl text-center space-y-2">
                    <AlertCircle className="h-8 w-8 text-indigo-400 mx-auto" />
                    <span className="text-xs font-bold text-stone-700 dark:text-stone-300 block">No matching scholarships for exact criteria</span>
                    <p className="text-[11px] text-stone-400 max-w-md mx-auto">Try clearing your keywords search or adjusting filters above.</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 5: SAVED INTERESTS & ALERTS */}
          {activeTab === "saved" && (
            <div className="space-y-8 animate-fade-in">
              <div>
                <h2 className="text-xl font-sans font-extrabold text-stone-900 dark:text-white tracking-tight leading-normal">Starred & Reminded Items</h2>
                <p className="text-xs text-stone-450 mt-1">Bookmarks registered on examinations timelines and qualified state funding programs.</p>
              </div>

              {/* Saved scholarships */}
              <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-855 rounded-3xl p-6 shadow-xs space-y-4">
                <div className="flex items-center space-x-2 border-b border-stone-100 dark:border-stone-850 pb-4">
                  <Bookmark className="h-4.5 w-4.5 text-indigo-500 fill-indigo-500" />
                  <h4 className="font-sans font-bold text-xs uppercase tracking-wider text-stone-900 dark:text-white">Starred Academic Scholarships</h4>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {scholarships.filter(s => savedScholarships.includes(s.id)).map(s => (
                    <div key={s.id} className="p-4 bg-stone-50 dark:bg-stone-950/30 border border-stone-200 dark:border-stone-800 rounded-2xl flex items-center justify-between">
                      <div>
                        <h4 className="text-xs font-sans font-bold text-stone-900 dark:text-white">{s.title}</h4>
                        <span className="text-[10px] text-indigo-600 block mt-1 leading-none font-bold">{s.amount}</span>
                      </div>
                      <button
                        onClick={() => handleBookmarkToggle(s.id)}
                        className="p-2 border border-stone-200 dark:border-stone-800 rounded-xl text-red-600 dark:text-red-400 hover:bg-stone-100 dark:hover:bg-stone-900 text-xs font-bold"
                      >
                        Remove
                      </button>
                    </div>
                  ))}

                  {savedScholarships.length === 0 && (
                    <p className="text-xs text-stone-400">No scholarships starred. Tap the save keys on scholarship items.</p>
                  )}
                </div>
              </div>

              {/* Saved Reminded exams */}
              <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-855 rounded-3xl p-6 shadow-xs space-y-4">
                <div className="flex items-center space-x-2 border-b border-stone-100 dark:border-stone-850 pb-4">
                  <Bell className="h-4.5 w-4.5 text-indigo-500 fill-indigo-600 animate-pulse" />
                  <h4 className="font-sans font-bold text-xs uppercase tracking-wider text-stone-900 dark:text-white">Exam Alerts & Calendars</h4>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {exams.filter(ex => remindedExams.includes(ex.id)).map(ex => (
                    <div key={ex.id} className="p-4 bg-stone-50 dark:bg-stone-950/30 border border-stone-200 dark:border-stone-800 rounded-2xl flex flex-col justify-between space-y-3">
                      <div>
                        <h4 className="text-xs font-sans font-bold text-stone-900 dark:text-white leading-tight">{ex.name}</h4>
                        <span className="text-[10px] text-stone-405 block mt-1">{ex.date.split("|")[0]}</span>
                      </div>
                      <button
                        onClick={() => handleToggleReminder(ex.id, ex.name)}
                        className="text-[10px] font-bold text-red-650 hover:underline text-left mt-2"
                      >
                        Deactivate Bell
                      </button>
                    </div>
                  ))}

                  {remindedExams.length === 0 && (
                    <p className="text-xs text-stone-400">No exam alarm alerts active. Highlight the bell on the exams screen list.</p>
                  )}
                </div>
              </div>

            </div>
          )}

          {/* TAB 6: SEQUENTIAL TIMELINE CARRIER ROADMAP */}
          {activeTab === "roadmap" && (
            <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-3xl p-6 shadow-xs space-y-6 animate-fade-in">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-150 dark:border-stone-855 pb-4">
                <div className="space-y-1">
                  <div className="flex items-center space-x-2">
                    <Target className="h-5 w-5 text-indigo-600 dark:text-indigo-400 animate-pulse" />
                    <h3 className="text-lg font-sans font-bold text-stone-950 dark:text-white tracking-tight">Interactive Pathway Roadmap</h3>
                  </div>
                  <p className="text-xs text-stone-400 leading-tight">Click on each phase node to view tailored checklists and counselor advise below.</p>
                </div>
                <button
                  onClick={handleExportPDF}
                  className="px-4 py-2.5 border border-indigo-200 dark:border-indigo-900 text-indigo-600 dark:text-indigo-450 bg-indigo-50 dark:bg-indigo-950/40 hover:bg-indigo-100/70 flex items-center justify-center space-x-1.5 text-xs font-extrabold rounded-xl transition shrink-0 cursor-pointer"
                >
                  <FileDown className="h-4.5 w-4.5" />
                  <span>Export Career Roadmap PDF</span>
                </button>
              </div>

              {loadingRoadmap ? (
                <div className="py-12 flex flex-col items-center justify-center space-y-2 text-stone-500">
                  <Compass className="h-8 w-8 animate-spin text-indigo-600 dark:text-indigo-400" />
                  <span className="text-xs text-stone-450 font-medium">Constructing personal career pathway coordinates (incorporating artificial intelligence)...</span>
                </div>
              ) : roadmap ? (
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
                  
                  {/* Visual diagram block - vertical connector lineage */}
                  <div className="md:col-span-7 flex flex-col space-y-4 relative">
                    
                    {/* Vertical background linking line */}
                    <div className="absolute top-6 bottom-6 left-6 w-0.5 bg-stone-200 dark:bg-stone-800 z-0"></div>

                    {roadmap.stages.map((stg: any) => {
                      const isSelected = selectedRoadmapStep?.id === stg.id;
                      return (
                        <div
                          key={stg.id}
                          onClick={() => setSelectedRoadmapStep(stg)}
                          className={`flex items-start z-10 cursor-pointer p-4 rounded-2xl border transition-all ${
                            isSelected
                              ? "bg-indigo-50/20 border-indigo-500 shadow-sm scale-[1.01]"
                              : "bg-white dark:bg-stone-900 border-stone-200 dark:border-stone-800 hover:border-stone-300"
                          }`}
                        >
                          <div
                            className={`h-5 w-5 rounded-full shrink-0 flex items-center justify-center text-[10px] font-bold border-2 mr-4 transition ${
                              isSelected
                                ? "bg-indigo-600 border-indigo-600 text-white"
                                : "bg-white dark:bg-stone-850 border-stone-300 dark:border-stone-750 text-stone-500"
                            }`}
                          >
                            {stg.id}
                          </div>
                          <div className="space-y-1 flex-1">
                            <div className="flex justify-between items-start gap-2">
                              <h4 className="font-sans font-bold text-xs text-stone-900 dark:text-white leading-tight">{stg.title}</h4>
                              <span className="text-[9px] font-bold text-stone-400 font-mono shrink-0 uppercase tracking-wider">{stg.duration}</span>
                            </div>
                            <p className="text-[11px] text-stone-500 dark:text-stone-400 line-clamp-1 leading-normal">{stg.description}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Selected Node Drawer / Tip block */}
                  <div className="md:col-span-5 bg-stone-50/80 dark:bg-stone-900/60 border border-stone-200 dark:border-stone-822 rounded-3xl p-5 space-y-4 sticky top-24">
                    {selectedRoadmapStep ? (
                      <>
                        <div className="flex items-center space-x-1.5 pb-2 border-b border-stone-150 dark:border-stone-888 text-indigo-650 dark:text-indigo-400">
                          <Sparkles className="h-4.5 w-4.5 shrink-0" />
                          <h4 className="font-sans font-bold text-xs tracking-wider uppercase">Phase {selectedRoadmapStep.id} Action Desk</h4>
                        </div>

                        <div className="space-y-1.5 leading-normal">
                          <h5 className="font-bold text-xs text-stone-900 dark:text-white">{selectedRoadmapStep.title}</h5>
                          <p className="text-[11px] text-stone-500 dark:text-stone-400">{selectedRoadmapStep.description}</p>
                        </div>

                        <div className="space-y-2">
                          <label className="block text-[10px] font-semibold text-stone-405 dark:text-stone-505 uppercase tracking-widest">Key Milestones Checklist</label>
                          <div className="space-y-1.55">
                            {selectedRoadmapStep.milestones.map((mile: string, idx: number) => (
                              <div key={idx} className="flex items-start space-x-2 text-[11px] text-stone-700 dark:text-stone-300">
                                <BadgeCheck className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                                <span>{mile}</span>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="pt-2 border-t border-stone-150 dark:border-stone-855">
                          <label className="block text-[10px] font-semibold text-indigo-750 dark:text-indigo-400 uppercase tracking-widest mb-1">Direct Advisor Tip</label>
                          <p className="text-xs italic text-stone-700 dark:text-stone-350 leading-relaxed font-sans">
                            "{selectedRoadmapStep.counselorTips}"
                          </p>
                        </div>
                      </>
                    ) : (
                      <div className="text-center py-6 text-stone-440 text-xs">
                        Tap a stage node on diagram path to view Counselor action items.
                      </div>
                    )}
                  </div>

                </div>
              ) : (
                <div className="py-6 text-center text-stone-400 text-xs">
                  Roadmap compiles automatically. Ensure the target parameters are correctly saved.
                </div>
              )}
            </div>
          )}

          {/* TAB 7: PROFILE VARIABLES OVERVIEW */}
          {activeTab === "profile" && (
            <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-3xl p-8 max-w-3xl space-y-6 animate-fade-in">
              <div className="border-b border-stone-100 dark:border-stone-800 pb-4">
                <h2 className="text-xl font-sans font-extrabold text-stone-900 dark:text-white tracking-tight">Student Academic Snapshot</h2>
                <p className="text-xs text-stone-400 mt-1">Review the qualifications pre-filled with OCR or saved manual inputs.</p>
              </div>

              <div className="flex flex-col sm:flex-row items-center space-y-4 sm:space-y-0 sm:space-x-6 pb-6 border-b border-stone-100 dark:border-stone-800">
                <div className="relative group shrink-0">
                  <div className="h-24 w-24 rounded-full bg-stone-100 dark:bg-stone-800 border-2 border-indigo-600 overflow-hidden flex items-center justify-center shadow-md">
                    {user?.profilePhoto ? (
                      <img
                        src={user.profilePhoto}
                        alt="Student Avatar"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <span className="text-3xl font-sans font-bold text-indigo-600 dark:text-indigo-400">
                        {user?.fullName.split(" ").map((n: string) => n[0]).join("").toUpperCase()}
                      </span>
                    )}
                  </div>
                  
                  <label className="absolute bottom-0 right-0 p-2 bg-indigo-650 rounded-full text-white cursor-pointer hover:bg-indigo-700 shadow-sm border border-white">
                    <Camera className="h-3.5 w-3.5" />
                    <input
                      type="file"
                      onChange={handlePhotoUpload}
                      accept="image/*"
                      className="hidden"
                    />
                  </label>
                </div>

                <div className="space-y-1.5 text-center sm:text-left">
                  <h3 className="font-sans font-extrabold text-base text-stone-900 dark:text-white leading-none">{user?.fullName}</h3>
                  <p className="text-xs text-indigo-600 dark:text-indigo-400 font-semibold">{user?.email}</p>
                  <p className="text-[10px] text-stone-400 dark:text-stone-500 font-mono">Mobile: {user?.mobileNumber || "Registered, no line associated"}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2 text-xs">
                <div>
                  <label className="font-bold text-[10px] text-stone-400 uppercase tracking-wider block">Academic Stream</label>
                  <span className="text-stone-900 dark:text-white font-semibold mt-1 block">{profile?.academic?.stream || "Commerce"}</span>
                </div>
                <div>
                  <label className="font-bold text-[10px] text-stone-400 uppercase tracking-wider block">Qualification Level</label>
                  <span className="text-stone-900 dark:text-white font-semibold mt-1 block">{profile?.academic?.currentQualification || "Senior High School (Class 12)"}</span>
                </div>
                <div>
                  <label className="font-bold text-[10px] text-stone-400 uppercase tracking-wider block">Marks Average / Percentage</label>
                  <span className="text-stone-900 dark:text-white font-semibold mt-1 block">{profile?.academic?.percentage || 0}% (Board: {profile?.academic?.board})</span>
                </div>
                <div>
                  <label className="font-bold text-[10px] text-stone-400 uppercase tracking-wider block">Caste Community Category</label>
                  <span className="text-stone-900 dark:text-white font-semibold mt-1 block">{profile?.scholarship?.category || "General"}</span>
                </div>
                <div>
                  <label className="font-bold text-[10px] text-stone-400 uppercase tracking-wider block">Annual Family Household Income</label>
                  <span className="text-stone-900 dark:text-white font-semibold mt-1 block">INR {profile?.scholarship?.annualFamilyIncome.toLocaleString() || 0}</span>
                </div>
                <div>
                  <label className="font-bold text-[10px] text-stone-400 uppercase tracking-wider block">Aspirational Goal</label>
                  <span className="text-stone-900 dark:text-white font-semibold mt-1 block">{profile?.goals?.dreamCareer || "Consult counseling assistance desk"}</span>
                </div>
              </div>

              <div className="pt-6 border-t border-stone-100 dark:border-stone-850 flex justify-end">
                <button
                  onClick={() => onNavigate("profile")}
                  className="px-5 py-3 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition"
                >
                  Restart Profiling Wizard
                </button>
              </div>
            </div>
          )}

          {/* TAB 8: SETTINGS TAB VIEW */}
          {activeTab === "settings" && (
            <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-3xl p-8 max-w-xl space-y-6 animate-fade-in text-xs transition-colors">
              <div className="border-b border-stone-100 dark:border-stone-800 pb-4">
                <h2 className="text-xl font-sans font-extrabold text-stone-900 dark:text-white tracking-tight leading-normal">System Preferences</h2>
                <p className="text-stone-405 mt-1">Configure parameters for active notifications or database links.</p>
              </div>

              <div className="space-y-5">
                <div className="flex justify-between items-center py-3 border-b border-stone-50 dark:border-stone-855">
                  <div>
                    <h4 className="font-bold text-stone-850 dark:text-white leading-normal">Integrated Dark Mode</h4>
                    <span className="text-[10px] text-stone-410">Adapt layout for low light academic study.</span>
                  </div>
                  <ThemeToggle />
                </div>

                <div className="flex justify-between items-center py-3 border-b border-stone-50 dark:border-stone-855">
                  <div>
                    <h4 className="font-bold text-stone-850 dark:text-white leading-normal">Mock Key Handshakes</h4>
                    <span className="text-[10px] text-stone-410">AI counselor response uses Gemini fallback values.</span>
                  </div>
                  <span className="bg-emerald-50 dark:bg-emerald-950/25 border border-emerald-350 text-emerald-600 px-2.5 py-1 text-[9px] font-bold rounded-lg uppercase tracking-wider font-mono">
                    Online
                  </span>
                </div>

                <div className="flex justify-between items-center py-3 border-b border-stone-50 dark:border-stone-855">
                  <div>
                    <h4 className="font-bold text-stone-850 dark:text-white leading-normal">Active Session Token</h4>
                    <span className="text-[10px] text-stone-410 font-mono">SHA256 authenticated links</span>
                  </div>
                  <span className="text-[9px] font-mono p-1 bg-stone-100 dark:bg-stone-800 text-stone-500 rounded border">
                    {token?.split(".")[0].slice(0, 14) || "LOCAL_GUEST"}...
                  </span>
                </div>
              </div>
            </div>
          )}

        </main>

        {/* Workspace Sticky Footer counsel text banner */}
        <footer className="py-6 border-t border-stone-200/50 dark:border-stone-800 text-center text-xs text-stone-400 dark:text-stone-500 bg-white/40 dark:bg-stone-900/40 backdrop-blur-md transition-colors">
          <span>
            © 2026 EduGuide AI — KalKiOre. Designed for professional academic counsel and scholarship navigation.
          </span>
        </footer>

      </section>

      {/* MODAL DETAILED DRAWER: Scholarship details */}
      {selectedScholarship && (
        <div className="fixed inset-0 bg-stone-900/60 dark:bg-black/70 flex items-center justify-center p-6 z-50 animate-fade-in font-sans">
          <div className="bg-white dark:bg-stone-900 text-stone-800 dark:text-stone-100 rounded-3xl max-w-xl w-full p-6 space-y-5 shadow-2xl relative border border-stone-200 dark:border-stone-800">
            <div className="flex justify-between items-start">
              <div>
                <span className="text-[9px] font-bold text-indigo-600 dark:text-indigo-400 font-mono border border-indigo-200 dark:border-indigo-900 bg-indigo-50 dark:bg-indigo-950/50 px-2 py-0.5 rounded uppercase">
                  {selectedScholarship.provider}
                </span>
                <h3 className="font-sans font-bold text-lg text-stone-950 dark:text-white mt-1">{selectedScholarship.title}</h3>
              </div>
              <button
                onClick={() => setSelectedScholarship(null)}
                className="text-xs font-bold px-2.5 py-1 bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-750 rounded text-stone-500 dark:text-stone-400 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-stone-605 dark:text-stone-300 leading-relaxed">
              {selectedScholarship.description}
            </p>

            <div className="grid grid-cols-2 gap-4 bg-stone-50 dark:bg-stone-950 p-4 border border-stone-150 dark:border-stone-800 rounded-2xl">
              <div>
                <span className="text-[9px] font-semibold text-stone-400 uppercase">Eligibility Guidelines</span>
                <p className="text-xs font-semibold text-stone-800 dark:text-stone-200 leading-tight mt-1">{selectedScholarship.eligibility}</p>
              </div>
              <div>
                <span className="text-[9px] font-semibold text-stone-405 uppercase">Funding level benefits</span>
                <p className="text-xs font-bold text-indigo-650 dark:text-indigo-400 leading-tight mt-1">{selectedScholarship.amount}</p>
              </div>
              <div className="col-span-2 pt-2 border-t border-stone-150 dark:border-stone-800 text-xs font-medium text-stone-600 dark:text-stone-450 flex justify-between">
                <span>Application Deadline</span>
                <span className="font-bold text-red-600 dark:text-red-400 font-mono">{selectedScholarship.deadline}</span>
              </div>
            </div>

            <div className="flex gap-3 justify-end pt-2 text-xs">
              <button
                onClick={() => {
                  handleBookmarkToggle(selectedScholarship.id);
                  setSelectedScholarship(null);
                }}
                className="px-4 py-2 font-bold border border-stone-200 dark:border-stone-800 text-stone-700 dark:text-stone-350 bg-white dark:bg-stone-900 hover:bg-stone-50 dark:hover:bg-stone-850 transition rounded-xl cursor-pointer"
              >
                {savedScholarships.includes(selectedScholarship.id) ? "Saved (Starred)" : "Star & Save Scholarship"}
              </button>
              <button
                onClick={() => setSelectedScholarship(null)}
                className="px-4 py-2 font-bold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl cursor-pointer"
              >
                Acknowledge Details
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL DETAILED DRAWER: Entrance Exam details */}
      {selectedExam && (
        <div className="fixed inset-0 bg-stone-900/60 dark:bg-black/70 flex items-center justify-center p-6 z-50 animate-fade-in font-sans animate-fade-in">
          <div className="bg-white dark:bg-stone-900 text-stone-800 dark:text-stone-150 rounded-3xl max-w-xl w-full p-6 space-y-5 shadow-2xl relative border border-stone-200 dark:border-stone-800">
            <div className="flex justify-between items-start">
              <div>
                <span className="text-[9px] font-bold text-stone-500 font-mono uppercase tracking-widest">{selectedExam.category} Exam</span>
                <h3 className="font-sans font-bold text-lg text-stone-950 dark:text-white mt-1">{selectedExam.name}</h3>
                <p className="text-xs text-stone-400 font-normal">{selectedExam.fullTitle}</p>
              </div>
              <button
                onClick={() => setSelectedExam(null)}
                className="text-xs font-bold px-2.5 py-1 bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-755 rounded text-stone-500 dark:text-stone-400 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-stone-650 dark:text-stone-300 leading-relaxed">
              <span className="font-semibold text-stone-805 dark:text-white">Candidacy Rules:</span> {selectedExam.eligibility}
            </p>

            <div className="space-y-2 border-t border-stone-150 dark:border-stone-800 pt-3">
              <label className="block text-[10px] font-bold text-stone-420 uppercase tracking-widest">Syllabus Key Focus Areas</label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {selectedExam.syllabus.map((syl, i) => (
                  <div key={i} className="text-xs text-stone-700 dark:text-stone-300 bg-stone-50 dark:bg-stone-950 border border-stone-200/70 dark:border-stone-810 p-2.5 rounded-xl">
                    {syl}
                  </div>
                ))}
              </div>
            </div>

            <div className="border-t border-stone-150 dark:border-stone-800 pt-3 flex items-center justify-between text-xs font-sans">
              <div className="flex items-center space-x-1 text-stone-450">
                <Globe className="h-4 w-4 text-indigo-500" />
                <span>official website</span>
              </div>
              <a
                href={selectedExam.website}
                target="_blank"
                rel="noopener noreferrer"
                className="text-indigo-600 dark:text-indigo-400 font-bold hover:underline"
              >
                {selectedExam.website} ↗
              </a>
            </div>

            <div className="flex justify-end pt-2 text-xs">
              <button
                onClick={() => setSelectedExam(null)}
                className="px-4 py-2 font-bold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl cursor-pointer"
              >
                Close details
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Beautiful Slide-in Notification Toast Popup block */}
      {toast?.show && (
        <div
          id="system_reminders_toast"
          className="fixed bottom-6 right-6 z-50 bg-stone-950 dark:bg-stone-910 border border-stone-800 text-white rounded-2xl px-5 py-4 shadow-2xl flex items-center space-x-4 max-w-sm hover:scale-[1.02] transform transition-all duration-300 pointer-events-auto select-none animate-fade-in"
        >
          <div className="p-2 bg-indigo-600 text-white rounded-xl shrink-0">
            <BellRing className="h-4.5 w-4.5 animate-pulse" />
          </div>
          <div>
            <div className="font-sans text-xs font-bold leading-normal text-white">System Counseling Notice</div>
            <p className="font-sans text-[11px] text-stone-300 leading-normal mt-0.5">{toast.message}</p>
          </div>
        </div>
      )}

    </div>
  );
};
