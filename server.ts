/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import fs from "fs";
import crypto from "crypto";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

// Ensure environment load
import dotenv from "dotenv";
dotenv.config();

const PORT = 3000;
const DB_PATH = path.join(process.cwd(), "db.json");

// Define basic database structure
interface DatabaseSchema {
  users: Record<string, {
    id: string;
    fullName: string;
    email: string;
    passwordHash: string;
    mobileNumber?: string;
    profilePhoto?: string;
    hasCompletedProfile: boolean;
    profile?: any;
    createdAt: string;
  }>;
  tokens: Record<string, string>; // token -> userId
}

// Lazy init database
function getDb(): DatabaseSchema {
  if (!fs.existsSync(DB_PATH)) {
    const initialDb: DatabaseSchema = { users: {}, tokens: {} };
    fs.writeFileSync(DB_PATH, JSON.stringify(initialDb, null, 2));
    return initialDb;
  }
  try {
    const content = fs.readFileSync(DB_PATH, "utf-8");
    return JSON.parse(content);
  } catch (err) {
    console.error("Error reading db.json, resetting database", err);
    const initialDb: DatabaseSchema = { users: {}, tokens: {} };
    fs.writeFileSync(DB_PATH, JSON.stringify(initialDb, null, 2));
    return initialDb;
  }
}

function saveDb(db: DatabaseSchema) {
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2));
  } catch (err) {
    console.error("Error writing db.json", err);
  }
}

// Password hashing utility using built-in cryptographics
function hashPassword(password: string): string {
  return crypto.createHash("sha256").update(password).digest("hex");
}

// Initialize Gemini Client
let geminiClient: GoogleGenAI | null = null;
function getGemini(): GoogleGenAI {
  if (!geminiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      console.warn("WARNING: GEMINI_API_KEY environment variable is not set. Chat and roadmap operations might fail.");
    }
    geminiClient = new GoogleGenAI({
      apiKey: key || "",
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        }
      }
    });
  }
  return geminiClient;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "15mb" })); // supporting profile photo upload

  // -------------------------------------------------------------
  // API Routes
  // -------------------------------------------------------------

  // Authorization Middleware
  const authenticateUser = (req: any, res: any, next: any) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ error: "Unauthorized. Missing authorization token." });
    }
    const token = authHeader.split(" ")[1];
    const db = getDb();
    const userId = db.tokens[token];
    if (!userId || !db.users[userId]) {
      return res.status(401).json({ error: "Invalid or expired token." });
    }
    req.user = db.users[userId];
    next();
  };

  // Sign up
  app.post("/api/auth/register", (req, res) => {
    const { fullName, email, password, confirmPassword, mobileNumber } = req.body;
    
    if (!fullName || !email || !password || !confirmPassword) {
      return res.status(400).json({ error: "All core fields are required." });
    }
    if (password !== confirmPassword) {
      return res.status(400).json({ error: "Passwords do not match." });
    }

    const emailNormalized = email.trim().toLowerCase();
    const db = getDb();

    // Check if user exists
    const userExists = Object.values(db.users).some(u => u.email === emailNormalized);
    if (userExists) {
      return res.status(400).json({ error: "An account with this email already exists." });
    }

    const userId = crypto.randomUUID();
    const token = crypto.randomBytes(32).toString("hex");

    db.users[userId] = {
      id: userId,
      fullName: fullName.trim(),
      email: emailNormalized,
      passwordHash: hashPassword(password),
      mobileNumber: mobileNumber || "",
      hasCompletedProfile: false,
      createdAt: new Date().toISOString(),
    };

    db.tokens[token] = userId;
    saveDb(db);

    res.json({
      token,
      user: {
        id: userId,
        fullName: db.users[userId].fullName,
        email: db.users[userId].email,
        mobileNumber: db.users[userId].mobileNumber,
        hasCompletedProfile: false
      }
    });
  });

  // Log in
  app.post("/api/auth/login", (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required." });
    }

    const emailNormalized = email.trim().toLowerCase();
    const db = getDb();

    const user = Object.values(db.users).find(u => u.email === emailNormalized);
    if (!user || user.passwordHash !== hashPassword(password)) {
      return res.status(400).json({ error: "Invalid email or password." });
    }

    const token = crypto.randomBytes(32).toString("hex");
    db.tokens[token] = user.id;
    saveDb(db);

    res.json({
      token,
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        mobileNumber: user.mobileNumber,
        profilePhoto: user.profilePhoto,
        hasCompletedProfile: user.hasCompletedProfile,
        profile: user.profile
      }
    });
  });

  // Current session
  app.get("/api/auth/me", authenticateUser, (req: any, res) => {
    res.json({
      user: {
        id: req.user.id,
        fullName: req.user.fullName,
        email: req.user.email,
        mobileNumber: req.user.mobileNumber,
        profilePhoto: req.user.profilePhoto,
        hasCompletedProfile: req.user.hasCompletedProfile,
        profile: req.user.profile
      }
    });
  });

  // Update complete profile wizard
  app.post("/api/profile", authenticateUser, (req: any, res) => {
    const { academic, career, scholarship, exams, goals } = req.body;
    if (!academic || !career || !scholarship || !exams || !goals) {
      return res.status(400).json({ error: "Complete career profiling data is required." });
    }

    const db = getDb();
    const user = db.users[req.user.id];
    user.profile = { academic, career, scholarship, exams, goals };
    user.hasCompletedProfile = true;
    saveDb(db);

    res.json({
      success: true,
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        mobileNumber: user.mobileNumber,
        profilePhoto: user.profilePhoto,
        hasCompletedProfile: true,
        profile: user.profile
      }
    });
  });

  // Update profile photo
  app.post("/api/profile/photo", authenticateUser, (req: any, res) => {
    const { imageBase64 } = req.body;
    if (!imageBase64) {
      return res.status(400).json({ error: "Photo data stream is empty." });
    }

    const db = getDb();
    const user = db.users[req.user.id];
    user.profilePhoto = imageBase64;
    saveDb(db);

    res.json({ success: true, profilePhoto: imageBase64 });
  });

  // Fallback career counseling generator on offline/unconfigured API key
  const getFallbackCounsellorResponse = (user: any, profile: any, message: string): string => {
    const query = message.toLowerCase();
    const name = user.fullName || "Student";
    const stream = profile?.academic?.stream || "General";
    const percentage = profile?.academic?.percentage || 75;
    const dreamCareer = profile?.goals?.dreamCareer || "your chosen space";
    const income = profile?.scholarship?.annualFamilyIncome || 0;
    const state = profile?.scholarship?.state || "your state";

    const header = `📢 **[Awaiting Secrets Configuration]**
To unlock the full conversational power of the **Live Gemini 3.5 Flash** model, please add your **GEMINI_API_KEY** in the **Settings > Secrets** workspace panel in Google AI Studio.

*Meanwhile, here is your KalKiOre Guidance based on your active academic profile:*`;

    let body = "";

    if (query.includes("scholar") || query.includes("money") || query.includes("fee") || query.includes("fund") || query.includes("finance") || query.includes("cost") || query.includes("aid")) {
      body = `### 🎓 Tailored Scholarship Matches for ${name}
Based on your academic profile (${percentage}% score under a family income limit of ₹${income} annually), here are the most compatible matches for your stream:

`;
      if (stream === "Science") {
        body += `1. **INSPIRE Scholarship (DST, Govt of India)**:
   - *Amount*: Up to ₹80,000 per annum.
   - *Eligibility*: Natural & Basic Science courses (B.Sc./M.Sc.), strictly requires being in the top 1% of your Board examinations (typically aggregates >= 85-90%).
`;
        if (profile?.scholarship?.gender === "Female") {
          body += `2. **L'Oreal India "Young Women In Science"**:
   - *Amount*: Up to ₹2,50,050 for graduation studies in science.
   - *Eligibility*: Only female students with aggregate score above 85% in PCM/PCB stream.

3. **AICTE Pragati Scheme**:
   - *Amount*: ₹50,000 per year towards tuition/technical books.
   - *Eligibility*: Female students entering Class 1 engineering/diploma degrees.
`;
        }
      } else {
        body += `1. **Post-Matric Scholarship Scheme for Minorities**:
   - *Amount*: Up to ₹25,000 per year.
   - *Eligibility*: Available for students with family incomes under ₹2.0 Lakhs across Arts, Commerce, or Science streams.

2. **Aditya Birla Capital Scholarship**:
   - *Amount*: ₹60,000 one-time support.
   - *Eligibility*: High school or undergraduate course takers with aggregate scores above 60% and family income under ₹6.0 Lakhs.
`;
      }

      body += `
3. **LIC Golden Jubilee Foundation Scholarship**:
   - *Amount*: Up to ₹20,000 annually.
   - *Eligibility*: Minimum 60% aggregates in Class 12, with family income under ₹2.5 Lakhs.

**Action Plan**:
* Gather your Aadhaar certificate, marksheets, and official family income statements.
* Log in directly to the National Scholarship Portal (NSP) or matching portals to lock in your eligibility during active cycle windows.`;
    }
    else if (query.includes("exam") || query.includes("test") || query.includes("jee") || query.includes("neet") || query.includes("clat") || query.includes("cuet") || query.includes("gate") || query.includes("cat") || query.includes("syllabus")) {
      body = `### 📝 Key Entrance Exams Guidance for ${name}
Since your qualifying stream is **${stream}**, here are the key exams aligning with your aspirations:

`;
      if (stream === "Science") {
        body += `*   **JEE Main & Advanced**: For premium technological universities (IITs, NITs, and select Government institutes). Requires solid command of Mathematics, Physics, and Chemistry (PCM).
*   **NEET UG**: Recommended if you are pursuing Medicine/Biotechnology. Tests Biology, Physics, and Chemistry.
*   **NDA & NA Exam**: If you aspire to defense pipelines. Maths and general capability are highly tested.
`;
      } else if (stream === "Commerce") {
        body += `*   **CLAT (Common Law Admission Test)**: Direct entry to top National Law Universities (NLUs) in India. Focuses heavily on Logical Reasoning, Legal Aptitude, and English comprehension.
*   **CAT (Common Admission Test)**: Post-graduate path for administrative and MBA pipelines (IIMs). Tests numeric analysis, logical deduction, and verbal logic.
*   **CUET UG (Common University Entrance Test)**: Entryway to main Central Universities (like DU, BHU, JNU) for honors degrees in Commerce, Accounts, and Business Administration.
`;
      } else {
        body += `*   **CLAT (Law Exam)**: For premium legal honors programs. Highly compatible with English, History, and Social studies majors.
*   **CUET UG**: Gateway to top state and national universities for pure liberal arts majors, language courses, and public policy.
*   **UPSC Civil Services / State SSC**: Elite services options for administrative and government career tracks (requires graduation degree, fits all subjects).
`;
      }

      body += `
**Prep Tips**:
*   **Analyze Syllabus Maps**: Check the syllabus tab inside your KalKiOre dashboard to verify primary topics.
*   **Active Testing**: Allocate at least one mock assessment weekly under strict examination timers.`;
    }
    else if (query.includes("roadmap") || query.includes("path") || query.includes("prep") || query.includes("strategy") || query.includes("study") || query.includes("schedule")) {
      body = `### 🗺️ Calibration Strategy & Prep Tips for ${name}
To systematically achieve your dream career of **"${dreamCareer}"**, let's structure your studying routine:

1.  **Phase 1 (Concepts First - 40% time)**: Stop jumping straight to high-difficulty numerical problems or sample answers. Focus on building strong conceptual models using official textbooks or syllabus topics.
2.  **Phase 2 (Chapter-wise Evaluation - 30% time)**: Complete custom topical quizzes after finishing each module. This highlights memory weak-points instantly.
3.  **Phase 3 (Full-Length Mock Drills - 30% time)**: Simulate exam conditions (no phone, timed countdown, standard sheet) to master test stamina.

*Counselor's Tip:* Since your target is **${dreamCareer}**, prioritize consistency. A steady 3 hours of focused daily preparation easily beats sporadic 10-hour cram sessions. Check out your interactive **Strategic Roadmap** tab for active milestones!`;
    }
    else {
      body = `### 👋 Welcome to your AI Counseling Space, ${name}!
I am here to guide you through every transition of your academic career. Our database detects that you belong to the **${stream}** stream, scored **${percentage}%** in your preceding examinations, and aspire to a career in **"${dreamCareer}"**.

**What would you like to build strategy on today?**
*   **Financial Backup**: Ask me about active *scholarships* matching your annual income family thresholds.
*   **Exam Cracking**: Ask me details about *entrance exams*, domain syllabi, or direct application websites.
*   **Personalized Milestone Tracking**: Talk to me about your target study roadmaps and prep timelines.

*Tip:* Ask your question specifically (e.g., *"What civil services exams fit an Arts student?"* or *"What engineering scholarships are active?"*) and I'll display an exact matched checklist!`;
    }

    return `${header}\n\n${body}`;
  };

  // Gemini context-aware AI Counselor Chatbot
  app.post("/api/gemini/chat", authenticateUser, async (req: any, res) => {
    const { message, history } = req.body;
    if (!message) {
      return res.status(400).json({ error: "Message is required." });
    }

    const user = req.user;
    const profile = user.profile;

    // Build user profile snippet
    let profileContext = `The student is named ${user.fullName}.`;
    if (user.hasCompletedProfile && profile) {
      profileContext += `
- Academic details: Current qualification ${profile.academic.currentQualification}, Stream ${profile.academic.stream}, Board ${profile.academic.board}, Percentage score ${profile.academic.percentage}%.
- Core Career Interests: ${profile.career?.interests?.join(", ") || "None specified"}.
- Preferred Work Style: ${profile.career?.preferredWorkStyle || "None"}.
- Category: ${profile.scholarship?.category}, Annual Family Income: ₹${profile.scholarship?.annualFamilyIncome}, Home State: ${profile.scholarship?.state}, City: ${profile.scholarship?.city}, Gender: ${profile.scholarship?.gender || "Not specified"}.
- Exams preparing for: ${profile.exams?.preparingExams?.join(", ") || "None"}.
- Career Aspirations: Dream career is "${profile.goals?.dreamCareer}", target college types are "${profile.goals?.preferredCollegeType}". Short-term goal: "${profile.goals?.shortTermGoal}". Long-term goal: "${profile.goals?.longTermGoal}".
`;
    } else {
      profileContext += " Academic profile has not been filled out yet. Encourage them to fill their profile details so they get personalized counselor responses.";
    }

    const systemInstruction = `
You are KalKiOre AI, a specialized career counsellor. Help the student discover the best scholarships, exams, college paths, and daily roadmap tips.

**CRITICAL CRITERIA**:
1. You MUST be extremely logical about stream limitations.
   - If the student's stream is "Arts", do NOT recommend engineering (like JEE/GATE), technical AI research, or medicine (like NEET, medical colleges).
   - If the student's stream is "Commerce", do NOT recommend medicine or technical science courses. Emphasize finance, business management (CAT), accounting/CA, economics, and law (CLAT).
   - Only recommend science/tech paths to "Science" students.
2. Provide precise, brief, highly actionable responses. Make it encouragement, logical, and tailored. Use markdown bullets.
3. Reference practical scholarships (like NSP, INSPIRE) and exams (JEE, NEET, CLAT, CUET) matching their state and income limits when suitable.
`;

    // Fast-fail check or API Key presence check
    if (!process.env.GEMINI_API_KEY) {
      const fallbackReply = getFallbackCounsellorResponse(user, profile, message);
      return res.json({ reply: fallbackReply });
    }

    try {
      const g = getGemini();

      // Format previous logs to standard conversational structure
      const formattedContents: any[] = [
        { role: "user", parts: [{ text: `Here is my student profile context:\n${profileContext}\nLet's start the counselling session.` }] },
        { role: "model", parts: [{ text: `Acknowledge, I am your KalKiOre counselor. I will refer strictly to your academic stream (${profile?.academic?.stream || 'not filled yet'}) and goals to direct you correctly. How can I help you today?` }] }
      ];

      if (history && Array.isArray(history)) {
        history.forEach((msg: any) => {
          formattedContents.push({
            role: msg.sender === "user" ? "user" : "model",
            parts: [{ text: msg.text }]
          });
        });
      }

      // Append current message
      formattedContents.push({
        role: "user",
        parts: [{ text: message }]
      });

      const response = await g.models.generateContent({
        model: "gemini-3.5-flash",
        contents: formattedContents,
        config: {
          systemInstruction,
        }
      });

      res.json({ reply: response.text || "I was unable to respond. Please try again." });
    } catch (err: any) {
      console.error("Gemini AI API failure, serving rich fallback context:", err);
      const fallbackReply = getFallbackCounsellorResponse(user, profile, message);
      res.json({ reply: fallbackReply });
    }
  });

  // Gemini Structured Career Roadmap Diagram generator (outputs structured interactive hierarchy diagram)
  app.post("/api/gemini/roadmap", authenticateUser, async (req: any, res) => {
    const user = req.user;
    if (!user.hasCompletedProfile) {
      return res.status(400).json({ error: "Please complete your career profile before generating a professional roadmap." });
    }

    const profile = user.profile;
    const prompt = `
Generate a structured, logical career path nodes list for student "${user.fullName}" matching their parameters:
- Stream: ${profile.academic.stream}
- Qualification: ${profile.academic.currentQualification}
- Marks: ${profile.academic.percentage}%
- Interests: ${profile.career.interests.join(", ")}
- Target exams: ${profile.exams.preparingExams.join(", ")}
- Dream Career: ${profile.goals.dreamCareer}
- Short Term Goal: ${profile.goals.shortTermGoal}
- Long Term Goal: ${profile.goals.longTermGoal}

STRICT STREAM LOGIC: Since they study ${profile.academic.stream}, the stages must be logically aligned. DO NOT suggest science exam options if they are Arts/Commerce.

Construct exactly 4 consecutive chronological stages for their roadmap. Exclude speculative branches. Include precise titles, bullet points, milestones and duration.
`;

    try {
      const g = getGemini();
      const response = await g.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              roadmapTitle: { type: Type.STRING },
              description: { type: Type.STRING },
              stages: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING, description: "Sequential ID, e.g. 1, 2, 3, 4" },
                    title: { type: Type.STRING, description: "Display name of this roadmap milestone stage" },
                    description: { type: Type.STRING, description: "Brief overview of what to focus on during this period" },
                    duration: { type: Type.STRING, description: "Approximate time period (e.g., '1-2 Years', '3 Years')" },
                    milestones: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                      description: "List of 2-3 specific objective checklists to achieve"
                    },
                    counselorTips: { type: Type.STRING, description: "Direct advice matching their stream and goals for this stage" }
                  },
                  required: ["id", "title", "description", "duration", "milestones", "counselorTips"]
                }
              }
            },
            required: ["roadmapTitle", "description", "stages"]
          }
        }
      });

      const parsedRoadmap = JSON.parse(response.text || "{}");
      res.json(parsedRoadmap);
    } catch (err) {
      console.error("Roadmap generation failure:", err);
      // Fallback logical offline roadmap fallback
      const fallbackRoadmap = {
        roadmapTitle: `Career Pathway for ${profile.goals.dreamCareer || "Your Future"}`,
        description: `This is a robust custom strategic pathway designed specifically for ${profile.academic.stream} streams to achieve career satisfaction in ${profile.goals.dreamCareer || "your chosen sector"}.`,
        stages: [
          {
            id: "1",
            title: `Foundation Phase (${profile.academic.currentQualification})`,
            description: `Maximize your core knowledge in ${profile.academic.stream} and perfect regular foundational skills.`,
            duration: "1 Year",
            milestones: [
              `Maintain a strong GPA above ${profile.academic.percentage}%`,
              `Establish strong basic principles in ${profile.academic.stream === 'Science' ? 'PCM/PCB sciences' : profile.academic.stream === 'Commerce' ? 'Economics & Accounts' : 'Humanities & Social studies'}`
            ],
            counselorTips: "Focus strictly on strengthening your core conceptual understanding. This is crucial for cracking upcoming exams."
          },
          {
            id: "2",
            title: `Preparation & Examination Bridge`,
            description: `Targeted practice for major entrance and qualifying evaluations.`,
            duration: "1 Year",
            milestones: [
              profile.exams.preparingExams.length > 0 
                ? `Active preparatory mocks for ${profile.exams.preparingExams.join(", ")}` 
                : `Research entrance qualifications for ${profile.goals.dreamCareer}`,
              `Register and participate in relevant diagnostic test series regularly`
            ],
            counselorTips: "Consistency over cramming. Set aside fixed daily slots practice."
          },
          {
            id: "3",
            title: `Higher Education Accreditations`,
            description: `Enroll in a highly reputable institution aligned with ${profile.goals.preferredCollegeType || "Government"} universities.`,
            duration: "3-4 Years",
            milestones: [
              `Apply for matching scholarships to offset tuition expenses`,
              "Target relevant summer internships or experiential projects in your sector"
            ],
            counselorTips: "Engage closely with peer groups and professional student societies."
          },
          {
            id: "4",
            title: `Professional Transition & Landing`,
            description: `Bridge academic mastery with solid entry-level sector placements or specialized certifications.`,
            duration: "Ongoing",
            milestones: [
              `Refine resume and portfolio presenting your academic milestones`,
              `Apply for placement drives or civil exams matching your primary specialization`
            ],
            counselorTips: "Networking is as important as knowledge. Create specialized profiles on professional networks."
          }
        ]
      };
      res.json(fallbackRoadmap);
    }
  });

  // -------------------------------------------------------------
  // Vite Integration & Static File Serving
  // -------------------------------------------------------------

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`KalKiOre AI Server successfully running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
