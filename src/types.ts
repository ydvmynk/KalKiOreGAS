/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface User {
  id: string;
  fullName: string;
  email: string;
  mobileNumber?: string;
  profilePhoto?: string; // Base64 details
  hasCompletedProfile: boolean;
}

export interface AcademicDetails {
  currentQualification: string; // "10th" | "12th" | "Diploma" | "Graduation"
  stream: "Science" | "Commerce" | "Arts" | "None";
  board: "CBSE" | "ICSE" | "State Board" | "Other";
  percentage: number;
}

export interface CareerInterest {
  interests: string[]; // software, ai/ml, medicine, etc.
  preferredWorkStyle: "Technical" | "Creative" | "Analytical" | "Social" | "Leadership" | "";
}

export interface ScholarshipEligibility {
  category: "General" | "OBC" | "SC" | "ST" | "EWS";
  annualFamilyIncome: number;
  state: string;
  city: string;
  gender: "Male" | "Female" | "Other" | "";
}

export interface ExamPreferences {
  preparingExams: string[]; // JEE, NEET, CUET, CLAT, etc.
}

export interface Goals {
  dreamCareer: string;
  preferredCollegeType: "IIT" | "NIT" | "Government" | "Private" | "Abroad" | "Other" | "";
  shortTermGoal: string;
  longTermGoal: string;
}

export interface UserProfile {
  academic: AcademicDetails;
  career: CareerInterest;
  scholarship: ScholarshipEligibility;
  exams: ExamPreferences;
  goals: Goals;
}

export interface ChatMessage {
  id: string;
  sender: "user" | "bot";
  text: string;
  timestamp: string;
}

export interface Scholarship {
  id: string;
  title: string;
  provider: string;
  amount: string;
  deadline: string;
  eligibility: string;
  categoryLimit?: string[];
  streamLimit?: string[];
  maxIncome?: number;
  description: string;
}

export interface EntranceExam {
  id: string;
  name: string;
  fullTitle: string;
  category: string;
  stream: string;
  date: string;
  eligibility: string;
  website: string;
  syllabus: string[];
}
