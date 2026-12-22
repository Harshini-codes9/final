import React, { useRef } from "react";

// ============================================================
// CLEAN SVG ICONS
// ============================================================
const PosterIcon = ({ type, color = "#6C5CE7", size = 20 }) => {
  const t = (type || "").toLowerCase();

  if (t.includes("chart") || t.includes("cut-off") || t.includes("stat") || t.includes("trending")) {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 3v18h18" />
        <path d="M18 9l-5 5-4-4-5 5" />
      </svg>
    );
  }
  if (t.includes("bell") || t.includes("update") || t.includes("alert") || t.includes("notif")) {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
        <path d="M13.73 21a2 2 0 0 1-3.46 0" />
      </svg>
    );
  }
  if (t.includes("building") || t.includes("college") || t.includes("detail") || t.includes("campus")) {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <rect x="4" y="2" width="16" height="20" rx="2" />
        <line x1="9" y1="22" x2="9" y2="2" />
        <path d="M14 6h2M14 10h2M14 14h2M14 18h2" />
      </svg>
    );
  }
  if (t.includes("currency") || t.includes("fee") || t.includes("money") || t.includes("bond")) {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="9" />
        <path d="M14.5 9h-5a2 2 0 0 0 0 4h5a2 2 0 0 1 0 4h-5M12 7v10" />
      </svg>
    );
  }
  if (t.includes("video") || t.includes("session") || t.includes("live") || t.includes("webinar")) {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="4" width="15" height="16" rx="3" />
        <polygon points="22 8 17 12 22 16 22 8" fill="currentColor" />
      </svg>
    );
  }
  if (t.includes("chat") || t.includes("review") || t.includes("message") || t.includes("comment")) {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
      </svg>
    );
  }
  if (t.includes("briefcase") || t.includes("branch") || t.includes("career") || t.includes("scope") || t.includes("medical")) {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z" />
        <path d="M12 15l-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z" />
      </svg>
    );
  }
  if (t.includes("check") || t.includes("support") || t.includes("guide") || t.includes("counsel")) {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <polyline points="9 12 11.5 14.5 15.5 9.5" />
      </svg>
    );
  }
  if (t.includes("file") || t.includes("paper") || t.includes("exam") || t.includes("analysis") || t.includes("doc")) {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <polyline points="14 2 14 8 20 8" />
        <line x1="16" y1="13" x2="8" y2="13" />
        <line x1="16" y1="17" x2="8" y2="17" />
      </svg>
    );
  }

  // Default spark/star icon
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
  );
};

// ============================================================
// MAIN POSTER VISUAL COMPONENT
// ============================================================
export default function PosterVisual({
  posterData = {},
  topic = "NEET exam",
  brandName = "NEET Xpert",
  platform = "Instagram",
  onDownloadReady = null
}) {
  const posterRef = useRef(null);

  // Defaults matching the user's high-converting exam poster example
  const data = {
    hookPrefix: posterData.hookPrefix || "LOOKING FOR",
    highlightHook: posterData.highlightHook || "RELIABLE INFORMATION",
    topicTitle: posterData.topicTitle || `${topic.toUpperCase()}?`,
    subHeader: posterData.subHeader || `Follow our official ${platform} channel for complete guidance.`,
    sloganBadge: posterData.sloganBadge || "YOUR JOURNEY • OUR GUIDANCE • YOUR SUCCESS!",
    brandName: posterData.brandName || brandName || "NEET Xpert",
    categoryTitle: posterData.categoryTitle || "WHAT YOU'LL GET ON OUR CHANNEL:",
    bulletPoints: posterData.bulletPoints?.length ? posterData.bulletPoints : [
      { title: "COLLEGE CUT-OFFS", desc: "Previous year and expected cut-offs", icon: "chart", color: "#6C5CE7" },
      { title: "NEET PG EXAM & COUNSELLING UPDATES", desc: "Latest notifications and deadlines", icon: "bell", color: "#0984E3" },
      { title: "COLLEGE-WISE DETAILS", desc: "Seats, facilities, and admission process", icon: "building", color: "#00CEC9" },
      { title: "FEE STRUCTURE & BOND DETAILS", desc: "State-wise and college-wise information", icon: "currency", color: "#00B894" },
      { title: "LIVE SESSIONS BY COUNSELLORS", desc: "Real-time Q&A and guidance", icon: "video", color: "#E17055" },
      { title: "COLLEGE REVIEWS", desc: "Honest insights from students and experts", icon: "chat", color: "#E84393" },
      { title: "BRANCH EXPOSURE", desc: "Scope, demand, and career options for each branch", icon: "briefcase", color: "#0984E3" },
      { title: "COMPLETE COUNSELLING SUPPORT", desc: "Step-by-step process guidance", icon: "check", color: "#6C5CE7" },
      { title: "EXAM PAPER ANALYSIS", desc: "Difficulty level, trends, and strategy", icon: "file-text", color: "#00B894" }
    ],
    characterTheme: posterData.characterTheme || "doctor",
    characterImageUrl: posterData.characterImageUrl || `https://image.pollinations.ai/prompt/${encodeURIComponent(
      `friendly young student, ${topic || "studying"}, isolated portrait, studio lighting, clean bright background, professional photo`
    )}?width=600&height=800&seed=${Math.floor(Math.random() * 100000)}&nologo=true`,
    phoneMockup: posterData.phoneMockup || {
      handle: `@${(brandName || 'neet_xpert').toLowerCase().replace(/[^a-z0-9]/g, '_')}`,
      followers: "128K",
      posts: "452",
      headline: `${brandName || 'NEET Xpert'} Official`,
      bio: "Your trusted mentor for NEET • Cut-offs, Updates & Counselling Support"
    },
    footerTagline: posterData.footerTagline || `Stay informed. Stay ahead with ${brandName || 'NEET Xpert'}.`,
    ctaButtonText: posterData.ctaButtonText || "FOLLOW US NOW!",
    ctaPlatform: posterData.ctaPlatform || platform || "Instagram"
  };

  // Color palette for badges
  const badgeColors = [
    "#6C5CE7", "#0984E3", "#00CEC9", "#00B894",
    "#E17055", "#E84393", "#0984E3", "#6C5CE7", "#00B894"
  ];

  return (
    <div
      ref={posterRef}
      id="saami-poster-canvas"
      style={{
        width: "100%",
        maxWidth: "580px",
        margin: "0 auto",
        backgroundColor: "#FFFFFF",
        borderRadius: "16px",
        overflow: "hidden",
        boxShadow: "0 20px 50px rgba(15, 23, 42, 0.18), 0 0 0 1px rgba(0,0,0,0.06)",
        fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
        color: "#0F172A",
        position: "relative",
        userSelect: "none"
      }}
    >
      {/* ====================================================
          TOP HEADER
      ==================================================== */}
      <div style={{ padding: "26px 28px 14px 28px", position: "relative" }}>

        {/* BRAND & LOGO CORNER */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "8px" }}>
          <div>
            <span style={{
              fontSize: "13px",
              fontWeight: 800,
              letterSpacing: "0.08em",
              color: "#1E293B",
              textTransform: "uppercase"
            }}>
              {data.hookPrefix}
            </span>
          </div>

          {/* BRAND BADGE */}
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <div style={{
              width: "30px",
              height: "30px",
              borderRadius: "8px",
              background: "linear-gradient(135deg, #6C5CE7 0%, #3B82F6 100%)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#FFF",
              fontSize: "16px",
              fontWeight: 800,
              boxShadow: "0 4px 10px rgba(108, 92, 231, 0.3)"
            }}>
              ✦
            </div>
            <span style={{ fontSize: "16px", fontWeight: 800, color: "#0F172A", letterSpacing: "-0.01em" }}>
              {data.brandName}
            </span>
          </div>
        </div>

        {/* HEADLINE WITH PURPLE HIGHLIGHT PILL */}
        <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: "8px", marginBottom: "6px" }}>
          <div style={{
            background: "linear-gradient(90deg, #7C3AED 0%, #9333EA 100%)",
            color: "#FFFFFF",
            padding: "5px 14px",
            borderRadius: "6px",
            fontSize: "17px",
            fontWeight: 800,
            letterSpacing: "0.04em",
            textTransform: "uppercase",
            boxShadow: "0 4px 12px rgba(124, 58, 237, 0.28)"
          }}>
            {data.highlightHook}
          </div>
          <span style={{ fontSize: "17px", fontWeight: 800, color: "#1E293B" }}>
            ON
          </span>
        </div>

        {/* HUGE MAIN TOPIC TITLE */}
        <div style={{
          fontSize: "32px",
          fontWeight: 900,
          color: "#0F2B61",
          lineHeight: "1.1",
          letterSpacing: "-0.02em",
          marginBottom: "10px",
          textTransform: "uppercase"
        }}>
          {data.topicTitle}
        </div>

        {/* SUBHEADER + FLOATING BADGE */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "10px", borderTop: "1px solid #F1F5F9", paddingTop: "10px" }}>
          <div style={{ fontSize: "12px", color: "#475569", fontWeight: 500 }}>
            {data.subHeader.includes("Follow") ? (
              <>
                Follow our official <span style={{ color: "#7C3AED", fontWeight: 700 }}>{data.ctaPlatform} channel</span> for complete guidance.
              </>
            ) : data.subHeader}
          </div>

          {/* SLOGAN BADGE */}
          <div style={{
            background: "#0F172A",
            color: "#FACC15",
            padding: "5px 10px",
            borderRadius: "6px",
            fontSize: "9.5px",
            fontWeight: 800,
            letterSpacing: "0.05em",
            whiteSpace: "nowrap",
            display: "flex",
            alignItems: "center",
            gap: "5px",
            boxShadow: "0 2px 8px rgba(0,0,0,0.12)"
          }}>
            <span>📢</span> {data.sloganBadge}
          </div>
        </div>
      </div>

      {/* ====================================================
          MAIN CONTENT BODY (TWO COLUMNS)
      ==================================================== */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "1.25fr 0.95fr",
        padding: "0 24px 20px 24px",
        gap: "18px",
        position: "relative"
      }}>

        {/* LEFT COLUMN: WHAT YOU'LL GET LIST */}
        <div>
          {/* SECTION HEADER PILL */}
          <div style={{
            background: "linear-gradient(90deg, #5B21B6 0%, #7C3AED 100%)",
            color: "#FFFFFF",
            padding: "7px 14px",
            borderRadius: "6px",
            fontSize: "11px",
            fontWeight: 800,
            letterSpacing: "0.06em",
            marginBottom: "12px",
            display: "inline-block",
            boxShadow: "0 2px 6px rgba(91, 33, 182, 0.2)"
          }}>
            {data.categoryTitle}
          </div>

          {/* BULLET BADGES LIST */}
          <div style={{ display: "flex", flexDirection: "column", gap: "7.5px" }}>
            {data.bulletPoints.map((item, index) => {
              const itemColor = item.color || badgeColors[index % badgeColors.length];
              return (
                <div
                  key={index}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                    background: "#FFFFFF",
                    border: "1px solid #E2E8F0",
                    borderRadius: "30px",
                    padding: "5px 12px 5px 6px",
                    boxShadow: "0 2px 5px rgba(0,0,0,0.02)",
                    transition: "all 0.2s ease"
                  }}
                >
                  {/* ROUND COLORED ICON BADGE */}
                  <div style={{
                    width: "28px",
                    height: "28px",
                    minWidth: "28px",
                    borderRadius: "50%",
                    background: itemColor,
                    color: "#FFFFFF",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    boxShadow: `0 2px 6px ${itemColor}55`
                  }}>
                    <PosterIcon type={item.icon || item.title} color="#FFF" size={14} />
                  </div>

                  {/* TITLE AND DESCRIPTION */}
                  <div style={{ overflow: "hidden" }}>
                    <div style={{
                      fontSize: "11px",
                      fontWeight: 800,
                      color: "#1E293B",
                      lineHeight: "1.2",
                      letterSpacing: "0.01em",
                      textTransform: "uppercase"
                    }}>
                      {item.title}
                    </div>
                    {item.desc && (
                      <div style={{
                        fontSize: "9px",
                        color: "#64748B",
                        lineHeight: "1.2",
                        marginTop: "1px",
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis"
                      }}>
                        {item.desc}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* RIGHT COLUMN: PROFESSIONAL AVATAR + SMARTPHONE MOCKUP */}
        <div style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          alignItems: "center",
          position: "relative"
        }}>

          {/* CHARACTER AVATAR IMAGE */}
          <div style={{
            width: "100%",
            height: "240px",
            borderRadius: "16px",
            overflow: "hidden",
            position: "relative",
            background: "linear-gradient(180deg, #F8FAFC 0%, #E2E8F0 100%)",
            boxShadow: "0 8px 20px rgba(0,0,0,0.06)",
            border: "1px solid #E2E8F0"
          }}>
            <img
              src={data.characterImageUrl}
              alt={data.characterTheme}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                objectPosition: "top center"
              }}
              onError={(e) => {
                // Fallback clean placeholder avatar if image fails
                e.target.src = "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=600&auto=format&fit=crop&q=80";
              }}
            />
            {/* Subtle Gradient Overlay */}
            <div style={{
              position: "absolute",
              bottom: 0,
              left: 0,
              right: 0,
              height: "45px",
              background: "linear-gradient(to top, rgba(255,255,255,0.9), transparent)"
            }} />
          </div>

          {/* 3D SMARTPHONE MOCKUP PREVIEW */}
          <div style={{
            width: "92%",
            marginTop: "12px",
            background: "#0F172A",
            borderRadius: "18px",
            padding: "8px",
            boxShadow: "0 14px 28px rgba(15, 23, 42, 0.25)",
            border: "2px solid #334155",
            transform: "rotate(-1.5deg)"
          }}>
            {/* PHONE SCREEN */}
            <div style={{
              background: "#FFFFFF",
              borderRadius: "12px",
              padding: "10px",
              fontSize: "10px"
            }}>
              {/* STATUS BAR NOTCH */}
              <div style={{ display: "flex", justifyContent: "center", marginBottom: "6px" }}>
                <div style={{ width: "35px", height: "4px", background: "#E2E8F0", borderRadius: "10px" }} />
              </div>

              {/* PROFILE HEADER */}
              <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "6px" }}>
                <div style={{
                  width: "28px",
                  height: "28px",
                  borderRadius: "50%",
                  background: "linear-gradient(135deg, #7C3AED, #EC4899)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#FFF",
                  fontWeight: 900,
                  fontSize: "11px"
                }}>
                  {data.brandName.charAt(0)}
                </div>
                <div>
                  <div style={{ fontWeight: 800, fontSize: "10px", color: "#0F172A" }}>
                    {data.phoneMockup.handle}
                  </div>
                  <div style={{ fontSize: "8.5px", color: "#64748B" }}>
                    {data.phoneMockup.followers} followers • {data.phoneMockup.posts} posts
                  </div>
                </div>
              </div>

              {/* BIO / HIGHLIGHT */}
              <div style={{ fontSize: "8.5px", color: "#334155", lineHeight: "1.3", marginBottom: "8px" }}>
                {data.phoneMockup.bio}
              </div>

              {/* FOLLOW BUTTON ON PHONE */}
              <div style={{
                background: "#0284C7",
                color: "#FFFFFF",
                textAlign: "center",
                padding: "4px 0",
                borderRadius: "6px",
                fontWeight: 700,
                fontSize: "9px"
              }}>
                Follow
              </div>
            </div>
          </div>

        </div>

      </div>

      {/* ====================================================
          BOTTOM FOOTER CTA BANNER
      ==================================================== */}
      <div style={{
        background: "linear-gradient(90deg, #0A1931 0%, #150E56 100%)",
        padding: "14px 24px",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        color: "#FFFFFF"
      }}>
        {/* FOOTER TEXT */}
        <div>
          <div style={{ fontSize: "11.5px", color: "#CBD5E1", fontWeight: 500 }}>
            Stay informed. Stay ahead with
          </div>
          <div style={{ fontSize: "15px", fontWeight: 900, color: "#FACC15", letterSpacing: "0.02em" }}>
            {data.brandName}
          </div>
        </div>

        {/* CTA BUTTON */}
        <div style={{
          background: "linear-gradient(90deg, #EC4899 0%, #8B5CF6 100%)",
          color: "#FFFFFF",
          padding: "9px 18px",
          borderRadius: "30px",
          fontWeight: 900,
          fontSize: "12px",
          letterSpacing: "0.04em",
          display: "flex",
          alignItems: "center",
          gap: "8px",
          boxShadow: "0 4px 15px rgba(236, 72, 153, 0.4)",
          cursor: "pointer"
        }}>
          {/* INSTAGRAM CAMERA / SOCIAL ICON */}
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
            <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
            <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
          </svg>
          <span>{data.ctaButtonText}</span>
          <span>👉</span>
        </div>
      </div>

    </div>
  );
}

// ============================================================
// CANVAS PNG EXPORTER FOR HIGH-RES DOWNLOAD
// ============================================================
export const exportPosterToPng = (posterData = {}, topic = "NEET exam", brandName = "NEET Xpert") => {
  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = 1350;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  // Background
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, 1080, 1350);

  // Top header text
  ctx.fillStyle = "#0F172A";
  ctx.font = "bold 26px sans-serif";
  ctx.fillText("LOOKING FOR", 60, 80);

  // Brand Name on right
  ctx.font = "bold 32px sans-serif";
  ctx.fillStyle = "#6C5CE7";
  ctx.fillText("✦ " + (brandName || "NEET Xpert"), 760, 80);

  // Purple Highlight Banner
  ctx.fillStyle = "#7C3AED";
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(60, 105, 460, 52, 10);
  else ctx.rect(60, 105, 460, 52);
  ctx.fill();

  ctx.fillStyle = "#FFFFFF";
  ctx.font = "bold 30px sans-serif";
  ctx.fillText("RELIABLE INFORMATION", 80, 142);

  ctx.fillStyle = "#0F172A";
  ctx.font = "bold 30px sans-serif";
  ctx.fillText("ON", 540, 142);

  // Giant Topic Title
  ctx.fillStyle = "#0F2B61";
  ctx.font = "900 52px sans-serif";
  const displayTitle = (posterData.topicTitle || `${topic.toUpperCase()}?`);
  ctx.fillText(displayTitle, 60, 225);

  // Subheader
  ctx.fillStyle = "#475569";
  ctx.font = "500 22px sans-serif";
  ctx.fillText("Follow our official channel for complete guidance.", 60, 270);

  // Slogan Badge on right
  ctx.fillStyle = "#0F172A";
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(610, 240, 410, 42, 8);
  else ctx.rect(610, 240, 410, 42);
  ctx.fill();
  ctx.fillStyle = "#FACC15";
  ctx.font = "bold 15px sans-serif";
  ctx.fillText("📢 " + (posterData.sloganBadge || "YOUR JOURNEY • OUR GUIDANCE • YOUR SUCCESS!"), 625, 268);

  // Separator line
  ctx.strokeStyle = "#E2E8F0";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(60, 305);
  ctx.lineTo(1020, 305);
  ctx.stroke();

  // "WHAT YOU'LL GET" Ribbon
  ctx.fillStyle = "#6D28D9";
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(60, 330, 360, 44, 8);
  else ctx.rect(60, 330, 360, 44);
  ctx.fill();
  ctx.fillStyle = "#FFFFFF";
  ctx.font = "bold 18px sans-serif";
  ctx.fillText(posterData.categoryTitle || "WHAT YOU'LL GET ON OUR CHANNEL:", 75, 358);

  // 8-9 Bullet items
  const points = posterData.bulletPoints?.length ? posterData.bulletPoints : [
    { title: "COLLEGE CUT-OFFS", desc: "Previous year and expected cut-offs", color: "#6C5CE7" },
    { title: "EXAM & COUNSELLING UPDATES", desc: "Latest notifications and deadlines", color: "#0984E3" },
    { title: "COLLEGE-WISE DETAILS", desc: "Seats, facilities, and admission process", color: "#00CEC9" },
    { title: "FEE STRUCTURE & BOND DETAILS", desc: "State-wise and college-wise information", color: "#00B894" },
    { title: "LIVE SESSIONS BY EXPERTS", desc: "Real-time Q&A and guidance", color: "#E17055" },
    { title: "COLLEGE REVIEWS", desc: "Honest insights from students and experts", color: "#E84393" },
    { title: "BRANCH EXPOSURE", desc: "Scope, demand, and career options", color: "#0984E3" },
    { title: "COMPLETE COUNSELLING SUPPORT", desc: "Step-by-step process guidance", color: "#6C5CE7" },
    { title: "EXAM PAPER ANALYSIS", desc: "Difficulty level, trends, and strategy", color: "#00B894" }
  ];

  const startY = 398;
  const gap = 84;
  const badgeColors = ["#6C5CE7", "#0984E3", "#00CEC9", "#00B894", "#E17055", "#E84393", "#0984E3", "#6C5CE7", "#00B894"];

  points.slice(0, 9).forEach((pt, i) => {
    const y = startY + (i * gap);
    // Card background
    ctx.fillStyle = "#FFFFFF";
    ctx.strokeStyle = "#E2E8F0";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(60, y, 540, 68, 34);
    else ctx.rect(60, y, 540, 68);
    ctx.fill();
    ctx.stroke();

    // Icon Circle
    const col = pt.color || badgeColors[i % badgeColors.length];
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(96, y + 34, 22, 0, Math.PI * 2);
    ctx.fill();

    // Inner icon symbol
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "bold 20px sans-serif";
    ctx.fillText("✓", 89, y + 41);

    // Title
    ctx.fillStyle = "#1E293B";
    ctx.font = "bold 18px sans-serif";
    ctx.fillText(pt.title.slice(0, 36), 130, y + 30);

    // Description
    if (pt.desc) {
      ctx.fillStyle = "#64748B";
      ctx.font = "500 14px sans-serif";
      ctx.fillText(pt.desc.slice(0, 52), 130, y + 54);
    }
  });

  // Right Side: Card for character & mockup
  ctx.fillStyle = "#F8FAFC";
  ctx.strokeStyle = "#CBD5E1";
  ctx.lineWidth = 2;
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(630, 330, 390, 420, 24);
  else ctx.rect(630, 330, 390, 420);
  ctx.fill();
  ctx.stroke();

  // Character hero card
  const grad = ctx.createLinearGradient(630, 330, 630, 750);
  grad.addColorStop(0, "#7C3AED");
  grad.addColorStop(1, "#3B82F6");
  ctx.fillStyle = grad;
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(650, 350, 350, 380, 18);
  else ctx.rect(650, 350, 350, 380);
  ctx.fill();

  ctx.fillStyle = "#FFFFFF";
  ctx.font = "bold 26px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("EXPERT GUIDANCE", 825, 510);
  ctx.font = "500 19px sans-serif";
  ctx.fillText(brandName || "NEET Xpert", 825, 550);
  ctx.textAlign = "left";

  // Phone Mockup
  ctx.fillStyle = "#0F172A";
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(645, 780, 360, 370, 24);
  else ctx.rect(645, 780, 360, 370);
  ctx.fill();

  ctx.fillStyle = "#FFFFFF";
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(655, 790, 340, 350, 16);
  else ctx.rect(655, 790, 340, 350);
  ctx.fill();

  ctx.fillStyle = "#0F172A";
  ctx.font = "bold 20px sans-serif";
  ctx.fillText(posterData.phoneMockup?.handle || "@channel_official", 675, 835);

  ctx.fillStyle = "#64748B";
  ctx.font = "500 15px sans-serif";
  ctx.fillText((posterData.phoneMockup?.followers || "128K") + " followers • Official Channel", 675, 865);

  ctx.fillStyle = "#0284C7";
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(675, 895, 300, 48, 8);
  else ctx.rect(675, 895, 300, 48);
  ctx.fill();

  ctx.fillStyle = "#FFFFFF";
  ctx.font = "bold 18px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("Follow on Instagram", 825, 925);
  ctx.textAlign = "left";

  // Bottom Footer Band
  const footerGrad = ctx.createLinearGradient(0, 1190, 1080, 1350);
  footerGrad.addColorStop(0, "#0A1931");
  footerGrad.addColorStop(1, "#150E56");
  ctx.fillStyle = footerGrad;
  ctx.fillRect(0, 1190, 1080, 160);

  // Footer text
  ctx.fillStyle = "#CBD5E1";
  ctx.font = "500 22px sans-serif";
  ctx.fillText("Stay informed. Stay ahead with", 60, 1245);

  ctx.fillStyle = "#FACC15";
  ctx.font = "900 32px sans-serif";
  ctx.fillText(brandName || "NEET Xpert", 60, 1285);

  // CTA Button
  const ctaGrad = ctx.createLinearGradient(680, 1225, 1020, 1285);
  ctaGrad.addColorStop(0, "#EC4899");
  ctaGrad.addColorStop(1, "#8B5CF6");
  ctx.fillStyle = ctaGrad;
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(680, 1225, 340, 62, 31);
  else ctx.rect(680, 1225, 340, 62);
  ctx.fill();

  ctx.fillStyle = "#FFFFFF";
  ctx.font = "900 22px sans-serif";
  ctx.fillText("📷 " + (posterData.ctaButtonText || "FOLLOW US NOW!"), 720, 1264);

  // Download trigger
  const link = document.createElement("a");
  link.download = `${(topic || "saami-poster").toLowerCase().replace(/[^a-z0-9]+/g, "-")}-poster.png`;
  link.href = canvas.toDataURL("image/png");
  document.body.appendChild(link);
  link.click();
  link.remove();
};

