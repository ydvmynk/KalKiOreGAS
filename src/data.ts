/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Scholarship, EntranceExam } from "./types";

export const STATES_AND_CITIES: Record<string, string[]> = {
  "Andhra Pradesh": ["Visakhapatnam", "Vijayawada", "Guntur", "Nellore", "Tirupati"],
  "Delhi": ["New Delhi", "Dwarka", "Rohini", "Saket", "Vasant Kunj"],
  "Gujarat": ["Ahmedabad", "Surat", "Vadodara", "Rajkot", "Gandhinagar"],
  "Karnataka": ["Bengaluru", "Mysuru", "Hubballi", "Mangaluru", "Belagavi"],
  "Maharashtra": ["Mumbai", "Pune", "Nagpur", "Thane", "Nashik", "Aurangabad"],
  "Punjab": ["Ludhiana", "Amritsar", "Jalandhar", "Patiala", "Bathinda"],
  "Rajasthan": ["Jaipur", "Jodhpur", "Udaipur", "Kota", "Ajmer"],
  "Tamil Nadu": ["Chennai", "Coimbatore", "Madurai", "Trichy", "Salem"],
  "Uttar Pradesh": ["Lucknow", "Kanpur", "Noida", "Agra", "Varanasi", "Ghaziabad"],
  "West Bengal": ["Kolkata", "Howrah", "Darjeeling", "Asansol", "Siliguri"]
};

export const STATES = Object.keys(STATES_AND_CITIES);

export const CAREER_OPTIONS = [
  { value: "Software Engineering", label: "Software Engineering", streams: ["Science"] },
  { value: "AI/ML", label: "Artificial Intelligence & ML", streams: ["Science"] },
  { value: "Medicine", label: "Medicine & Healthcare", streams: ["Science"] },
  { value: "Government Jobs", label: "Government Jobs (UPSC, SSC)", streams: ["Science", "Commerce", "Arts"] },
  { value: "Law", label: "Law/Legal Services", streams: ["Science", "Commerce", "Arts"] },
  { value: "Design", label: "Design, Fine Arts & Fashion", streams: ["Science", "Commerce", "Arts"] },
  { value: "Finance", label: "Finance, Banking & CA", streams: ["Commerce", "Science"] },
  { value: "Research", label: "Research & Pure Sciences", streams: ["Science"] },
  { value: "UPSC", label: "Civil Services (UPSC IAS)", streams: ["Science", "Commerce", "Arts"] },
  { value: "Defense", label: "Defense Services (Army, Navy, Air Force)", streams: ["Science", "Commerce", "Arts"] },
  { value: "Entrepreneurship", label: "Entrepreneurship & Business", streams: ["Science", "Commerce", "Arts"] },
];

export const ENTRANCE_EXAMS: EntranceExam[] = [
  {
    id: "jee",
    name: "JEE Main & Advanced",
    fullTitle: "Joint Entrance Examination",
    category: "Engineering",
    stream: "Science",
    date: "Main: January & April | Advanced: June",
    eligibility: "Class 12 pass or appearing with Physics, Chemistry, and Mathematics (PCM).",
    website: "https://jeemain.nta.nic.in",
    syllabus: ["Physics (Mechanics, Electromagnetism, Modern Physics)", "Chemistry (Physical, Organic, Inorganic)", "Mathematics (Algebra, Calculus, Coordinate Geometry)"]
  },
  {
    id: "neet",
    name: "NEET UG",
    fullTitle: "National Eligibility cum Entrance Test",
    category: "Medicine",
    stream: "Science",
    date: "First Sunday of May",
    eligibility: "Class 12 pass or appearing with Physics, Chemistry, Biology/Biotechnology (PCB) and English.",
    website: "https://neet.nta.nic.in",
    syllabus: ["Biology (Botany & Zoology)", "Physics (Class 11 & 12 topics)", "Chemistry (Class 11 & 12 topics)"]
  },
  {
    id: "cuet",
    name: "CUET UG",
    fullTitle: "Common University Entrance Test",
    category: "General Degrees",
    stream: "Any",
    date: "Mid-May",
    eligibility: "Class 12 pass or appearing from any recognized board.",
    website: "https://cuet.samarth.ac.in",
    syllabus: ["Language Test (Comprehension & Vocabulary)", "Domain-Specific Subjects (Stream specific)", "General Test (GK, Logical Reasoning, Quant)"]
  },
  {
    id: "clat",
    name: "CLAT",
    fullTitle: "Common Law Admission Test",
    category: "Law",
    stream: "Any",
    date: "December",
    eligibility: "Class 12 pass or appearing with minimum 45% marks (40% for SC/ST).",
    website: "https://consortiumofnlus.ac.in",
    syllabus: ["English Language", "Current Affairs & GK", "Legal Reasoning", "Logical Reasoning", "Quantitative Techniques"]
  },
  {
    id: "gate",
    name: "GATE",
    fullTitle: "Graduate Aptitude Test in Engineering",
    category: "Post-Graduate Technical",
    stream: "Science", // Requires engineering or science graduation
    date: "First/Second weekend of February",
    eligibility: "Requires ongoing or completed Engineering, Technology, Architecture, or Science Degree.",
    website: "https://gate.iitk.ac.in",
    syllabus: ["General Aptitude", "Engineering Mathematics", "Subject-Specific Technical Paper"]
  },
  {
    id: "cat",
    name: "CAT",
    fullTitle: "Common Admission Test",
    category: "Business Management (MBA)",
    stream: "Any",
    date: "Last Sunday of November",
    eligibility: "Graduation degree with at least 50% marks (45% for SC/ST/PwD).",
    website: "https://iimcat.ac.in",
    syllabus: ["Verbal Ability & Reading Comprehension (VARC)", "Data Interpretation & Logical Reasoning (DILR)", "Quantitative Ability (QA)"]
  },
  {
    id: "upsc",
    name: "UPSC Civil Services",
    fullTitle: "Union Public Service Commission Civil Services Examination",
    category: "Civil Services",
    stream: "Any",
    date: "Preliminary: May/June | Mains: September",
    eligibility: "Graduation degree from any stream. Age criteria 21-32 years.",
    website: "https://www.upsc.gov.in",
    syllabus: ["GS Paper I (History, Geography, Polity, Science, Env)", "GS Paper II / CSAT (Maths, Reasoning)", "Mains Descriptive Papers & Interview"]
  },
  {
    id: "ssc",
    name: "SSC CGL",
    fullTitle: "Staff Selection Commission Combined Graduate Level",
    category: "Central Govt Jobs",
    stream: "Any",
    date: "Tier I: July/August",
    eligibility: "Graduation degree in any discipline from a recognized university.",
    website: "https://ssc.nic.in",
    syllabus: ["General Intelligence & Reasoning", "General Awareness", "Quantitative Aptitude", "English Comprehension"]
  },
  {
    id: "nda",
    name: "NDA & NA Exam",
    fullTitle: "National Defence Academy & Naval Academy Examination",
    category: "Defence Services",
    stream: "Any", // Navy/Air Force requires Physics/Math science, Army accepts any stream
    date: "April & September",
    eligibility: "Class 12 pass or appearing. For Navy/Airforce, PCM stream is mandatory.",
    website: "https://www.upsc.gov.in",
    syllabus: ["Mathematics (Algebra, Trig, Calculus)", "General Ability Test (English, Physics, Chemistry, GK, Geography)"]
  }
];

export const SCHOLARSHIPS: Scholarship[] = [
  {
    id: "inspire",
    title: "INSPIRE Scholarship",
    provider: "Department of Science & Technology, India",
    amount: "₹80,000 per annum",
    deadline: "December 31st annually",
    eligibility: "Top 1% in Class 12 exams, pursue Natural/Basic Sciences regular B.Sc./M.Sc.",
    streamLimit: ["Science"],
    description: "Supports meritorious students pursuing natural and basic science degrees in India with a focus on scientific research."
  },
  {
    id: "national_postmatric",
    title: "Post Matric Scholarship Scheme for Minorities",
    provider: "Ministry of Minority Affairs",
    amount: "₹10,000 to ₹25,000 per annum",
    deadline: "November 30th annually",
    eligibility: "Class 11, 12, or higher students from Minority communities. Family income under ₹2.0 Lakhs. Marks >= 50%.",
    maxIncome: 200000,
    description: "Financial assistance to students of minority communities to complete higher education, including technical/professional courses."
  },
  {
    id: "loreal_girl_science",
    title: "L'Oreal India For Young Women In Science",
    provider: "L'Oreal India",
    amount: "₹2,50,000 total for graduation",
    deadline: "October 15th annually",
    eligibility: "Only Female candidates. Appled for Class 12 pass in Science current year. Minimum 85% in PCM/PCB. Family income under ₹6.0 Lakhs.",
    gender: "Female",
    streamLimit: ["Science"],
    maxIncome: 600000,
    description: "Empowers young women to pursue graduation degrees in any scientific field (pure sciences, engineering, medicine, etc.) at any recognized institute."
  } as any,
  {
    id: "aditya_birla_scholarship",
    title: "Aditya Birla Capital Scholarship",
    provider: "Aditya Birla Capital Foundation",
    amount: "Up to ₹60,000 one-time",
    deadline: "September 30th annually",
    eligibility: "Students list for Class 9 to 12 or graduation. Minimum 60% in previous terminal class. Family income under ₹6.0 Lakhs.",
    maxIncome: 600000,
    description: "A welfare initiative designed to provide financial aid and mentorship support to deserving, underprivileged students to continue their education."
  },
  {
    id: "lic_golden_jubilee",
    title: "LIC Golden Jubilee Scholarship",
    provider: "Life Insurance Corporation of India (LIC)",
    amount: "₹20,000 per annum",
    deadline: "December 15th annually",
    eligibility: "Class 12 pass with at least 60% marks. Family income under ₹2.5 Lakhs annually. Pursuing higher studies.",
    maxIncome: 250000,
    description: "Finances higher education in standard institutions/universities, including technical and vocational courses at ITIs."
  },
  {
    id: "aicte_pragati",
    title: "AICTE Pragati Scholarship for Girl Students",
    provider: "AICTE, Ministry of Education, Govt of India",
    amount: "₹50,000 per annum",
    deadline: "December 31st annually",
    eligibility: "Female students admitted to 1st year degree/diploma technical courses. Family income under ₹8.0 Lakhs.",
    gender: "Female",
    streamLimit: ["Science"], // Technical falls under science stream
    maxIncome: 800000,
    description: "A Government of India scheme acting to support young women pursuing technical education in recognized degree/diploma levels."
  } as any,
  {
    id: "ongc_merit",
    title: "ONGC Scholarship for Meritorious Students",
    provider: "ONGC Foundation",
    amount: "₹48,000 per annum",
    deadline: "March 10th annually",
    eligibility: "Belonging to OBC, SC, or ST categories. Pursuing professional courses like Engineering, MBAs, or Master degrees. Family income under ₹4.5 Lakhs.",
    categoryLimit: ["OBC", "SC", "ST"],
    maxIncome: 450000,
    description: "Provides financial backup to meritorious, socially disadvantaged student groups pursuing intensive higher-level vocational or tech studies."
  }
];

// Logic engine to filter valid examinations/scholarships based on academic profile
export function getRecommendedExams(profile: any): EntranceExam[] {
  if (!profile || !profile.academic || !profile.academic.stream) {
    return [];
  }
  const studentStream = profile.academic.stream; // "Science" | "Commerce" | "Arts" | "None"
  
  return ENTRANCE_EXAMS.filter(exam => {
    // If the exam is strictly stream-dependent, filter out logically (e.g. Science for JEE/NEET, non-science cannot do them)
    if (exam.stream !== "Any" && exam.stream !== studentStream) {
      return false;
    }
    
    // Check if science student is specifically PCM vs PCB
    // Wait, let's keep it safe. If Science stream, recommend CUET, CLAT, CAT, NDA, JEE, NEET, etc.
    // If Arts/Commerce stream, exclude JEE/NEET, recommend CUET, CLAT, CAT, UPSC, SSC, NDA, etc.
    return true;
  });
}

export function getRecommendedScholarships(profile: any): Scholarship[] {
  if (!profile || !profile.academic || !profile.academic.stream) {
    return [];
  }
  
  const studentStream = profile.academic.stream;
  const category = profile.scholarship.category; // "General" | "OBC" | "SC" | "ST" | "EWS"
  const income = Number(profile.scholarship.annualFamilyIncome) || 0;
  const gender = profile.scholarship.gender;
  const percentage = Number(profile.academic.percentage) || 0;

  return SCHOLARSHIPS.filter(sch => {
    // 1. Stream Check
    if (sch.streamLimit && sch.streamLimit.length > 0) {
      if (!sch.streamLimit.includes(studentStream)) {
        return false;
      }
    }
    
    // 2. Category Check
    if (sch.categoryLimit && sch.categoryLimit.length > 0) {
      if (!sch.categoryLimit.includes(category)) {
        return false;
      }
    }
    
    // 3. EWS Check can relate to income
    if (category === "EWS") {
      // EWS standard limit is ₹8.0 Lakhs, so usually they conform. Let's make EWS matches standard scholarships.
    }
    
    // 4. Income Check
    if (sch.maxIncome !== undefined && income > sch.maxIncome) {
      return false;
    }
    
    // 5. Gender Check
    const schGender = (sch as any).gender;
    if (schGender && schGender !== "" && schGender !== gender) {
      return false;
    }
    
    // 6. Merit Threshold (LIC and INSPIRE check percentage)
    if (sch.id === "inspire" && percentage < 85) return false;
    if (sch.id === "loreal_girl_science" && percentage < 85) return false;
    if (sch.id === "lic_golden_jubilee" && percentage < 60) return false;
    if (sch.id === "aditya_birla_scholarship" && percentage < 60) return false;

    return true;
  });
}
