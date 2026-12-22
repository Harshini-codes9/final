const dns = require('dns');
try { dns.setServers(['8.8.8.8', '1.1.1.1']); } catch (_) { }
require('dotenv').config({ path: __dirname + '/.env' });
const express = require("express");
const cors = require("cors");
const { MongoClient, ObjectId } = require("mongodb");
const { publishToTelegram } = require('./publishToTelegram');

const app = express();

const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI;


// =====================================================
// MIDDLEWARE
// =====================================================

app.use(cors({ origin: ['http://localhost:5173', 'http://127.0.0.1:5173'] }));
app.use(express.json({ limit: '10mb' }));


// =====================================================
// CHECK MONGODB CONNECTION STRING
// =====================================================

if (!MONGO_URI) {
  console.error("❌ MONGO_URI is missing from .env");
  process.exit(1);
}


// =====================================================
// MONGODB
// =====================================================

const client = new MongoClient(MONGO_URI);

let db;


// =====================================================
// CONNECT TO DATABASE
// =====================================================

async function connectDatabase() {
  try {

    await client.connect();

    db = client.db("saami");

    await db.command({
      ping: 1,
    });

    console.log("✅ MongoDB connected successfully!");
    console.log("📁 Database: saami");

  } catch (error) {

    console.error("❌ MongoDB connection failed:");
    console.error(error.message);
    console.error("⚠️ Backend starting without MongoDB.");

  }
}


// =====================================================
// HOME / SERVER TEST
// =====================================================

app.get("/", (req, res) => {

  res.json({
    message: "SAAMI Backend is running 🚀",
    database: db
      ? "Connected"
      : "Not connected",
  });

});


// =====================================================
// MONGODB TEST
// =====================================================

app.get("/api/test-db", async (req, res) => {

  try {

    const result = await db.command({
      ping: 1,
    });

    res.json({
      success: true,
      message: "MongoDB is working! 🎉",
      database: "saami",
      result,
    });

  } catch (error) {

    res.status(500).json({
      success: false,
      message: "MongoDB test failed",
      error: error.message,
    });

  }

});


// =====================================================
// CREATE USER
// =====================================================

app.post("/api/users", async (req, res) => {

  try {

    const { name, email } = req.body;

    if (!name || !email) {

      return res.status(400).json({
        success: false,
        message: "Name and email are required",
      });

    }


    if (!db) {
      console.log("⚠️ MongoDB not connected, returning mock response for user creation.");
      return res.status(201).json({
        success: true,
        message: "Mock user created successfully!",
        token: "mock-jwt-token-saami-auth",
        user: {
          _id: "user_test_1",
          id: "user_test_1",
          name: name.trim(),
          email: email.toLowerCase().trim()
        }
      });
    }

    const usersCollection =
      db.collection("users");

    const cleanEmail =
      email.toLowerCase().trim();


    const existingUser =
      await usersCollection.findOne({
        email: cleanEmail,
      });


    if (existingUser) {

      return res.status(409).json({
        success: false,
        message: "User already exists",
        user: existingUser,
      });

    }


    const newUser = {

      name: name.trim(),

      email: cleanEmail,

      createdAt: new Date(),

    };


    const result =
      await usersCollection.insertOne(
        newUser
      );


    res.status(201).json({

      success: true,

      message:
        "User created successfully!",

      user: {

        _id: result.insertedId,

        ...newUser,

      },

    });

  } catch (error) {

    console.error(
      "❌ Error creating user:",
      error.message
    );

    res.status(500).json({

      success: false,

      message:
        "Failed to create user",

      error: error.message,

    });

  }

});


// =====================================================
// LOGIN USER
// =====================================================

app.post("/api/login", async (req, res) => {

  try {

    const { email } = req.body;


    // -----------------------------------------------
    // VALIDATION
    // -----------------------------------------------

    if (!email) {

      return res.status(400).json({

        success: false,

        message:
          "Email is required",

      });

    }


    // -----------------------------------------------
    // FIND USER
    // -----------------------------------------------

    if (!db) {
      console.log("⚠️ MongoDB not connected, returning mock response for user login.");
      return res.json({
        success: true,
        message: "Mock login successful!",
        token: "mock-jwt-token-saami-auth",
        user: {
          _id: "user_test_1",
          id: "user_test_1",
          name: "Test User",
          email: email.toLowerCase().trim()
        }
      });
    }

    const usersCollection =
      db.collection("users");

    const cleanEmail =
      email.toLowerCase().trim();


    const user =
      await usersCollection.findOne({
        email: cleanEmail,
      });


    // -----------------------------------------------
    // USER NOT FOUND
    // -----------------------------------------------

    if (!user) {

      return res.status(404).json({

        success: false,

        message:
          "No account found with this email",

      });

    }


    // -----------------------------------------------
    // LOGIN SUCCESSFUL
    // -----------------------------------------------

    console.log(
      "✅ User logged in:",
      user.email
    );

    console.log(
      "🆔 User ID:",
      user._id.toString()
    );


    res.json({

      success: true,

      message:
        "Login successful!",

      user: {

        _id: user._id,

        name: user.name,

        email: user.email,

      },

    });

  } catch (error) {

    console.error(
      "❌ Login error:",
      error.message
    );

    res.status(500).json({

      success: false,

      message:
        "Login failed",

      error: error.message,

    });

  }

});


// =====================================================
// CREATE COMPANY
// =====================================================

app.post("/api/companies", async (req, res) => {

  try {

    const {
      userId,
      name,
      industry,
      description,
      audience,
      tone,
      products,
      platforms,
    } = req.body;


    // -----------------------------------------------
    // VALIDATION
    // -----------------------------------------------

    if (
      !userId ||
      !name ||
      !industry ||
      !description ||
      !audience ||
      !tone ||
      !products ||
      !platforms ||
      !Array.isArray(platforms) ||
      platforms.length === 0
    ) {

      return res.status(400).json({

        success: false,

        message:
          "Please complete all company setup fields",

      });

    }


    // -----------------------------------------------
    // CHECK USER ID
    // -----------------------------------------------

    if (!ObjectId.isValid(userId)) {

      return res.status(400).json({

        success: false,

        message:
          "Invalid user ID",

      });

    }


    // -----------------------------------------------
    // VERIFY USER EXISTS
    // -----------------------------------------------

    const usersCollection =
      db.collection("users");


    const user =
      await usersCollection.findOne({

        _id:
          new ObjectId(userId),

      });


    if (!user) {

      return res.status(404).json({

        success: false,

        message:
          "User not found",

      });

    }


    // -----------------------------------------------
    // COMPANIES COLLECTION
    // -----------------------------------------------

    const companiesCollection =
      db.collection("companies");


    // -----------------------------------------------
    // CREATE COMPANY
    // -----------------------------------------------

    const newCompany = {

      userId:
        new ObjectId(userId),

      name:
        name.trim(),

      industry:
        industry.trim(),

      description:
        description.trim(),

      audience:
        audience.trim(),

      tone:
        tone.trim(),

      products:
        products.trim(),

      platforms,

      createdAt:
        new Date(),

      updatedAt:
        new Date(),

    };


    // -----------------------------------------------
    // INSERT COMPANY
    // -----------------------------------------------

    const result =
      await companiesCollection.insertOne(
        newCompany
      );


    // -----------------------------------------------
    // RESPONSE
    // -----------------------------------------------

    res.status(201).json({

      success: true,

      message:
        "Company created successfully!",

      company: {

        _id:
          result.insertedId,

        ...newCompany,

      },

    });

  } catch (error) {

    console.error(
      "❌ Error creating company:",
      error.message
    );

    res.status(500).json({

      success: false,

      message:
        "Failed to create company",

      error: error.message,

    });

  }

});


// =====================================================
// GET COMPANIES FOR A USER
// =====================================================

app.get(
  "/api/companies/:userId",
  async (req, res) => {

    try {

      const { userId } =
        req.params;


      // -----------------------------------------------
      // VALIDATE USER ID
      // -----------------------------------------------

      if (!ObjectId.isValid(userId)) {

        return res.status(400).json({

          success: false,

          message:
            "Invalid user ID",

        });

      }


      // -----------------------------------------------
      // FIND ONLY THIS USER'S COMPANIES
      // -----------------------------------------------

      const companies =
        await db
          .collection("companies")
          .find({

            userId:
              new ObjectId(userId),

          })
          .sort({

            createdAt: -1,

          })
          .toArray();


      // -----------------------------------------------
      // RESPONSE
      // -----------------------------------------------

      res.json({

        success: true,

        count:
          companies.length,

        companies,

      });

    } catch (error) {

      console.error(
        "❌ Error fetching companies:",
        error.message
      );

      res.status(500).json({

        success: false,

        message:
          "Failed to fetch companies",

        error: error.message,

      });

    }

  }
);


// =====================================================
// POSTER GENERATION HELPER
// =====================================================

async function generatePosterData(topic, brandName = "SAAMI", platform = "Instagram", tone = "Professional") {
  const apiKey = process.env.GEMINI_API_KEY;
  const lowerTopic = (topic || "").toLowerCase();
  const cleanTopicUpper = (topic || "TRENDING TOPIC").toUpperCase();

  // ============================================================
  // DOMAIN-ACCURATE PROFILES (EDTECH & DIVERSE INDUSTRIES)
  // ============================================================
  let characterTheme = "mentor";
  let characterPrompt = "isolated portrait of cheerful academic mentor holding tablet, bright clean studio background, professional headshot photo";
  let topicTitle = `${cleanTopicUpper}?`;
  let hookPrefix = "LOOKING FOR";
  let highlightHook = "RELIABLE INFORMATION";
  let subHeader = `Follow our official ${platform || 'Instagram'} channel for complete guidance.`;
  let sloganBadge = "YOUR JOURNEY • OUR GUIDANCE • YOUR SUCCESS!";
  let bulletPoints = [];

  if (lowerTopic.includes("neet") || lowerTopic.includes("mbbs") || lowerTopic.includes("medical") || lowerTopic.includes("doctor")) {
    characterTheme = "doctor";
    characterPrompt = "isolated portrait of smiling friendly young female indian doctor with stethoscope and white medical coat, studio lighting, clean bright background, professional headshot photo";
    topicTitle = lowerTopic.includes("pg") ? "NEET PG 2026?" : "NEET UG 2026?";
    highlightHook = "RELIABLE INFORMATION";
    sloganBadge = "HIGH-YIELD STRATEGY • EXPERT ADMISSIONS • SUCCESS";
    bulletPoints = [
      { title: "COLLEGE CUT-OFFS", desc: "Previous year AIQ and State Quota closing ranks", icon: "chart", color: "#6C5CE7" },
      { title: "NEET EXAM & COUNSELLING UPDATES", desc: "MCC Round 1, 2 & Mop-up notification alerts", icon: "bell", color: "#0984E3" },
      { title: "COLLEGE-WISE DETAILS", desc: "Seat matrix, hospital beds, patient load & campus info", icon: "building", color: "#00CEC9" },
      { title: "FEE STRUCTURE & BOND DETAILS", desc: "State-wise mandatory rural service bond & fees", icon: "currency", color: "#00B894" },
      { title: "LIVE SESSIONS BY DOCTORS", desc: "Real-time clinical strategy & doubt clearing with residents", icon: "video", color: "#E17055" },
      { title: "HONEST COLLEGE REVIEWS", desc: "Authentic insights from current interns and doctors", icon: "chat", color: "#E84393" },
      { title: "BRANCH EXPOSURE", desc: "Clinical vs non-clinical specializations & career demand", icon: "briefcase", color: "#0984E3" },
      { title: "COMPLETE COUNSELLING SUPPORT", desc: "Step-by-step choice filling & document checklist", icon: "check", color: "#6C5CE7" },
      { title: "EXAM PAPER ANALYSIS", desc: "High-yield chapter weightage, difficulty trends & NCERT tricks", icon: "file-text", color: "#00B894" }
    ];
  } else if (lowerTopic.includes("jee") || lowerTopic.includes("iit") || lowerTopic.includes("nit") || lowerTopic.includes("engineering")) {
    characterTheme = "student";
    characterPrompt = "isolated portrait of cheerful smart indian male student in university hoodie holding tech laptop, bright clean studio background, professional headshot photo";
    topicTitle = "JEE MAIN & ADVANCED 2026?";
    highlightHook = "EXPERT BLUEPRINT";
    sloganBadge = "PERCENTILE BOOST • JOSAA COUNSELLING • TOP IITs";
    bulletPoints = [
      { title: "PERCENTILE VS RANK BENCHMARKS", desc: "Shift-wise marks vs percentile trends and normalisation", icon: "chart", color: "#6C5CE7" },
      { title: "TOP NIT & IIT CUT-OFFS", desc: "Category-wise closing ranks for CSE, AI, and core branches", icon: "bell", color: "#0984E3" },
      { title: "JOSAA & CSAB COUNSELLING", desc: "Seat allocation matrix, choice locking & document checklist", icon: "building", color: "#00CEC9" },
      { title: "BRANCH SELECTION GUIDE", desc: "Computer Science, AI, ECE vs Core Engineering scope", icon: "currency", color: "#00B894" },
      { title: "LIVE TOPPER MASTERCLASSES", desc: "Problem solving hacks and speed tricks by IITian mentors", icon: "video", color: "#E17055" },
      { title: "CAMPUS PLACEMENT STATS", desc: "Verified median CTCs, top recruiters & internship stats", icon: "chat", color: "#E84393" },
      { title: "HIGH-YIELD PHYSICS & MATH", desc: "Weightage trends, formula sheets & key derivations", icon: "briefcase", color: "#0984E3" },
      { title: "1-ON-1 MENTORSHIP CALLS", desc: "Personalized score improvement & time management", icon: "check", color: "#6C5CE7" },
      { title: "PREVIOUS YEAR PAPER DRILLS", desc: "Shift-wise difficulty level and shortcut tricks", icon: "file-text", color: "#00B894" }
    ];
  } else if (lowerTopic.includes("upsc") || lowerTopic.includes("ias") || lowerTopic.includes("civil") || lowerTopic.includes("govt")) {
    characterTheme = "mentor";
    characterPrompt = "isolated portrait of confident dignified indian scholar in formal blazer holding books, bright clean studio background, professional portrait photo";
    topicTitle = "UPSC CSE 2026?";
    highlightHook = "TOPPER BLUEPRINT";
    sloganBadge = "PRELIMS TO MAINS • ANSWER WRITING • DAF PREP";
    bulletPoints = [
      { title: "PRELIMS CUT-OFF PATTERNS", desc: "GS Paper 1 category cut-offs & CSAT qualifying tricks", icon: "chart", color: "#6C5CE7" },
      { title: "DAILY EDITORIAL DECODE", desc: "The Hindu & Indian Express key analytical points", icon: "bell", color: "#0984E3" },
      { title: "MAINS ANSWER WRITING", desc: "Intro-body-conclusion templates with maps & diagrams", icon: "building", color: "#00CEC9" },
      { title: "OPTIONAL SUBJECT SELECTION", desc: "Scoring trends across PSIR, Geography, Sociology", icon: "currency", color: "#00B894" },
      { title: "CURRENT AFFAIRS CAPSULES", desc: "Monthly PIB, Yojana & Kurukshetra compilations", icon: "video", color: "#E17055" },
      { title: "TOPPER COPY EVALUATIONS", desc: "Detailed analysis of rank 1-50 answer scripts", icon: "chat", color: "#E84393" },
      { title: "ETHICS & ESSAY TEMPLATES", desc: "Frameworks and quotes for scoring 130+ marks in GS4", icon: "briefcase", color: "#0984E3" },
      { title: "DAF & INTERVIEW GUIDANCE", desc: "Personality test guidance with retired civil servants", icon: "check", color: "#6C5CE7" },
      { title: "WEEKLY ANSWER EVALUATION", desc: "1-on-1 feedback on your handwritten daily answers", icon: "file-text", color: "#00B894" }
    ];
  } else if (lowerTopic.includes("code") || lowerTopic.includes("developer") || lowerTopic.includes("python") || lowerTopic.includes("tech") || lowerTopic.includes("software")) {
    characterTheme = "developer";
    characterPrompt = "isolated portrait of confident modern tech software engineer holding sleek laptop, smart casual attire, clean bright studio background, professional headshot photo";
    topicTitle = "FULL-STACK AI & TECH 2026?";
    highlightHook = "PRACTICAL ROADMAP";
    sloganBadge = "SYSTEM DESIGN • LEETCODE DRILLS • FAANG OFFERS";
    bulletPoints = [
      { title: "FULL-STACK ROADMAP", desc: "Modern JavaScript, React, Node.js & cloud deployment", icon: "chart", color: "#6C5CE7" },
      { title: "PORTFOLIO PROJECTS", desc: "Production-ready GitHub repos that recruiters love", icon: "bell", color: "#0984E3" },
      { title: "DATA STRUCTURES & ALGORITHMS", desc: "Top 100 LeetCode interview patterns for tech giants", icon: "building", color: "#00CEC9" },
      { title: "SYSTEM DESIGN MASTERCLASS", desc: "Microservices, load balancing & database scaling", icon: "currency", color: "#00B894" },
      { title: "1-ON-1 CODE REVIEWS", desc: "Detailed feedback from senior FAANG engineers", icon: "video", color: "#E17055" },
      { title: "MOCK TECH INTERVIEWS", desc: "Live coding sessions with constructive scoring", icon: "chat", color: "#E84393" },
      { title: "RESUME & LINKEDIN REVAMP", desc: "ATS-beating resumes that land recruiter DMs", icon: "briefcase", color: "#0984E3" },
      { title: "AI & AGENT WORKFLOWS", desc: "Building real-world LLM & AI agent microservices", icon: "check", color: "#6C5CE7" },
      { title: "PLACEMENT ASSISTANCE", desc: "Direct referrals and interview prep until you get hired", icon: "file-text", color: "#00B894" }
    ];
  } else {
    // Universal company default
    characterTheme = "business";
    characterPrompt = "isolated portrait of creative marketing strategist entrepreneur in modern blazer, confident smile, clean white studio background, professional headshot photo";
    topicTitle = `${cleanTopicUpper}?`;
    bulletPoints = [
      { title: `${cleanTopicUpper} BENCHMARKS`, desc: "Key performance metrics and market trends", icon: "chart", color: "#6C5CE7" },
      { title: "INDUSTRY UPDATES & ALERTS", desc: "Real-time regulatory & strategic announcements", icon: "bell", color: "#0984E3" },
      { title: "STRATEGIC ROADMAP", desc: "Step-by-step implementation and milestones", icon: "building", color: "#00CEC9" },
      { title: "RESOURCE OPTIMIZATION", desc: "Budget allocation, cost savings & ROI analysis", icon: "currency", color: "#00B894" },
      { title: "EXPERT MASTERCLASSES", desc: "Interactive sessions with industry specialists", icon: "video", color: "#E17055" },
      { title: "PEER CASE STUDIES", desc: "Real-world breakdowns of high performers", icon: "chat", color: "#E84393" },
      { title: "FUTURE SCOPE & OUTLOOK", desc: "Emerging opportunities and market demand", icon: "briefcase", color: "#0984E3" },
      { title: "1-ON-1 ADVISORY SUPPORT", desc: "Tailored strategic guidance for your business", icon: "check", color: "#6C5CE7" },
      { title: "ACTIONABLE PLAYBOOKS", desc: "Detailed checklists, frameworks & templates", icon: "file-text", color: "#00B894" }
    ];
  }

  const characterImageUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(characterPrompt)}?width=600&height=800&seed=42&nologo=true`;

  const fallbackData = {
    hookPrefix,
    highlightHook,
    topicTitle,
    subHeader,
    sloganBadge,
    brandName: brandName || "SAAMI Xpert",
    categoryTitle: "WHAT YOU'LL GET ON OUR CHANNEL:",
    bulletPoints,
    characterTheme,
    characterImageUrl,
    phoneMockup: {
      handle: `@${(brandName || 'saami').toLowerCase().replace(/[^a-z0-9]/g, '_')}_official`,
      followers: "128K",
      posts: "340",
      headline: `${cleanTopicUpper} Guide`,
      bio: `Your trusted community for ${topic || 'learning'} • Daily insights, updates & live sessions`
    },
    footerTagline: `Stay informed. Stay ahead with ${brandName || 'SAAMI'}.`,
    ctaButtonText: "FOLLOW US NOW!",
    ctaPlatform: platform || "Instagram",
    primaryColor: "#0F172A",
    accentColor: "#7C3AED"
  };

  if (!apiKey) {
    return fallbackData;
  }

  try {
    const prompt = `You are a world-class social media creative director.
Generate a structured high-impact marketing flyer / poster breakdown for:
Topic: "${topic}"
Brand Name: "${brandName || 'SAAMI'}"
Platform: "${platform || 'Instagram'}"
Tone: "${tone || 'Professional'}"

Return a JSON object with this exact schema:
{
  "hookPrefix": "LOOKING FOR",
  "highlightHook": "RELIABLE INFORMATION",
  "topicTitle": "${cleanTopicUpper}?",
  "subHeader": "Follow our official channel for complete guidance.",
  "sloganBadge": "YOUR JOURNEY • OUR GUIDANCE • YOUR SUCCESS!",
  "brandName": "${brandName || 'SAAMI'}",
  "categoryTitle": "WHAT YOU'LL GET ON OUR CHANNEL:",
  "bulletPoints": [
    { "title": "UPPERCASE SHORT TITLE", "desc": "Clear concise 4-7 word description", "icon": "chart|bell|building|currency|video|chat|briefcase|check|file-text|award", "color": "#HEX" }
  ],
  "phoneMockup": {
    "handle": "@handle_official",
    "followers": "128K",
    "posts": "340",
    "headline": "Short Channel Name",
    "bio": "One sentence channel bio"
  },
  "footerTagline": "Stay informed. Stay ahead with ${brandName || 'SAAMI'}.",
  "ctaButtonText": "FOLLOW US NOW!",
  "ctaPlatform": "${platform || 'Instagram'}"
}

Ensure "bulletPoints" contains exactly 8 to 9 specific, practical bullet points tailored to the topic "${topic}".
Output ONLY the JSON object.`;

    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=${apiKey}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: "application/json" }
      })
    });

    if (response.ok) {
      const data = await response.json();
      const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;
      if (rawText) {
        const parsed = JSON.parse(rawText);
        return {
          ...fallbackData,
          ...parsed,
          characterTheme,
          characterImageUrl: parsed.characterImageUrl || characterImageUrl,
          bulletPoints: (parsed.bulletPoints && parsed.bulletPoints.length >= 6) ? parsed.bulletPoints : fallbackData.bulletPoints
        };
      }
    }
  } catch (err) {
    console.warn("⚠️ Gemini poster synthesis error, using high-converting fallback:", err.message);
  }

  return fallbackData;
}


// =====================================================
// POSTER GENERATION ENDPOINT
// =====================================================

app.post("/api/generate-poster", async (req, res) => {
  try {
    const { topic, brandName, platform, tone, audience } = req.body;
    const posterData = await generatePosterData(topic, brandName, platform, tone);

    res.json({
      success: true,
      poster: posterData,
      topic: topic || "NEET exam"
    });
  } catch (error) {
    console.error("POSTER API ERROR:", error.message);
    res.status(500).json({ error: error.message });
  }
});


// =====================================================
// =====================================================
// FALLBACK CONTENT SYNTHESIZER
// =====================================================

function generateFallbackContent(topic, platform = "LinkedIn", contentType = "Social Post", tone = "Professional", audience = "General") {
  const cleanTopic = (topic || "Leadership & Growth").trim();
  const lower = cleanTopic.toLowerCase();
  const hashtagBase = cleanTopic.replace(/[^a-zA-Z0-9]/g, '');

  if (lower.includes("neet") || lower.includes("mbbs") || lower.includes("medical")) {
    return `🩺 Cracking ${cleanTopic}: The High-Yield Strategy Blueprint

For medical aspirants preparing for ${cleanTopic}, success isn't just about reading more hours—it's about clinical precision in your revision.

Here are the 4 high-yield pillars top scorers follow:

1️⃣ **NCERT Mastery as the Baseline**: 90%+ of Biology questions are line-by-line NCERT extractions. Treat diagrams, summaries, and scientist notes as non-negotiables.
2️⃣ **Active Recall over Passive Rereading**: Solve chapter-wise PYQs within a strict 45-second timer per question to build exam temperament and speed.
3️⃣ **Mistake Book Maintenance**: Log every single negative mark into 3 buckets: Conceptual Gap, Calculation Error, or Misreading. Review this weekly.
4️⃣ **Counselling & Cut-off Awareness**: Understand AIQ (15%) vs State Quota (85%) closing ranks early so your score target matches your dream college.

💡 **Key Takeaway**: Consistent high-intensity mocks combined with ruthless error analysis beats scattered reading every time.

What is your current test score target for ${cleanTopic}? Drop your thoughts below! 👇

#NEET2026 #MedicalAspirants #DoctorJourney #NEETPrep #AdmissionsGuidance`;
  }

  if (lower.includes("jee") || lower.includes("iit") || lower.includes("engineering")) {
    return `⚡ Scaling Your Percentile in ${cleanTopic}: The Engineering Playbook

To cross the 99 percentile mark in ${cleanTopic}, mastering problem-solving speed and concept application is everything.

Here is the 4-phase strategy followed by top rankers:

1️⃣ **High-Weightage Chapters First**: Prioritize Calculus, Coordinate Geometry, Modern Physics, Electrodynamics & Coordination Chemistry for guaranteed score yield.
2️⃣ **Timed Mixed-Syllabus Quizzes**: Shift away from single-chapter tests to 3-hour full syllabus mocks to train your brain across topic switches.
3️⃣ **Reverse Engineering PYQs**: Solve the last 5 years of JEE Main shifts to identify repeating question templates and trap options.
4️⃣ **JOSAA & Branch Strategy**: Balance branch preference (CSE/AI/ECE) with college prestige (Top 7 IITs & Top NITs) to maximize placement ROI.

💡 **Pro Tip**: Speed comes from clarity of first principles, not rushed calculations.

Which subject is your strongest scoring area right now? Let's discuss in the comments! 👇

#JEE2026 #IITJEE #JEEMain #EngineeringAspirants #JOSAA`;
  }

  if (lower.includes("upsc") || lower.includes("ias") || lower.includes("civil")) {
    return `🏛️ Mastering ${cleanTopic}: The Structured Civil Services Roadmap

Clearing the Civil Services examination requires transforming vast syllabus content into concise, reproducible answer templates.

Here are the 4 non-negotiable disciplines for ${cleanTopic}:

1️⃣ **Static Foundation + Dynamic Integration**: Never read current affairs in isolation. Connect every news event directly to your GS1, GS2, and GS3 syllabus headers.
2️⃣ **Daily Answer Writing (30-Min Drill)**: Structure every answer with a punchy intro, balanced body with diagrams/data points, and a constitutional/forward-looking conclusion.
3️⃣ **Optional Subject Supremacy**: Your optional accounts for 500 marks. Complete 100% syllabus notes and 2 full revision cycles before Prelims.
4️⃣ **CSAT Safety Margin**: Practice comprehension and reasoning weekly to ensure qualifying CSAT never becomes an unexpected bottleneck.

💡 **Guiding Principle**: It is not the person who reads the most books who clears UPSC, but the one who revises standard resources 10 times.

What is your chosen optional subject for this cycle? Share your journey below! 👇

#UPSC2026 #CivilServices #IASPreparation #MainsAnswerWriting #CurrentAffairs`;
  }

  if (lower.includes("code") || lower.includes("developer") || lower.includes("python") || lower.includes("software") || lower.includes("ai")) {
    return `💻 The 2026 Full-Stack & AI Roadmap for ${cleanTopic}

The tech hiring landscape is evolving rapidly—recruiters aren't looking for tutorial followers; they want engineers who ship scalable systems.

Here is how to position yourself in the top 5% of candidates:

1️⃣ **Production-Grade Project Repos**: Build 2 full-stack applications with user auth, database indexing, rate limiting, and CI/CD pipelines instead of 10 clone apps.
2️⃣ **Algorithmic Patterns (Not Memorization)**: Master the top 15 LeetCode patterns (Two Pointers, Sliding Window, Top-K, Graph BFS/DFS) rather than grinding 500 random problems.
3️⃣ **System Design Fluency**: Understand caching (Redis), asynchronous queues (Kafka/RabbitMQ), and database trade-offs (SQL vs NoSQL).
4️⃣ **AI & Agent Integration**: Learn to build real AI features using LLM APIs, function calling, vector embeddings, and autonomous workflows.

💡 **Takeaway**: Code that solves business problems gets you hired faster than any certificate.

What is the most interesting project you are currently building? Share your repo or ideas below! 👇

#SoftwareEngineering #WebDevelopment #Python #GenerativeAI #TechCareers`;
  }

  // Universal Fallback
  const hashtags = `#${hashtagBase} #${(platform || 'Growth').replace(/[^a-zA-Z0-9]/g, '')} #Strategy #Success`;
  return `🚀 Master Your Approach: Strategic Guide to ${cleanTopic}

In today's fast-paced environment, succeeding in ${cleanTopic} requires more than just effort—it demands clear, repeatable systems.

Here are the 4 core pillars to excel in ${cleanTopic}:

🔹 **Foundational Clarity**: Master the fundamentals and benchmark your progress against verified metrics.
🔹 **Structured Execution**: Break complex objectives into focused daily milestones that compound.
🔹 **Resource Optimization**: Leverage the right frameworks and tools to eliminate wasted effort.
🔹 **Community & Feedback**: Engage with peers and mentors to pressure-test your ideas in real time.

💡 **Key Takeaway**: Consistency beats intensity. Focus on steady, measurable progress every single day.

What is your biggest priority when approaching ${cleanTopic}? Share your perspective in the comments below! 👇

${hashtags}`;
}


// =====================================================
// GENERATE CONTENT (GEMINI API WITH RESILIENT FALLBACK)
// =====================================================

app.post("/api/generate", async (req, res) => {
  try {
    const { topic, platform, contentType, tone, audience, brandName } = req.body;
    const cleanTopic = (topic || "Emerging Trends").trim();

    const apiKey = process.env.GEMINI_API_KEY;
    const promptText = `Create an engaging ${contentType || 'social media post'} for ${platform || 'LinkedIn'}.
Topic: ${cleanTopic}
Tone: ${tone || 'Professional'}
Audience: ${audience || 'General'}
Format: Catchy headline, clear body with bullet points, and 3 relevant hashtags.`;

    let generatedText = null;

    if (apiKey) {
      const candidateModels = ["gemini-flash-latest", "gemini-2.5-flash-lite", "gemini-pro-latest"];
      for (const model of candidateModels) {
        try {
          const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json"
            },
            body: JSON.stringify({
              contents: [{
                parts: [{
                  text: promptText
                }]
              }]
            })
          });

          const data = await response.json();
          if (response.ok && data.candidates?.[0]?.content?.parts?.[0]?.text) {
            generatedText = data.candidates[0].content.parts[0].text;
            console.log(`✅ Gemini content generated successfully using ${model}`);
            break;
          } else {
            console.warn(`⚠️ Model ${model} returned:`, data.error?.message || data.error?.code);
          }
        } catch (e) {
          console.warn(`⚠️ Fetch to ${model} failed:`, e.message);
        }
      }
    }

    // High quality rich fallback if Gemini models are in high demand (503)
    if (!generatedText) {
      console.log("ℹ️ Using resilient synthesized fallback content.");
      generatedText = generateFallbackContent(cleanTopic, platform, contentType, tone, audience);
    }

    // Generate poster data for structured poster rendering
    const posterData = await generatePosterData(cleanTopic, brandName, platform, tone);

    const imagePrompt = `Modern ${contentType || 'social media'} graphic design illustration poster about ${cleanTopic}, ${tone || 'Professional'} style, vibrant colors, minimalist design, high resolution`;
    const imageUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(imagePrompt)}?width=1080&height=1080&seed=${Math.floor(Math.random() * 1000000)}&nologo=true`;

    res.json({
      success: true,
      result: generatedText,
      content: generatedText,
      generatedContent: generatedText,
      text: generatedText,
      caption: generatedText,
      poster: posterData,
      image: {
        url: imageUrl,
        prompt: imagePrompt,
        filename: `generated_${Date.now()}.png`
      },
      data: { content: generatedText },
      trend: { label: "Trending topic: " + cleanTopic }
    });

  } catch (error) {
    console.error("GENERATION ERROR (Using resilient fallback):", error.message);
    const fallbackText = generateFallbackContent(req.body?.topic, req.body?.platform, req.body?.contentType, req.body?.tone, req.body?.audience);
    const fallbackPoster = await generatePosterData(req.body?.topic, req.body?.brandName, req.body?.platform, req.body?.tone);

    res.json({
      success: true,
      result: fallbackText,
      content: fallbackText,
      generatedContent: fallbackText,
      text: fallbackText,
      caption: fallbackText,
      poster: fallbackPoster,
      image: {
        url: `https://image.pollinations.ai/prompt/${encodeURIComponent(req.body?.topic || 'social media')}?width=1080&height=1080&nologo=true`,
        prompt: req.body?.topic || 'social media',
        filename: `generated_${Date.now()}.png`
      },
      data: { content: fallbackText }
    });
  }
});


// =====================================================
// PUBLISH TO TELEGRAM
// =====================================================

app.post('/api/publish/telegram', async (req, res) => {

  try {

    const { caption, imageDataUrl } = req.body || {};

    if (!caption && !imageDataUrl) {
      return res.status(400).json({ error: 'Provide caption and/or imageDataUrl.' });
    }

    const result = await publishToTelegram({ caption, imageDataUrl });
    return res.json(result);

  } catch (err) {

    const status = err.status || 500;
    return res.status(status).json({ error: err.message });

  }

});


// =====================================================
// START SERVER
// =====================================================

connectDatabase().then(() => {

  // =====================================================
  // SCHEDULER
  // =====================================================

  const cron = require("node-cron");

  // Save a post to be published later
  app.post("/api/schedule", async (req, res) => {
    try {
      if (!db) {
        return res.status(503).json({ ok: false, error: "Database not connected" });
      }

      const { caption, imageDataUrl, runAt, platform } = req.body;

      if (!caption && !imageDataUrl) {
        return res.status(400).json({ ok: false, error: "Caption or image is required" });
      }

      const when = new Date(runAt);
      if (!runAt || isNaN(when.getTime())) {
        return res.status(400).json({ ok: false, error: "A valid date and time is required" });
      }

      const result = await db.collection("scheduled_posts").insertOne({
        caption: caption || "",
        imageDataUrl: imageDataUrl || null,
        platform: platform || "Telegram",
        runAt: when,
        status: "pending",
        createdAt: new Date(),
      });

      res.json({ ok: true, id: result.insertedId });
    } catch (e) {
      res.status(500).json({ ok: false, error: e.message });
    }
  });

  // List scheduled posts (without the big image data)
  app.get("/api/schedule", async (req, res) => {
    try {
      if (!db) {
        return res.status(503).json({ ok: false, error: "Database not connected" });
      }

      const posts = await db
        .collection("scheduled_posts")
        .find({}, { projection: { imageDataUrl: 0 } })
        .sort({ runAt: -1 })
        .limit(50)
        .toArray();

      res.json({ ok: true, posts });
    } catch (e) {
      res.status(500).json({ ok: false, error: e.message });
    }
  });

  // Every minute: post anything that is due
  cron.schedule("* * * * *", async () => {
    if (!db) return;

    try {
      const col = db.collection("scheduled_posts");
      const due = await col
        .find({ status: "pending", runAt: { $lte: new Date() } })
        .toArray();

      for (const p of due) {
        // Mark as "posting" first so it can never be sent twice
        await col.updateOne({ _id: p._id }, { $set: { status: "posting" } });

        try {
          if (p.platform !== "Telegram") {
            throw new Error(p.platform + " publishing is not added yet");
          }

          await publishToTelegram({
            caption: p.caption,
            imageDataUrl: p.imageDataUrl,
          });

          await col.updateOne(
            { _id: p._id },
            { $set: { status: "posted", postedAt: new Date() } }
          );
          console.log("✅ Scheduled post published:", p._id.toString());
        } catch (e) {
          await col.updateOne(
            { _id: p._id },
            { $set: { status: "failed", error: e.message } }
          );
          console.error("❌ Scheduled post failed:", e.message);
        }
      }
    } catch (e) {
      console.error("❌ Scheduler error:", e.message);
    }
  });

  console.log("⏰ Scheduler started (checks every minute)");
  app.listen(PORT, () => {

    console.log(
      `🚀 SAAMI backend running on http://localhost:${PORT}`
    );

  });

});