import { useState } from "react";
import ImageStudioModal from "../components/ImageStudioModal";
import "../App.css";

function ContentStudio() {
  const savedCompany = localStorage.getItem("saamiCompany");
  const savedTopic = localStorage.getItem("saamiSelectedTopic");

  const company = savedCompany
    ? JSON.parse(savedCompany)
    : {
      _id: "default_company_id",
      id: "default_company_id",
      name: "Your Company",
      industry: "Business",
      audience: "your audience",
      tone: "Professional",
      products: "",
      platforms: [],
    };

  const selectedTopic = savedTopic
    ? JSON.parse(savedTopic)
    : null;

  const [platform, setPlatform] = useState("Telegram");

  const [contentType, setContentType] = useState(
    "Social Post"
  );

  const [tone, setTone] = useState(
    company.tone || "Professional"
  );

  const [topic, setTopic] = useState(
    selectedTopic?.title ||
    selectedTopic?.description ||
    ""
  );

  const [customTopic, setCustomTopic] = useState("");

  const [generatedContent, setGeneratedContent] =
    useState("");

  const [generatedTrend, setGeneratedTrend] =
    useState(null);

  const [isGenerated, setIsGenerated] =
    useState(false);

  const [copied, setCopied] =
    useState(false);

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState("");

  const [isStudioOpen, setIsStudioOpen] = useState(false);

  // Telegram publish state
  const [tgLoading, setTgLoading] = useState(false);
  const [tgMessage, setTgMessage] = useState("");


  /* =====================================================
     GET A CLEAN TREND TITLE
  ===================================================== */

  const getTrendTitle = (trend) => {
    if (!trend) return "";

    if (typeof trend === "string") {
      return trend;
    }

    return (
      trend.label ||
      trend.topic ||
      trend.title ||
      trend.name ||
      "Trending Topic"
    );
  };


  /* =====================================================
     GET TREND KEYWORDS
  ===================================================== */

  const getTrendKeywords = (trend) => {
    if (!trend || typeof trend === "string") {
      return [];
    }

    if (Array.isArray(trend.keywords)) {
      return trend.keywords.slice(0, 6);
    }

    return [];
  };


  /* =====================================================
     GENERATE REAL AI CONTENT
  ===================================================== */

  const generateContent = async () => {
    setError("");
    setLoading(true);
    setIsGenerated(false);
    setCopied(false);
    setGeneratedTrend(null);

    try {
      const clientId =
        company._id || company.id || localStorage.getItem("saamiCompanyId") || "default_company_id";


      /* =================================================
         GET THE ACTUAL USER TOPIC
      ================================================= */

      const requestedTopic =
        (customTopic || topic || "").trim();


      console.log(
        "🚀 Starting SAAMI AI pipeline..."
      );

      console.log(
        "🏢 Company:",
        company.name
      );

      console.log(
        "🆔 Client ID:",
        clientId
      );

      console.log(
        "📱 Platform:",
        platform
      );

      console.log(
        "📝 Content Type:",
        contentType
      );

      console.log(
        "🎯 User Topic:",
        requestedTopic
      );

      console.log(
        "🎨 Tone:",
        tone
      );


      const requestBody = {
        topic: requestedTopic,
        platform: platform,
        contentType: contentType,
        tone: tone,
        audience: company.audience || ""
      };

      console.log("📤 Sending to Node backend:", requestBody);

      /* =================================================
         CALL NODE BACKEND
      ================================================= */

      const response = await fetch(
        "http://localhost:5000/api/generate",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Accept": "application/json",
          },
          body: JSON.stringify(requestBody),
        }
      );


      const data =
        await response.json();


      console.log(
        "🤖 SAAMI AI response:",
        data
      );


      /* =================================================
         ERROR HANDLING
      ================================================= */

      if (!response.ok) {
        throw new Error(
          data.detail ||
          "AI pipeline failed. Please try again."
        );
      }


      if (!data.success) {
        throw new Error(
          data.message ||
          "AI content generation failed."
        );
      }


      /* =================================================
         GET AI CAPTION
      ================================================= */

      const aiCaption =
        data.caption ||
        data.content ||
        "";


      if (!aiCaption) {
        throw new Error(
          "The AI pipeline completed but returned no caption."
        );
      }


      setGeneratedContent(
        aiCaption
      );


      /* =================================================
         GET TREND

         IMPORTANT:
         We DISPLAY the trend, but we DO NOT replace
         the user's topic with it.
      ================================================= */

      if (data.trend) {
        setGeneratedTrend(
          data.trend
        );
      }


      /* =================================================
         SAVE LATEST AI RESULT
      ================================================= */

      localStorage.setItem(
        "saamiLatestAIContent",

        JSON.stringify({
          client:
            data.client,

          analysis:
            data.analysis,

          trend:
            data.trend,

          caption:
            data.caption,

          // SAVE GENERATED VISUAL FOR VISUAL CONTENT PAGE
          poster: data.poster || null,
          image: data.image || {
            url: `https://image.pollinations.ai/prompt/${encodeURIComponent(
              `Modern ${contentType || 'social media'} graphic poster for ${requestedTopic || 'business'}, clean aesthetic, vibrant high resolution`
            )}?width=1080&height=1080&nologo=true`,
            prompt: requestedTopic
          },

          platform:
            platform,

          contentType:
            contentType,

          tone:
            tone,

          topic:
            requestedTopic,

          generatedAt:
            new Date().toISOString(),
        })
      );


      setIsGenerated(
        true
      );


      console.log(
        "✅ REAL AI CONTENT GENERATED SUCCESSFULLY"
      );


    } catch (error) {

      console.error(
        "❌ AI generation error:",
        error
      );

      let errorMessage = error.message || "Unable to connect to SAAMI backend.";
      if (errorMessage.includes("Unexpected token") || errorMessage.includes("JSON")) {
        errorMessage = "Received an invalid response from the server. Please check the backend connection.";
      }

      setError(errorMessage);


      setIsGenerated(
        false
      );

    } finally {

      setLoading(
        false
      );

    }
  };


  /* =====================================================
     COPY CONTENT
  ===================================================== */

  const copyContent = async () => {
    try {

      await navigator.clipboard.writeText(
        generatedContent
      );

      setCopied(true);

      setTimeout(() => {
        setCopied(false);
      }, 2000);

    } catch (error) {

      console.error(
        "Unable to copy content",
        error
      );

    }
  };


  /* =====================================================
     POST TO TELEGRAM (text only)
  ===================================================== */

  const postToTelegram = async () => {

    setTgLoading(true);
    setTgMessage("");

    try {

      const caption = (generatedContent || "").slice(0, 4096);

      const res = await fetch(
        "http://localhost:5000/api/publish/telegram",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ caption }),
        }
      );

      const data = await res.json();

      if (!res.ok || !data.ok) {
        setTgMessage("❌ " + (data.error || "Telegram publish failed"));
      } else {
        setTgMessage("✅ Posted to Telegram!");
      }

    } catch (err) {
      setTgMessage("❌ " + (err.message || "Failed to post"));
    } finally {
      setTgLoading(false);
      setTimeout(() => setTgMessage(""), 5000);
    }

  };


  return (
    <main className="main-content">

      {/* =================================================
          HEADER
      ================================================= */}

      <header className="topbar">

        <div>

          <h1>
            Content Studio ✨
          </h1>

          <p>
            Create engaging social media content tailored
            to your company and audience.
          </p>

        </div>


        <div className="topbar-actions">

          <div className="user-circle">

            {company.name
              ?.charAt(0)
              .toUpperCase() || "A"}

          </div>

        </div>

      </header>


      {/* =================================================
          COMPANY CONTEXT
      ================================================= */}

      <section className="company-context">

        <div className="context-left">

          <div className="company-icon">

            {company.name
              ?.charAt(0)
              .toUpperCase() || "C"}

          </div>

          <div>

            <span>
              CREATING FOR
            </span>

            <h3>
              {company.name}
            </h3>

            <p>
              {company.industry} · Targeting{" "}
              {company.audience ||
                "your audience"}
            </p>

          </div>

        </div>


        <div className="context-tags">

          <span>
            {company.industry}
          </span>

          <span>
            {tone} tone
          </span>

        </div>

      </section>


      {/* =================================================
          CONTENT STUDIO
      ================================================= */}

      <section className="content-studio-layout">


        {/* =================================================
            LEFT — CONTENT SETTINGS
        ================================================= */}

        <div className="dashboard-card content-settings-card">

          <div className="card-header">

            <div>

              <h2>
                Create Content
              </h2>

              <p>
                Tell SAAMI what you want to create.
              </p>

            </div>

            <span className="ai-badge">
              SAAMI AI
            </span>

          </div>


          {/* =================================================
              TOPIC
          ================================================= */}

          <div className="studio-field">

            <label>
              CONTENT TOPIC
            </label>

            <input
              type="text"
              value={
                customTopic || topic
              }

              onChange={(e) => {

                setCustomTopic(
                  e.target.value
                );

                setTopic(
                  e.target.value
                );

              }}

              placeholder="Optional — what do you want to post about?"
            />

            {selectedTopic &&
              !customTopic && (

                <small className="field-hint">

                  ✓ Topic selected from your dashboard

                </small>

              )}

            {!topic && !customTopic && (

              <small className="field-hint">

                Leave blank and SAAMI will choose a topic
                based on your company profile and trends.

              </small>

            )}

          </div>


          {/* =================================================
              PLATFORM
          ================================================= */}

          <div className="studio-field">

            <label>
              PLATFORM
            </label>

            <div className="studio-options">

              {[
                "Telegram",
                "Discord",
                "Mastodon",
              ].map((item) => (

                <button
                  key={item}
                  type="button"

                  className={
                    platform === item
                      ? "studio-option selected"
                      : "studio-option"
                  }

                  onClick={() =>
                    setPlatform(item)
                  }
                >

                  <span>
                    {item === "Telegram" &&
                      "✈"}

                    {item === "Discord" &&
                      "💬"}

                    {item === "Mastodon" &&
                      "🐘"}

                    {item === "LinkedIn" &&
                      "in"}

                    {item === "Instagram" &&
                      "◎"}

                    {item === "Facebook" &&
                      "f"}

                    {item === "X / Twitter" &&
                      "𝕏"}

                    {item === "YouTube" &&
                      "▶"}

                  </span>

                  {item}

                </button>

              ))}

            </div>

          </div>


          {/* =================================================
              CONTENT TYPE
          ================================================= */}

          <div className="studio-field">

            <label>
              CONTENT TYPE
            </label>

            <div className="studio-options">

              {[
                "Social Post",
                "Caption",
                "Educational",
                "Promotional",
              ].map((type) => (

                <button
                  key={type}
                  type="button"

                  className={
                    contentType === type
                      ? "studio-option selected"
                      : "studio-option"
                  }

                  onClick={() =>
                    setContentType(type)
                  }
                >

                  {type}

                </button>

              ))}

            </div>

          </div>


          {/* =================================================
              TONE
          ================================================= */}

          <div className="studio-field">

            <label>
              CONTENT TONE
            </label>

            <select
              value={tone}
              onChange={(e) =>
                setTone(e.target.value)
              }
            >

              <option>
                Professional
              </option>

              <option>
                Friendly
              </option>

              <option>
                Educational
              </option>

              <option>
                Conversational
              </option>

              <option>
                Promotional
              </option>

              <option>
                Inspirational
              </option>

            </select>

          </div>


          {/* =================================================
              AUDIENCE
          ================================================= */}

          <div className="studio-field">

            <label>
              TARGET AUDIENCE
            </label>

            <input
              type="text"

              value={
                company.audience || ""
              }

              readOnly

              placeholder="Your target audience"
            />

          </div>


          {/* =================================================
              ERROR
          ================================================= */}

          {error && (

            <div
              style={{
                marginTop:
                  "12px",

                padding:
                  "12px 14px",

                borderRadius:
                  "10px",

                background:
                  "#fef2f2",

                color:
                  "#dc2626",

                fontSize:
                  "13px",

                lineHeight:
                  "1.5",
              }}
            >

              ❌ {error}

            </div>

          )}


          {/* =================================================
              GENERATE BUTTON
          ================================================= */}

          <button
            className="studio-generate-button"

            onClick={
              generateContent
            }

            disabled={
              loading
            }

            style={{
              opacity:
                loading
                  ? 0.7
                  : 1,

              cursor:
                loading
                  ? "wait"
                  : "pointer",
            }}
          >

            {loading
              ? "🤖 SAAMI is thinking..."
              : "✨ Generate Content"}

          </button>

        </div>


        {/* =================================================
            RIGHT — GENERATED CONTENT
        ================================================= */}

        <div className="dashboard-card content-preview-card">

          <div className="card-header">

            <div>

              <h2>
                Generated Content
              </h2>

              <p>
                Preview your AI-generated content before
                publishing.
              </p>

            </div>

            {isGenerated && (

              <span className="content-status">
                ✓ AI Generated
              </span>

            )}

          </div>


          {!isGenerated ? (

            <div className="content-empty-state">

              <div className="content-empty-icon">
                {loading ? "🤖" : "✨"}
              </div>

              <h3>

                {loading
                  ? "SAAMI is generating your content..."
                  : "Your content will appear here"}

              </h3>

              <p>

                {loading
                  ? "The 5-agent AI pipeline is analyzing trends and creating content for your brand."
                  : (
                    <>
                      Select your preferences and click{" "}

                      <strong>
                        Generate Content
                      </strong>{" "}

                      to create a post tailored to your
                      company.
                    </>
                  )}

              </p>

            </div>

          ) : (

            <div className="generated-content-wrapper">


              {/* =================================================
                  TREND INFORMATION
              ================================================= */}

              {generatedTrend && (

                <div
                  style={{
                    marginBottom:
                      "20px",

                    padding:
                      "18px",

                    borderRadius:
                      "14px",

                    background:
                      "linear-gradient(135deg, #f8f7ff, #f5f3ff)",

                    border:
                      "1px solid #e4ddff",
                  }}
                >

                  <div
                    style={{
                      fontSize:
                        "11px",

                      fontWeight:
                        "700",

                      color:
                        "#7c6bc4",

                      letterSpacing:
                        "0.7px",

                      marginBottom:
                        "8px",

                      textTransform:
                        "uppercase",
                    }}
                  >

                    🔥 Trending Topic

                  </div>


                  <div
                    style={{
                      fontSize:
                        "20px",

                      fontWeight:
                        "700",

                      color:
                        "#272343",

                      lineHeight:
                        "1.3",

                      marginBottom:
                        getTrendKeywords(
                          generatedTrend
                        ).length
                          ? "12px"
                          : "0",
                    }}
                  >

                    {getTrendTitle(
                      generatedTrend
                    )}

                  </div>


                  {getTrendKeywords(
                    generatedTrend
                  ).length > 0 && (

                      <div
                        style={{
                          display:
                            "flex",

                          flexWrap:
                            "wrap",

                          gap:
                            "7px",
                        }}
                      >

                        {getTrendKeywords(
                          generatedTrend
                        ).map(
                          (
                            keyword,
                            index
                          ) => (

                            <span
                              key={`${keyword}-${index}`}
                              style={{
                                padding:
                                  "5px 10px",

                                borderRadius:
                                  "20px",

                                background:
                                  "#ffffff",

                                border:
                                  "1px solid #ddd6fe",

                                color:
                                  "#6d5bd0",

                                fontSize:
                                  "12px",

                                fontWeight:
                                  "600",
                              }}
                            >

                              #{keyword}

                            </span>

                          ))}

                      </div>

                    )}

                </div>

              )}


              {/* =================================================
                  SOCIAL POST PREVIEW
              ================================================= */}

              <div className="social-preview">

                <div className="social-preview-header">

                  <div className="social-avatar">

                    {company.name
                      ?.charAt(0)
                      .toUpperCase() ||
                      "A"}

                  </div>

                  <div>

                    <strong>
                      {company.name}
                    </strong>

                    <small>
                      {platform}
                    </small>

                  </div>

                </div>


                <div className="social-preview-body">

                  <textarea
                    value={
                      generatedContent
                    }

                    onChange={(e) =>
                      setGeneratedContent(
                        e.target.value
                      )
                    }

                    style={{
                      width:
                        "100%",

                      minHeight:
                        "320px",

                      resize:
                        "vertical",

                      overflowY:
                        "auto",

                      lineHeight:
                        "1.7",

                      fontSize:
                        "15px",

                      padding:
                        "16px",

                      boxSizing:
                        "border-box",
                    }}
                  />

                </div>


                <div className="social-preview-footer">

                  <span>
                    ❤️ Like
                  </span>

                  <span>
                    💬 Comment
                  </span>

                  <span>
                    ↗ Share
                  </span>

                </div>

              </div>


              {/* =================================================
                  ACTIONS
              ================================================= */}

              <div className="content-actions">

                <button
                  className="content-action secondary"
                  onClick={
                    copyContent
                  }
                >

                  {copied
                    ? "✓ Copied"
                    : "📋 Copy"}

                </button>


                <button
                  className="content-action secondary"

                  onClick={
                    generateContent
                  }

                  disabled={
                    loading
                  }
                >

                  {loading
                    ? "🤖 Generating..."
                    : "↻ Regenerate"}

                </button>


                <button
                  className="content-action secondary"
                  onClick={postToTelegram}
                  disabled={tgLoading || !generatedContent}
                  style={{
                    opacity: (tgLoading || !generatedContent) ? 0.6 : 1,
                    cursor: (tgLoading || !generatedContent) ? "not-allowed" : "pointer",
                  }}
                >
                  {tgLoading ? "📤 Posting..." : "✈️ Post to Telegram"}
                </button>


                <button
                  className="content-action primary"

                  onClick={() => setIsStudioOpen(true)}
                >

                  🎨 Design Visual

                </button>

              </div>

              {/* Telegram feedback */}
              {tgMessage && (
                <div style={{
                  marginTop: "10px",
                  padding: "10px 14px",
                  borderRadius: "8px",
                  background: tgMessage.startsWith("✅") ? "#ecfdf5" : "#fef2f2",
                  color: tgMessage.startsWith("✅") ? "#059669" : "#dc2626",
                  fontSize: "13px",
                  fontWeight: 600,
                }}>
                  {tgMessage}
                </div>
              )}

            </div>

          )}

        </div>

        <ImageStudioModal
          isOpen={isStudioOpen}
          onClose={() => setIsStudioOpen(false)}
          initialCaption={generatedContent}
          topic={topic}
        />

      </section>


      {/* =================================================
          CONTENT DETAILS
      ================================================= */}

      <section className="dashboard-card">

        <div className="card-header">

          <div>

            <h2>
              Content Settings
            </h2>

            <p>
              Current configuration for this content.
            </p>

          </div>

        </div>


        <div className="context-grid">

          <div className="context-detail">

            <span>
              COMPANY
            </span>

            <strong>
              {company.name}
            </strong>

          </div>


          <div className="context-detail">

            <span>
              PLATFORM
            </span>

            <strong>
              {platform}
            </strong>

          </div>


          <div className="context-detail">

            <span>
              CONTENT TYPE
            </span>

            <strong>
              {contentType}
            </strong>

          </div>


          <div className="context-detail">

            <span>
              TONE
            </span>

            <strong>
              {tone}
            </strong>

          </div>

        </div>

      </section>

    </main>
  );
}

export default ContentStudio;