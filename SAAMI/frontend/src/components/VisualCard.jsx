// Designed cards (no AI picture, so no garbled text and always on-topic)

const THEMES = {
  Modern: {
    bg: "linear-gradient(135deg, #6C5CE7 0%, #4F46E5 55%, #0984E3 100%)",
    text: "#FFFFFF",
    sub: "rgba(255,255,255,0.82)",
    accent: "#FFD93D",
    accentText: "#1F2937",
    panel: "rgba(255,255,255,0.14)",
  },
  Minimal: {
    bg: "#FFFFFF",
    text: "#111827",
    sub: "#6B7280",
    accent: "#6C5CE7",
    accentText: "#FFFFFF",
    panel: "#F3F4F6",
  },
  Bold: {
    bg: "linear-gradient(135deg, #111827 0%, #1F2937 100%)",
    text: "#FFFFFF",
    sub: "#D1D5DB",
    accent: "#FACC15",
    accentText: "#111827",
    panel: "rgba(250,204,21,0.12)",
  },
  Professional: {
    bg: "linear-gradient(160deg, #0B2545 0%, #13315C 100%)",
    text: "#FFFFFF",
    sub: "#BFD0E4",
    accent: "#8DA9C4",
    accentText: "#0B2545",
    panel: "rgba(255,255,255,0.10)",
  },
};

const QUOTES = [
  (t) => `Every big result in ${t} starts with one small step today.`,
  (t) => `Consistency beats intensity. Keep showing up for ${t}.`,
  (t) => `Prepare well for ${t}. Your future self will thank you.`,
  (t) => `Progress in ${t} is built one focused day at a time.`,
];

function VisualCard({ type, topic, brandName, platform, style }) {
  const t = THEMES[style] || THEMES.Modern;
  const topicText = (topic || "your topic").trim();
  const brand = brandName || "Your Brand";
  const channel = platform || "Telegram";

  const outer = {
    width: "100%",
    maxWidth: "500px",
    aspectRatio: "1 / 1",
    background: t.bg,
    color: t.text,
    borderRadius: "18px",
    padding: "34px",
    boxSizing: "border-box",
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
    fontFamily: "Inter, Arial, sans-serif",
    overflow: "hidden",
    border: style === "Minimal" ? "2px solid #E5E7EB" : "none",
    boxShadow: "0 12px 35px rgba(0,0,0,0.15)",
  };

  const brandRow = (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        fontSize: "13px",
        fontWeight: 800,
        letterSpacing: "0.5px",
      }}
    >
      <span style={{ color: t.accent }}>✦ {brand}</span>
      <span style={{ color: t.sub, fontWeight: 600 }}>{type}</span>
    </div>
  );

  const footer = (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        fontSize: "12px",
        color: t.sub,
        fontWeight: 600,
      }}
    >
      <span>Follow us on {channel}</span>
      <span
        style={{
          background: t.accent,
          color: t.accentText,
          padding: "6px 14px",
          borderRadius: "999px",
          fontWeight: 800,
        }}
      >
        FOLLOW →
      </span>
    </div>
  );

  // ---------------------- INFOGRAPHIC ----------------------
  if (type === "Infographic") {
    const steps = [
      ["Know the basics", `Understand what ${topicText} is really about`],
      ["Plan your time", "Break the work into small daily goals"],
      ["Practise often", "Revise and test yourself every week"],
      ["Stay consistent", "Small steps every day add up fast"],
    ];
    return (
      <div style={outer}>
        {brandRow}
        <div>
          <div style={{ fontSize: "12px", color: t.sub, fontWeight: 700 }}>
            4 STEPS TO
          </div>
          <div
            style={{
              fontSize: "30px",
              fontWeight: 900,
              lineHeight: 1.1,
              textTransform: "uppercase",
              marginBottom: "14px",
            }}
          >
            {topicText}
          </div>
          {steps.map(([title, desc], i) => (
            <div
              key={title}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "12px",
                background: t.panel,
                borderRadius: "12px",
                padding: "9px 12px",
                marginBottom: "8px",
              }}
            >
              <div
                style={{
                  minWidth: "30px",
                  height: "30px",
                  borderRadius: "50%",
                  background: t.accent,
                  color: t.accentText,
                  fontWeight: 900,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {i + 1}
              </div>
              <div>
                <div style={{ fontWeight: 800, fontSize: "14px" }}>{title}</div>
                <div style={{ fontSize: "12px", color: t.sub }}>{desc}</div>
              </div>
            </div>
          ))}
        </div>
        {footer}
      </div>
    );
  }

  // ---------------------- QUOTE CARD ----------------------
  if (type === "Quote Card") {
    const quote = QUOTES[topicText.length % QUOTES.length](topicText);
    return (
      <div style={{ ...outer, textAlign: "center" }}>
        {brandRow}
        <div>
          <div
            style={{
              fontSize: "80px",
              lineHeight: 0.6,
              color: t.accent,
              fontWeight: 900,
            }}
          >
            “
          </div>
          <div
            style={{
              fontSize: "27px",
              fontWeight: 800,
              lineHeight: 1.3,
              padding: "0 6px",
            }}
          >
            {quote}
          </div>
          <div
            style={{
              width: "60px",
              height: "4px",
              background: t.accent,
              margin: "20px auto 8px",
              borderRadius: "4px",
            }}
          />
          <div style={{ fontSize: "13px", color: t.sub, fontWeight: 700 }}>
            {brand}
          </div>
        </div>
        {footer}
      </div>
    );
  }

  // ---------------------- PROMOTIONAL ----------------------
  if (type === "Promotional") {
    return (
      <div style={outer}>
        {brandRow}
        <div>
          <div
            style={{
              display: "inline-block",
              background: t.accent,
              color: t.accentText,
              fontWeight: 900,
              fontSize: "12px",
              padding: "6px 14px",
              borderRadius: "999px",
              marginBottom: "14px",
            }}
          >
            📢 NOW LIVE
          </div>
          <div
            style={{
              fontSize: "36px",
              fontWeight: 900,
              lineHeight: 1.1,
              textTransform: "uppercase",
            }}
          >
            {topicText}
          </div>
          <div style={{ fontSize: "15px", color: t.sub, margin: "12px 0 16px" }}>
            Daily updates • Expert tips • Free guidance for you
          </div>
          <div
            style={{
              background: t.panel,
              borderRadius: "12px",
              padding: "12px 14px",
              fontSize: "13px",
              fontWeight: 700,
              lineHeight: 1.7,
            }}
          >
            ✔ Clear and simple explanations
            <br />✔ Updates the moment they happen
            <br />✔ Join the community for free
          </div>
        </div>
        {footer}
      </div>
    );
  }

  // ---------------------- EDUCATIONAL ----------------------
  const tips = [
    `Start with the basics of ${topicText}`,
    "Study in short, focused sessions",
    "Test yourself instead of re-reading",
    "Review your mistakes every week",
  ];
  return (
    <div style={outer}>
      {brandRow}
      <div>
        <div
          style={{
            display: "inline-block",
            background: t.accent,
            color: t.accentText,
            fontWeight: 900,
            fontSize: "12px",
            padding: "6px 14px",
            borderRadius: "999px",
            marginBottom: "12px",
          }}
        >
          📚 LEARN
        </div>
        <div
          style={{
            fontSize: "28px",
            fontWeight: 900,
            lineHeight: 1.15,
            marginBottom: "14px",
          }}
        >
          Tips for {topicText}
        </div>
        {tips.map((tip, i) => (
          <div
            key={tip}
            style={{
              display: "flex",
              gap: "10px",
              alignItems: "center",
              marginBottom: "10px",
              fontSize: "14px",
              fontWeight: 700,
            }}
          >
            <span
              style={{
                minWidth: "26px",
                height: "26px",
                borderRadius: "8px",
                background: t.accent,
                color: t.accentText,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontWeight: 900,
                fontSize: "13px",
              }}
            >
              {i + 1}
            </span>
            {tip}
          </div>
        ))}
        <div style={{ fontSize: "12px", color: t.sub, marginTop: "6px" }}>
          💡 Save this post for later.
        </div>
      </div>
      {footer}
    </div>
  );
}

export default VisualCard;
