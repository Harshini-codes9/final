import { useEffect, useState } from "react";
const PLATFORMS = ["Telegram", "Discord", "Mastodon"];

import {
  BrowserRouter,
  Routes,
  Route
} from "react-router-dom";

import Sidebar from "./components/Sidebar";

import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Onboarding from "./pages/Onboarding";
import Trends from "./pages/Trends";
import ContentStudio from "./pages/ContentStudio";
import VisualContent from "./pages/VisualContent";
import Engagement from "./pages/Engagement";
import Scheduler from "./pages/Scheduler";
import Settings from "./pages/Settings";

import "./App.css";


function Dashboard() {
  const [company, setCompany] = useState(null);
  const [loadingCompany, setLoadingCompany] = useState(true);
  const [companyError, setCompanyError] = useState("");

  useEffect(() => {
    const fetchCompany = async () => {
      try {
        const savedUser = localStorage.getItem("saamiUser");

        if (!savedUser || !JSON.parse(savedUser || "{}")?._id) {
          const storedCompany = localStorage.getItem("saamiCompany");
          if (storedCompany) {
            setCompany(JSON.parse(storedCompany));
          } else {
            const fallbackCompany = {
              _id: "default_company_id",
              name: "Your Company",
              industry: "Business",
              audience: "your audience",
              tone: "Professional",
              products: "",
              platforms: ["LinkedIn", "Instagram"]
            };
            setCompany(fallbackCompany);
            localStorage.setItem("saamiCompany", JSON.stringify(fallbackCompany));
          }
          setLoadingCompany(false);
          return;
        }

        const user = JSON.parse(savedUser);
        const userId = user._id;

        console.log("📡 Fetching company from MongoDB...");
        console.log("👤 User ID:", userId);

        const response = await fetch(
          `http://localhost:5000/api/companies/${userId}`
        );

        const data = await response.json();

        console.log("📦 Company fetch response:", data);

        if (!response.ok) {
          throw new Error(
            data.message || "Failed to fetch company"
          );
        }

        if (!data.companies || data.companies.length === 0) {
          const storedCompany = localStorage.getItem("saamiCompany");
          if (storedCompany) {
            setCompany(JSON.parse(storedCompany));
          } else {
            const fallbackCompany = {
              _id: "default_company_id",
              name: "Your Company",
              industry: "Business",
              audience: "your audience",
              tone: "Professional",
              products: "",
              platforms: ["LinkedIn", "Instagram"]
            };
            setCompany(fallbackCompany);
            localStorage.setItem("saamiCompany", JSON.stringify(fallbackCompany));
          }
          setLoadingCompany(false);
          return;
        }

        const latestCompany = data.companies[0];

        setCompany(latestCompany);

        // Keep localStorage synchronized with the database.
        localStorage.setItem(
          "saamiCompany",
          JSON.stringify(latestCompany)
        );

        localStorage.setItem(
          "saamiCompanyId",
          latestCompany._id
        );

        console.log("✅ Company loaded from MongoDB:", latestCompany);
      } catch (error) {
        console.error("❌ Error fetching company:", error);
        const storedCompany = localStorage.getItem("saamiCompany");
        if (storedCompany) {
          setCompany(JSON.parse(storedCompany));
        } else {
          const fallbackCompany = {
            _id: "default_company_id",
            name: "Your Company",
            industry: "Business",
            audience: "your audience",
            tone: "Professional",
            products: "",
            platforms: ["LinkedIn", "Instagram"]
          };
          setCompany(fallbackCompany);
          localStorage.setItem("saamiCompany", JSON.stringify(fallbackCompany));
        }
      } finally {
        setLoadingCompany(false);
      }
    };

    fetchCompany();
  }, []);

  if (loadingCompany) {
    return (
      <main className="main-content">
        <header className="topbar">
          <div>
            <h1>Loading your dashboard...</h1>
            <p>SAAMI is loading your company profile.</p>
          </div>
        </header>
      </main>
    );
  }

  if (!company) {
    return (
      <main className="main-content">
        <header className="topbar">
          <div>
            <h1>Company profile unavailable</h1>
            <p>{companyError || "Please complete your company setup."}</p>
          </div>
        </header>
      </main>
    );
  }

  const industry = company.industry?.toLowerCase() || "";
  const products = company.products?.toLowerCase() || "";
  const audience = company.audience?.toLowerCase() || "";
  const description = company.description?.toLowerCase() || "";

  /*
   * Generate relevant topics based on the information
   * provided by the company.
   *
   * These are currently rule-based suggestions.
   * Later, this section will be replaced by the actual
   * SAAMI trend detection and recommendation engine.
   */

  let recommendations = [];
  let topics = [];

  if (
    industry.includes("food") ||
    industry.includes("beverage") ||
    industry.includes("restaurant") ||
    industry.includes("fashion")
  ) {
    recommendations = [
      {
        title: "Product Spotlight",
        description: `Create engaging content highlighting ${products || "your products"} and what makes them special.`,
        type: "Product Content",
      },
      {
        title: "Behind the Scenes",
        description:
          "Show your audience how your products are prepared, designed or delivered to create a more authentic connection.",
        type: "Behind the Scenes",
      },
      {
        title: "Customer-Focused Content",
        description: `Create content that connects ${products || "your products"} with the interests of your target audience.`,
        type: "Audience Content",
      },
    ];

    topics = [
      "Product showcases",
      "Behind-the-scenes content",
      "Customer experiences",
      "Seasonal campaigns",
    ];
  } else if (
    industry.includes("technology") ||
    industry.includes("software") ||
    industry.includes("it")
  ) {
    recommendations = [
      {
        title: "Industry Insight",
        description:
          "Share an informative post about an emerging technology or development relevant to your industry.",
        type: "Industry Content",
      },
      {
        title: "Problem-Solution Content",
        description: `Explain how ${products || "your products or services"} can help your audience solve a common problem.`,
        type: "Educational",
      },
      {
        title: "Thought Leadership",
        description:
          "Share your company's perspective on an important development or change happening in your industry.",
        type: "Thought Leadership",
      },
    ];

    topics = [
      "Industry developments",
      "Emerging technologies",
      "Educational content",
      "Thought leadership",
    ];
  } else if (
    industry.includes("education") ||
    industry.includes("training")
  ) {
    recommendations = [
      {
        title: "Educational Content",
        description:
          "Create useful educational content that explains a concept or answers a common question from your audience.",
        type: "Educational",
      },
      {
        title: "Tips & Resources",
        description: `Share practical tips and resources that can help ${audience || "your audience"}.`,
        type: "Tips & Resources",
      },
      {
        title: "Success Story",
        description:
          "Share a learner, student or customer success story to demonstrate the value of your services.",
        type: "Storytelling",
      },
    ];

    topics = [
      "Educational tips",
      "Learning resources",
      "Success stories",
      "Industry knowledge",
    ];
  } else if (
    industry.includes("health") ||
    industry.includes("medical")
  ) {
    recommendations = [
      {
        title: "Health Awareness",
        description:
          "Create informative awareness content related to your field and the needs of your audience.",
        type: "Awareness",
      },
      {
        title: "Useful Tips",
        description:
          "Share simple and useful information that can help your audience make informed decisions.",
        type: "Educational",
      },
      {
        title: "Service Spotlight",
        description: `Explain how ${products || "your services"} can help address the needs of your audience.`,
        type: "Service Content",
      },
    ];

    topics = [
      "Health awareness",
      "Educational information",
      "Useful tips",
      "Service information",
    ];
  } else if (
    industry.includes("finance") ||
    industry.includes("bank")
  ) {
    recommendations = [
      {
        title: "Financial Education",
        description:
          "Create simple educational content explaining a financial concept that is useful to your audience.",
        type: "Educational",
      },
      {
        title: "Industry Insights",
        description:
          "Share useful observations about developments affecting your customers and industry.",
        type: "Industry Content",
      },
      {
        title: "Customer Awareness",
        description:
          "Create informative content addressing common questions or concerns faced by your target audience.",
        type: "Awareness",
      },
    ];

    topics = [
      "Financial education",
      "Industry insights",
      "Customer awareness",
      "Useful financial tips",
    ];
  } else if (
    industry.includes("e-commerce") ||
    industry.includes("ecommerce") ||
    industry.includes("retail")
  ) {
    recommendations = [
      {
        title: "Product Discovery",
        description: `Introduce ${products || "your products"} through engaging content focused on their features and benefits.`,
        type: "Product Content",
      },
      {
        title: "Customer Experience",
        description:
          "Highlight customer experiences, reviews or stories to build trust with potential customers.",
        type: "Customer Content",
      },
      {
        title: "Promotional Content",
        description:
          "Create engaging promotional content around products, offers or upcoming campaigns.",
        type: "Promotion",
      },
    ];

    topics = [
      "Product discovery",
      "Customer reviews",
      "Product benefits",
      "Promotional campaigns",
    ];
  } else {
    /*
     * Generic fallback when the industry does not match
     * one of our currently defined categories.
     */

    recommendations = [
      {
        title: "Company Introduction",
        description: `Create content that introduces ${company.name} and explains what your company offers to its audience.`,
        type: "Brand Content",
      },
      {
        title: "Product or Service Spotlight",
        description: `Highlight ${products || "your products or services"} and explain how they provide value to your customers.`,
        type: "Product Content",
      },
      {
        title: "Audience-Focused Content",
        description: `Create useful content based on the interests and needs of ${audience || "your target audience"}.`,
        type: "Audience Content",
      },
    ];

    topics = [
      "Brand awareness",
      "Product or service content",
      "Audience-focused content",
      "Industry insights",
    ];
  }

  /*
   * Use information supplied in the company description
   * to slightly improve the context shown on the dashboard.
   */

  const profileContext =
    description.length > 0
      ? company.description
      : `Content suggestions are currently based on your ${company.industry} industry, products and target audience.`;

  return (
    <main className="main-content">

      {/* HEADER */}

      <header className="topbar">

        <div>

          <h1>
            Good morning, {company.name} 👋
          </h1>

          <p>
            SAAMI is preparing content opportunities based on your
            company profile.
          </p>

        </div>

        <div className="topbar-actions">

          <button className="icon-button">
            🔔
          </button>

          <div className="user-circle">
            {company.name?.charAt(0).toUpperCase() || "A"}
          </div>

        </div>

      </header>


      {/* COMPANY PROFILE */}

      <section className="company-context">

        <div className="context-left">

          <div className="company-icon">
            {company.name?.charAt(0).toUpperCase() || "C"}
          </div>

          <div>

            <span>
              YOUR COMPANY PROFILE
            </span>

            <h3>
              {company.name}
            </h3>

            <p>
              {company.industry} · Targeting{" "}
              {company.audience || "your audience"}
            </p>

          </div>

        </div>


        <div className="context-tags">

          <span>
            {company.industry}
          </span>

          <span>
            {company.tone} tone
          </span>

        </div>

      </section>


      {/* PROFILE CONTEXT */}

      <section className="profile-summary">

        <div className="profile-summary-icon">
          ✦
        </div>

        <div>

          <strong>
            SAAMI understands your business
          </strong>

          <p>
            {profileContext}
          </p>

        </div>

      </section>


      {/* COMPANY INFORMATION */}

      <section className="dashboard-card">

        <div className="card-header">

          <div>

            <h2>
              Your Content Context
            </h2>

            <p>
              Information SAAMI uses when preparing content.
            </p>

          </div>

        </div>


        <div className="context-grid">

          <div className="context-detail">

            <span>
              INDUSTRY
            </span>

            <strong>
              {company.industry || "Not provided"}
            </strong>

          </div>


          <div className="context-detail">

            <span>
              TARGET AUDIENCE
            </span>

            <strong>
              {company.audience || "Not provided"}
            </strong>

          </div>


          <div className="context-detail">

            <span>
              BRAND TONE
            </span>

            <strong>
              {company.tone || "Not provided"}
            </strong>

          </div>


          <div className="context-detail">

            <span>
              PLATFORMS
            </span>

            <strong>
              {company.platforms?.length
                ? company.platforms.join(", ")
                : "Not provided"}
            </strong>

          </div>

        </div>

      </section>


      {/* RECOMMENDATIONS */}

      <section className="dashboard-card recommendations-card">

        <div className="card-header">

          <div>

            <h2>
              ✦ Content Opportunities
            </h2>

            <p>
              Suggestions based on your company information.
            </p>

          </div>

          <span className="ai-badge">
            SAAMI
          </span>

        </div>


        <div className="recommendation-list">

          {recommendations.map((item, index) => (

            <div
              className="recommendation-item"
              key={index}
            >

              <div className="recommendation-number">
                0{index + 1}
              </div>


              <div className="recommendation-content">

                <div className="recommendation-title">

                  <h3>
                    {item.title}
                  </h3>

                  <span>
                    {item.type}
                  </span>

                </div>


                <p>
                  {item.description}
                </p>


                <div className="recommendation-meta">

                  <span>
                    ✓ Relevant to your business
                  </span>

                </div>

              </div>


              <button
                className="generate-button"
                onClick={() => {
                  localStorage.setItem(
                    "saamiSelectedTopic",
                    JSON.stringify(item)
                  );

                  window.location.href = "/content";
                }}
              >
                Create Content →
              </button>

            </div>

          ))}

        </div>

      </section>


      {/* RELEVANT TOPICS */}

      <section className="dashboard-card relevant-topics-card">

        <div className="card-header">

          <div>

            <h2>
              Relevant Content Topics
            </h2>

            <p>
              Topic areas selected according to your business.
            </p>

          </div>

        </div>


        <div className="topic-chip-container">

          {topics.map((topic, index) => (

            <span
              className="topic-chip"
              key={index}
            >
              {topic}
            </span>

          ))}

        </div>

      </section>


      {/* QUICK ACTIONS */}

      <section className="dashboard-grid">

        <div className="dashboard-card">

          <div className="card-header">

            <div>

              <h2>
                What would you like to create?
              </h2>

              <p>
                Choose a content format for your audience.
              </p>

            </div>

          </div>


          <div className="dashboard-create-grid">

            <button
              className="create-option"
              onClick={() => {
                window.location.href = "/content";
              }}
            >

              <span>
                ✍️
              </span>

              <strong>
                Social Post
              </strong>

              <small>
                Generate a text-based post
              </small>

            </button>


            <button
              className="create-option"
              onClick={() => {
                window.location.href = "/visuals";
              }}
            >

              <span>
                🎨
              </span>

              <strong>
                Visual
              </strong>

              <small>
                Create visual content
              </small>

            </button>

          </div>

        </div>


        <div className="dashboard-card">

          <div className="card-header">

            <div>

              <h2>
                Your Platforms
              </h2>

              <p>
                Selected during company setup.
              </p>

            </div>

          </div>


          <div className="selected-platforms">

            {company.platforms?.length ? (

              company.platforms.map((platform, index) => (

                <div
                  className="selected-platform"
                  key={index}
                >

                  <span>
                    {platform === "LinkedIn" && "in"}
                    {platform === "Instagram" && "◎"}
                    {platform === "Facebook" && "f"}
                    {platform === "X / Twitter" && "𝕏"}
                    {platform === "YouTube" && "▶"}
                  </span>

                  <strong>
                    {platform}
                  </strong>

                </div>

              ))

            ) : (

              <p className="empty-platforms">
                No platforms selected yet.
              </p>

            )}

          </div>

        </div>

      </section>


    </main>
  );
}


function App() {

  return (

    <BrowserRouter>

      <Routes>

        {/* PUBLIC PAGES */}

        <Route
          path="/"
          element={<Landing />}
        />

        <Route
          path="/login"
          element={<Login />}
        />

        <Route
          path="/signup"
          element={<Signup />}
        />

        <Route
          path="/onboarding"
          element={<Onboarding />}
        />


        {/* APPLICATION */}

        <Route
          path="/dashboard"
          element={
            <div className="app-layout">
              <Sidebar />
              <Dashboard />
            </div>
          }
        />


        <Route
          path="/trends"
          element={
            <div className="app-layout">
              <Sidebar />
              <Trends />
            </div>
          }
        />

        <Route
          path="/content"
          element={
            <div className="app-layout">
              <Sidebar />
              <ContentStudio />
            </div>
          }
        />

        <Route
          path="/visuals"
          element={
            <div className="app-layout">
              <Sidebar />
              <VisualContent />
            </div>
          }
        />

        <Route
          path="/engagement"
          element={
            <div className="app-layout">
              <Sidebar />
              <Engagement />
            </div>
          }
        />

        <Route
          path="/scheduler"
          element={
            <div className="app-layout">
              <Sidebar />
              <Scheduler />
            </div>
          }
        />

        <Route
          path="/settings"
          element={
            <div className="app-layout">
              <Sidebar />
              <Settings />
            </div>
          }
        />



      </Routes>

    </BrowserRouter>

  );
}


export default App;