import { useEffect, useRef, useState } from "react";
import { toPng } from "html-to-image";
import PosterVisual, { exportPosterToPng } from "../components/PosterVisual";
import VisualCard from "../components/VisualCard";
import "../App.css";

const API_BASE = "http://localhost:8000";
const BACKEND_BASE = "http://localhost:5000";

// ============================================================
// IMAGE PROMPTS: one description per Visual Type and Visual Style
// ============================================================

const TYPE_PROMPTS = {
  "Marketing Poster": (t) =>
    `marketing flyer poster artwork about ${t}, eye-catching, clean layout, no text`,
  "Infographic": (t) =>
    `clean infographic illustration about ${t}, icons, charts, diagrams, flat vector, no text`,
  "Quote Card": (t) =>
    `inspirational quote card background about ${t}, soft gradient, calm, empty space in the middle, no text`,
  "Promotional": (t) =>
    `bright promotional advertisement banner for ${t}, megaphone, discount badge shapes, energetic, no text`,
  "Educational": (t) =>
    `friendly educational illustration for students about ${t}, books, notebook, lightbulb, cartoon style, no text`,
};

const STYLE_PROMPTS = {
  Modern: "modern, sleek, smooth gradients",
  Minimal: "minimalist, lots of white space, simple shapes, pastel colors",
  Bold: "bold, high contrast, vibrant saturated colors",
  Professional: "professional, corporate, clean, navy and white colors",
};

// A NEW random seed every time, so each click gives a new picture
const buildImageUrl = (topicText, type, style) => {
  const makeType = TYPE_PROMPTS[type] || TYPE_PROMPTS["Marketing Poster"];
  const prompt = `${makeType(topicText || "social media")}, ${STYLE_PROMPTS[style] || STYLE_PROMPTS.Modern
    }, high quality`;
  const seed = Math.floor(Math.random() * 1000000);
  return `https://image.pollinations.ai/prompt/${encodeURIComponent(
    prompt
  )}?width=1080&height=1080&seed=${seed}&nologo=true`;
};

function VisualContent() {
  // ============================================================
  // COMPANY
  // ============================================================

  const getCompany = () => {
    const savedCompany = localStorage.getItem("saamiCompany");
    if (savedCompany) {
      try {
        return JSON.parse(savedCompany);
      } catch (error) {
        console.error("❌ Could not load company:", error);
      }
    }
    return {
      name: "Your Company",
      industry: "Business",
      audience: "your audience",
      tone: "Professional",
      products: "",
      platforms: [],
    };
  };

  // ============================================================
  // STATE
  // ============================================================

  const [company, setCompany] = useState(getCompany);
  const [latestContent, setLatestContent] = useState(null);
  const [imageUrl, setImageUrl] = useState("");
  const [imgLoading, setImgLoading] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [platform, setPlatform] = useState("Telegram");
  const [visualType, setVisualType] = useState("Marketing Poster");
  const [visualStyle, setVisualStyle] = useState("Modern");
  const [reviewStatus, setReviewStatus] = useState("Ready for Review");
  const [inputTopic, setInputTopic] = useState("NEET exam");
  const [posterData, setPosterData] = useState(null);
  const [generatingPoster, setGeneratingPoster] = useState(false);
  const [previewMode, setPreviewMode] = useState("poster");

  // Telegram publish state
  const [tgLoading, setTgLoading] = useState(false);
  const [tgMessage, setTgMessage] = useState("");

  // Ref for the poster element (used by html-to-image)
  const posterRef = useRef(null);

  // ============================================================
  // SET A NEW PICTURE (resets the loading / failed flags)
  // ============================================================

  const applyImage = (url) => {
    setImgFailed(false);
    setImgLoading(true);
    setImageUrl(url);
  };

  // ============================================================
  // GENERATE POSTER + NEW PICTURE
  // ============================================================

  const fetchPoster = async (topicToUse, brandNameToUse, platformToUse) => {
    const activeTopic = topicToUse || inputTopic || "NEET exam";

    setGeneratingPoster(true);

    // New picture for the new topic, every time
    applyImage(buildImageUrl(activeTopic, visualType, visualStyle));

    try {
      const resp = await fetch(`${BACKEND_BASE}/api/generate-poster`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic: activeTopic,
          brandName: brandNameToUse || company.name || "NEET Xpert",
          platform: platformToUse || platform || "Telegram",
          tone: company.tone || "Professional",
        }),
      });

      if (resp.ok) {
        const result = await resp.json();
        if (result.poster) {
          setPosterData(result.poster);
          setReviewStatus("✓ Poster Ready");
          const savedContent = localStorage.getItem("saamiLatestAIContent");
          if (savedContent) {
            try {
              const current = JSON.parse(savedContent);
              current.poster = result.poster;
              current.topic = activeTopic;
              localStorage.setItem(
                "saamiLatestAIContent",
                JSON.stringify(current)
              );
            } catch (_) { }
          }
        }
      }
    } catch (err) {
      console.warn("⚠️ Poster fetch warning:", err);
    } finally {
      setGeneratingPoster(false);
    }
  };

  // ============================================================
  // VISUAL TYPE + STYLE BUTTONS
  // ============================================================

  const selectVisualType = (type) => {
    setVisualType(type);
    if (type === "Marketing Poster") {
      setPreviewMode("poster");
    } else {
      setPreviewMode("card");
    }
  };

  const selectVisualStyle = (style) => {
    setVisualStyle(style);
    // Style changes the card colors (and the AI picture if shown)
    if (previewMode === "image") {
      applyImage(buildImageUrl(inputTopic, visualType, style));
    }
  };

  const retryImage = () => {
    applyImage(buildImageUrl(inputTopic, visualType, visualStyle));
  };

  // ============================================================
  // LOAD LATEST AI CONTENT
  // ============================================================

  const loadLatestVisual = () => {
    setLoading(true);
    setError("");

    try {
      const currentCompany = getCompany();
      setCompany(currentCompany);

      const savedContent = localStorage.getItem("saamiLatestAIContent");

      let parsedContent = null;
      if (savedContent) {
        try {
          parsedContent = JSON.parse(savedContent);
        } catch (_) { }
      }

      if (!parsedContent) {
        parsedContent = {
          topic: "NEET exam",
          platform: "Telegram",
          contentType: "Marketing Poster",
          caption:
            "Get complete guidance, expected cut-offs, counselling dates, and college updates for NEET 2026. Stay ahead with NEET Xpert! #NEET2026 #NEETExam #MedicalAspirants",
        };
      }

      setLatestContent(parsedContent);

      const activeTopic = parsedContent.topic || "NEET exam";
      setInputTopic(activeTopic);

      // Platform: only the three supported ones
      const allowed = ["Telegram", "Discord", "Mastodon"];
      setPlatform(
        allowed.includes(parsedContent.platform)
          ? parsedContent.platform
          : "Telegram"
      );

      setVisualType("Marketing Poster");
      setPreviewMode("poster");

      // Poster data
      if (parsedContent.poster) {
        setPosterData(parsedContent.poster);
        setReviewStatus("✓ Poster Ready");
      } else {
        fetchPoster(activeTopic, currentCompany.name, "Telegram");
      }

      // Image
      const imageData = parsedContent.image;
      if (imageData && imageData.url) {
        const fullImageUrl = imageData.url.startsWith("http")
          ? imageData.url
          : `${API_BASE}${imageData.url}`;
        applyImage(fullImageUrl);
      } else {
        applyImage(buildImageUrl(activeTopic, "Marketing Poster", visualStyle));
      }
    } catch (error) {
      console.error("❌ Visual loading error:", error);
      setError("Unable to load the latest generated visual.");
      setLatestContent(null);
      setImageUrl("");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLatestVisual();
  }, []);

  // ============================================================
  // GET TOPIC / CAPTION
  // ============================================================

  const topic =
    latestContent?.topic ||
    latestContent?.trend?.label ||
    "AI-generated social media visual";

  const caption =
    latestContent?.caption || "AI-generated social media content";

  // ============================================================
  // DOWNLOAD IMAGE
  // ============================================================

  const downloadVisual = async () => {
    if (previewMode === "card" && posterRef.current) {
      try {
        const dataUrl = await toPng(posterRef.current, { pixelRatio: 2, cacheBust: false });
        const a = document.createElement("a");
        a.href = dataUrl;
        a.download = `${(inputTopic || "saami-visual").toLowerCase().replace(/[^a-z0-9]+/g, "-")}.png`;
        a.click();
      } catch (e) {
        console.error("Download error:", e);
      }
      return;
    }

    if (previewMode === "poster" || !imageUrl) {
      exportPosterToPng(
        posterData || {},
        inputTopic || topic,
        company.name || "NEET Xpert"
      );
      return;
    }

    try {
      const response = await fetch(imageUrl);
      if (!response.ok) {
        throw new Error("Could not download image.");
      }
      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = blobUrl;
      link.download = `${(inputTopic || latestContent?.topic || "saami-visual")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")}.png`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(blobUrl);
    } catch (error) {
      console.error("❌ Download error:", error);
      window.open(imageUrl, "_blank");
    }
  };

  // ============================================================
  // APPROVE VISUAL (also posts to Telegram)
  // ============================================================

  const approveVisual = async () => {
    // Keep existing approve behaviour
    setReviewStatus("✓ Approved");

    if (!posterRef.current) return;

    setTgLoading(true);
    setTgMessage("");

    try {
      const imageDataUrl = await toPng(posterRef.current, {
        pixelRatio: 2,
        cacheBust: false,
      });

      const cap = [inputTopic || topic, latestContent?.caption]
        .filter(Boolean)
        .join(" — ")
        .slice(0, 1024);

      const res = await fetch(`${BACKEND_BASE}/api/publish/telegram`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ caption: cap, imageDataUrl }),
      });

      const data = await res.json();

      if (!res.ok || !data.ok) {
        setTgMessage("❌ " + (data.error || "Telegram publish failed"));
      } else {
        setTgMessage("✅ Posted to Telegram!");
      }
    } catch (err) {
      setTgMessage("❌ " + (err.message || "Failed to capture poster"));
    } finally {
      setTgLoading(false);
      setTimeout(() => setTgMessage(""), 5000);
    }
  };

  const reviewLatest = () => {
    loadLatestVisual();
  };

  // ============================================================
  // RENDER
  // ============================================================

  return (
    <main className="main-content">
      {/* HEADER */}

      <header className="topbar">
        <div>
          <h1>Visual Content 🎨</h1>
          <p>
            Review AI-generated visual content before publishing it to social
            media.
          </p>
        </div>

        <div className="topbar-actions">
          <button
            className="refresh-button"
            onClick={reviewLatest}
            disabled={loading}
          >
            {loading ? "Loading..." : "↻ Refresh Visual"}
          </button>

          <div className="user-circle">
            {company.name?.charAt(0).toUpperCase() || "A"}
          </div>
        </div>
      </header>

      {/* COMPANY CONTEXT */}

      <section className="company-context">
        <div className="context-left">
          <div className="company-icon">
            {company.name?.charAt(0).toUpperCase() || "C"}
          </div>

          <div>
            <span>CREATING FOR</span>
            <h3>{company.name}</h3>
            <p>
              {company.industry}
              {" · "}
              {company.audience || "your audience"}
            </p>
          </div>
        </div>

        <div className="context-tags">
          <span>{company.tone || "Professional"} tone</span>
          <span>{platform}</span>
        </div>
      </section>

      {/* ERROR */}

      {error && (
        <section className="dashboard-card">
          <div className="insight-box">
            <div className="insight-icon">⚠️</div>
            <p>
              <strong>Visual review</strong>
              <br />
              {error}
            </p>
          </div>
        </section>
      )}

      {/* LOADING */}

      {loading && (
        <section className="dashboard-card">
          <div style={{ padding: "50px", textAlign: "center" }}>
            <div style={{ fontSize: "40px", marginBottom: "12px" }}>🎨</div>
            <h3>Loading your latest visual...</h3>
            <p>
              SAAMI is retrieving the generated visual from the content
              pipeline.
            </p>
          </div>
        </section>
      )}

      {/* VISUAL REVIEW */}

      {!loading && imageUrl && (
        <section className="visual-studio-layout">
          {/* LEFT — SETTINGS */}

          <div className="dashboard-card visual-settings-card">
            <div className="card-header">
              <div>
                <h2>Visual Review</h2>
                <p>Review the visual generated by SAAMI's Design Agent.</p>
              </div>
            </div>

            {/* TOPIC */}

            <div className="studio-field">
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: "8px",
                }}
              >
                <label style={{ margin: 0 }}>CONTENT TOPIC</label>
                <span
                  style={{
                    fontSize: "11px",
                    color: "#6C5CE7",
                    fontWeight: 700,
                  }}
                >
                  Customizable
                </span>
              </div>

              <div style={{ display: "flex", gap: "8px" }}>
                <input
                  type="text"
                  value={inputTopic}
                  onChange={(e) => setInputTopic(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      fetchPoster(inputTopic, company.name, platform);
                    }
                  }}
                  placeholder="Enter any topic (e.g. NEET exam, AI Bootcamp)..."
                  style={{
                    flex: 1,
                    padding: "10px 14px",
                    borderRadius: "10px",
                    border: "1.5px solid #CBD5E1",
                    fontWeight: 600,
                    fontSize: "13.5px",
                  }}
                />
                <button
                  type="button"
                  onClick={() => fetchPoster(inputTopic, company.name, platform)}
                  disabled={generatingPoster}
                  style={{
                    background: "linear-gradient(135deg, #6C5CE7, #4F46E5)",
                    color: "#FFFFFF",
                    border: "none",
                    borderRadius: "10px",
                    padding: "0 14px",
                    fontWeight: 700,
                    fontSize: "12.5px",
                    cursor: "pointer",
                    whiteSpace: "nowrap",
                    display: "flex",
                    alignItems: "center",
                    gap: "6px",
                    boxShadow: "0 4px 12px rgba(108, 92, 231, 0.28)",
                  }}
                >
                  {generatingPoster ? "⏳ Generating..." : "✨ Generate Poster"}
                </button>
              </div>
            </div>

            {/* PLATFORM */}

            <div className="studio-field">
              <label>PLATFORM</label>

              <select
                value={platform}
                onChange={(event) => setPlatform(event.target.value)}
              >
                <option>Telegram</option>
                <option>Discord</option>
                <option>Mastodon</option>
              </select>
            </div>

            {/* VISUAL TYPE */}

            <div className="studio-field">
              <label>VISUAL TYPE</label>

              <div className="studio-options">
                {[
                  ["Marketing Poster", "🎯"],
                  ["Infographic", "📊"],
                  ["Quote Card", "💬"],
                  ["Promotional", "📢"],
                  ["Educational", "📚"],
                ].map(([type, icon]) => (
                  <button
                    key={type}
                    className={
                      visualType === type
                        ? "studio-option selected"
                        : "studio-option"
                    }
                    onClick={() => selectVisualType(type)}
                  >
                    <span>{icon}</span>
                    {type}
                  </button>
                ))}
              </div>
            </div>

            {/* STYLE */}

            <div className="studio-field">
              <label>VISUAL STYLE</label>

              <div className="studio-options">
                {["Modern", "Minimal", "Bold", "Professional"].map((style) => (
                  <button
                    key={style}
                    className={
                      visualStyle === style
                        ? "studio-option selected"
                        : "studio-option"
                    }
                    onClick={() => selectVisualStyle(style)}
                  >
                    {style}
                  </button>
                ))}
              </div>
            </div>

            {/* STATUS */}

            <div className="insight-box" style={{ marginTop: "20px" }}>
              <div className="insight-icon">✨</div>
              <p>
                <strong>{reviewStatus}</strong>
                <br />
                This visual was generated as part of the SAAMI AI content
                pipeline.
              </p>
            </div>

            {/* ACTIONS */}

            <div className="content-actions">
              <button className="content-action secondary" onClick={reviewLatest}>
                ↻ Refresh
              </button>

              <button
                className="content-action primary"
                onClick={approveVisual}
                disabled={tgLoading}
                style={{
                  opacity: tgLoading ? 0.7 : 1,
                  cursor: tgLoading ? "wait" : "pointer",
                }}
              >
                {tgLoading ? "📤 Posting..." : "✓ Approve & Post"}
              </button>
            </div>

            {/* Telegram feedback */}
            {tgMessage && (
              <div
                style={{
                  marginTop: "10px",
                  padding: "10px 14px",
                  borderRadius: "8px",
                  background: tgMessage.startsWith("✅") ? "#ecfdf5" : "#fef2f2",
                  color: tgMessage.startsWith("✅") ? "#059669" : "#dc2626",
                  fontSize: "13px",
                  fontWeight: 600,
                }}
              >
                {tgMessage}
              </div>
            )}
          </div>

          {/* RIGHT — PREVIEW */}

          <div className="dashboard-card visual-preview-card">
            <div className="card-header">
              <div>
                <h2>Generated Visual</h2>
                <p>
                  {previewMode === "poster"
                    ? "Branded poster flyer for your audience."
                    : `${visualType} · ${visualStyle} style`}
                </p>
              </div>

              <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                <button
                  type="button"
                  style={{
                    background: previewMode === "poster" ? "#6C5CE7" : "#F1F5F9",
                    color: previewMode === "poster" ? "#FFFFFF" : "#475569",
                    border: "none",
                    borderRadius: "6px",
                    padding: "6px 12px",
                    fontSize: "12px",
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                  onClick={() => setPreviewMode("poster")}
                >
                  🎯 Poster Flyer
                </button>
                {visualType !== "Marketing Poster" && (
                  <button
                    type="button"
                    style={{
                      background: previewMode === "card" ? "#6C5CE7" : "#F1F5F9",
                      color: previewMode === "card" ? "#FFFFFF" : "#475569",
                      border: "none",
                      borderRadius: "6px",
                      padding: "6px 12px",
                      fontSize: "12px",
                      fontWeight: 700,
                      cursor: "pointer",
                    }}
                    onClick={() => setPreviewMode("card")}
                  >
                    🧩 Designed Card
                  </button>
                )}
                <button
                  type="button"
                  style={{
                    background: previewMode === "image" ? "#6C5CE7" : "#F1F5F9",
                    color: previewMode === "image" ? "#FFFFFF" : "#475569",
                    border: "none",
                    borderRadius: "6px",
                    padding: "6px 12px",
                    fontSize: "12px",
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                  onClick={() => setPreviewMode("image")}
                >
                  🖼️ Conceptual Image
                </button>
              </div>
            </div>

            {/* IMAGE / POSTER VIEW */}

            <div
              ref={posterRef}
              style={{
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
                alignItems: "center",
                padding: "16px",
                background: "rgba(0,0,0,0.02)",
                borderRadius: "16px",
                minHeight: "420px",
              }}
            >
              {previewMode === "poster" ? (
                <PosterVisual
                  posterData={posterData}
                  topic={inputTopic || topic}
                  brandName={company.name || "NEET Xpert"}
                  platform={platform}
                />
              ) : previewMode === "card" ? (
                <VisualCard
                  type={visualType === "Marketing Poster" ? "Infographic" : visualType}
                  topic={inputTopic || topic}
                  brandName={company.name}
                  platform={platform}
                  style={visualStyle}
                />
              ) : (
                <>
                  {imgLoading && !imgFailed && (
                    <p style={{ fontWeight: 600, color: "#6C5CE7" }}>
                      ⏳ Creating a new picture... (can take 10 to 40 seconds)
                    </p>
                  )}

                  {imgFailed ? (
                    <div style={{ textAlign: "center", padding: "30px" }}>
                      <p style={{ color: "#dc2626", fontWeight: 600 }}>
                        The picture could not be loaded. The free image site
                        is sometimes busy.
                      </p>
                      <button
                        type="button"
                        className="content-action primary"
                        onClick={retryImage}
                      >
                        ↻ Try again
                      </button>
                    </div>
                  ) : (
                    <img
                      key={imageUrl}
                      src={imageUrl}
                      alt={`SAAMI visual for ${inputTopic || topic}`}
                      crossOrigin="anonymous"
                      style={{
                        maxWidth: "100%",
                        maxHeight: "600px",
                        objectFit: "contain",
                        borderRadius: "12px",
                        boxShadow: "0 12px 35px rgba(0,0,0,0.12)",
                        opacity: imgLoading ? 0.3 : 1,
                      }}
                      onLoad={() => setImgLoading(false)}
                      onError={() => {
                        setImgLoading(false);
                        setImgFailed(true);
                      }}
                    />
                  )}
                </>
              )}
            </div>

            {/* IMAGE INFO */}

            <div className="visual-meta">
              <div>
                <span>COMPANY</span>
                <strong>{company.name}</strong>
              </div>

              <div>
                <span>TOPIC</span>
                <strong>{inputTopic || topic}</strong>
              </div>

              <div>
                <span>PLATFORM</span>
                <strong>{platform}</strong>
              </div>
            </div>

            {/* ACTIONS */}

            <div className="content-actions">
              <button
                className="content-action secondary"
                onClick={approveVisual}
              >
                ✓ {reviewStatus === "✓ Approved" ? "Approved" : "Approve"}
              </button>

              <button className="content-action primary" onClick={downloadVisual}>
                ↓ Download Visual
              </button>
            </div>
          </div>
        </section>
      )}

      {/* GENERATED CAPTION */}

      {!loading && latestContent && caption && (
        <section className="dashboard-card">
          <div className="card-header">
            <div>
              <h2>Associated AI Caption</h2>
              <p>The text content generated alongside this visual.</p>
            </div>

            <span className="ai-badge">SAAMI AI</span>
          </div>

          <div
            style={{
              background: "rgba(124, 58, 237, 0.04)",
              borderRadius: "14px",
              padding: "22px",
              lineHeight: "1.7",
              whiteSpace: "pre-wrap",
            }}
          >
            {caption}
          </div>
        </section>
      )}

      {/* VISUAL REVIEW CHECKLIST */}

      <section className="dashboard-card">
        <div className="card-header">
          <div>
            <h2>Visual Review Checklist</h2>
            <p>Quick checks before publishing.</p>
          </div>
        </div>

        <div className="dashboard-create-grid">
          <div className="create-option">
            <span>🎯</span>
            <strong>Topic Relevance</strong>
            <small>
              Make sure the visual clearly communicates the selected topic.
            </small>
          </div>

          <div className="create-option">
            <span>🏷️</span>
            <strong>Brand Consistency</strong>
            <small>
              Check that the company identity and visual style are appropriate.
            </small>
          </div>

          <div className="create-option">
            <span>📱</span>
            <strong>Platform Fit</strong>
            <small>
              Confirm that the visual works for the selected social platform.
            </small>
          </div>

          <div className="create-option">
            <span>✨</span>
            <strong>Final Quality</strong>
            <small>
              Review readability, layout and overall visual quality before
              publishing.
            </small>
          </div>
        </div>
      </section>

      {/* PIPELINE INFORMATION */}

      <section className="dashboard-card">
        <div className="card-header">
          <div>
            <h2>SAAMI Visual Pipeline</h2>
            <p>How this visual reached the review stage.</p>
          </div>
        </div>

        <div className="dashboard-create-grid">
          <div className="create-option">
            <span>🧠</span>
            <strong>Trend Analysis</strong>
            <small>SAAMI identifies relevant social-media trends.</small>
          </div>

          <div className="create-option">
            <span>✍️</span>
            <strong>Content Agent</strong>
            <small>
              AI generates content based on the user's topic and company
              profile.
            </small>
          </div>

          <div className="create-option">
            <span>🎨</span>
            <strong>Design Agent</strong>
            <small>Creates the branded visual output.</small>
          </div>

          <div className="create-option">
            <span>👀</span>
            <strong>Human Review</strong>
            <small>
              Review and approve the generated visual before publishing.
            </small>
          </div>
        </div>
      </section>
    </main>
  );
}

export default VisualContent;
