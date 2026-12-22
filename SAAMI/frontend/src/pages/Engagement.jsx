import { useEffect, useState } from "react";
import "../App.css";

const API_BASE = "http://localhost:8000";

function formatNumber(value) {
  return new Intl.NumberFormat("en-IN").format(
    Number(value || 0)
  );
}

function formatCompact(value) {
  const number = Number(value || 0);

  if (number >= 1000000) {
    return `${(number / 1000000).toFixed(1)}M`;
  }

  if (number >= 1000) {
    return `${(number / 1000).toFixed(1)}K`;
  }

  return formatNumber(number);
}

function Engagement() {
  const getCompany = () => {
    const savedCompany =
      localStorage.getItem("saamiCompany");

    return savedCompany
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
  };

  const [company, setCompany] = useState(
    getCompany()
  );

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [period, setPeriod] = useState("Last 7 Days");

  const loadInsights = async () => {
    const currentCompany = getCompany();

    setCompany(currentCompany);
    setLoading(true);
    setError("");

    const clientId =
      localStorage.getItem("saamiCompanyId") ||
      currentCompany._id ||
      currentCompany.id ||
      "default_company_id";

    try {
      const response = await fetch(
        `${API_BASE}/engagement/${encodeURIComponent(
          clientId
        )}`
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.detail ||
            "Failed to load engagement insights."
        );
      }

      setData(result);
    } catch (requestError) {
      console.error(
        "❌ Engagement error:",
        requestError
      );

      setError(
        requestError.message ||
          "Cannot connect to the backend. Make sure your server is running."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInsights();
  }, []);

  const metrics = data?.metrics || {
    totalLikes: 0,
    totalComments: 0,
    totalShares: 0,
    totalInteractions: 0,
    averageEngagementScore: 0,
    growth: 0,
  };

  const engagementMix =
    data?.engagementMix || {
      likes: 0,
      comments: 0,
      shares: 0,
    };

  const daily = data?.daily || [];
  const topContent = data?.topContent || [];
  const topicPerformance =
    data?.topicPerformance || [];

  const maxDailyInteractions = Math.max(
    ...daily.map(
      (item) => Number(item.interactions || 0)
    ),
    1
  );

  const growthPositive =
    Number(metrics.growth || 0) >= 0;

  return (
    <main className="main-content">
      {/* HEADER */}
      <header className="topbar">
        <div>
          <h1>Engagement Insights</h1>

          <p>
            Understand how{" "}
            <strong>
              {company.name || "your company"}
            </strong>{" "}
            content is performing from collected
            social-media data.
          </p>
        </div>

        <button
          className="refresh-button"
          onClick={loadInsights}
          disabled={loading}
        >
          {loading
            ? "↻ Loading..."
            : "↻ Refresh Insights"}
        </button>
      </header>

      {/* ERROR */}
      {error && (
        <section
          className="dashboard-card"
          style={{
            marginBottom: "20px",
            borderColor: "#f0b4b4",
          }}
        >
          <strong>Unable to load insights</strong>

          <p style={{ marginTop: "8px" }}>
            {error}
          </p>
        </section>
      )}

      {/* COMPANY CONTEXT */}
      <section className="company-context">
        <div className="context-left">
          <div className="company-icon">
            {company.name
              ?.charAt(0)
              .toUpperCase() || "C"}
          </div>

          <div>
            <span>ANALYTICS FOR</span>

            <h3>
              {company.name || "Your Company"}
            </h3>

            <p>
              {company.industry || "Business"} ·{" "}
              {company.audience || "Your audience"}
            </p>
          </div>
        </div>

        <div className="context-tags">
          <span>
            {company.tone || "Professional"} tone
          </span>

          <span>
            {data?.postCount || 0} posts analyzed
          </span>
        </div>
      </section>

      {/* SUMMARY CARDS */}
      <section className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">💜</div>

          <div>
            <p>Total Interactions</p>

            <h2>
              {formatCompact(
                metrics.totalInteractions
              )}
            </h2>

            <span
              className={
                growthPositive
                  ? "positive"
                  : "negative"
              }
            >
              {growthPositive ? "↑" : "↓"}{" "}
              {Math.abs(
                Number(metrics.growth || 0)
              ).toFixed(1)}
              % vs previous period
            </span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">❤️</div>

          <div>
            <p>Likes</p>

            <h2>
              {formatCompact(metrics.totalLikes)}
            </h2>

            <span className="positive">
              {engagementMix.likes}% of interactions
            </span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">💬</div>

          <div>
            <p>Comments</p>

            <h2>
              {formatCompact(
                metrics.totalComments
              )}
            </h2>

            <span className="positive">
              {engagementMix.comments}% of interactions
            </span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">🔁</div>

          <div>
            <p>Shares</p>

            <h2>
              {formatCompact(metrics.totalShares)}
            </h2>

            <span className="positive">
              {engagementMix.shares}% of interactions
            </span>
          </div>
        </div>
      </section>

      {/* OVERVIEW + ENGAGEMENT MIX */}
      <section className="dashboard-grid">
        <div className="dashboard-card engagement-chart-card">
          <div className="card-header">
            <div>
              <h2>Engagement Overview</h2>

              <p>
                Total interactions across the
                collected posts.
              </p>
            </div>

            <select
              className="trend-filter"
              value={period}
              onChange={(event) =>
                setPeriod(event.target.value)
              }
            >
              <option>Last 7 Days</option>
              <option>Last 30 Days</option>
              <option>Last 3 Months</option>
            </select>
          </div>

          <div className="engagement-chart">
            <div className="chart-y-axis">
              <span>
                {formatCompact(
                  maxDailyInteractions
                )}
              </span>
              <span>
                {formatCompact(
                  maxDailyInteractions * 0.75
                )}
              </span>
              <span>
                {formatCompact(
                  maxDailyInteractions * 0.5
                )}
              </span>
              <span>
                {formatCompact(
                  maxDailyInteractions * 0.25
                )}
              </span>
              <span>0</span>
            </div>

            <div className="chart-area">
              <div className="chart-grid-lines">
                <span />
                <span />
                <span />
                <span />
              </div>

              <div className="chart-bars">
                {daily.map((item) => {
                  const height =
                    (Number(
                      item.interactions || 0
                    ) /
                      maxDailyInteractions) *
                    100;

                  return (
                    <div
                      className="chart-bar-wrapper"
                      key={item.date}
                      title={`${item.label}: ${formatNumber(
                        item.interactions
                      )} interactions`}
                    >
                      <div
                        className="chart-bar"
                        style={{
                          height: `${Math.max(
                            height,
                            item.interactions
                              ? 4
                              : 0
                          )}%`,
                        }}
                      />

                      <small>
                        {item.label}
                      </small>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* ENGAGEMENT MIX */}
        <div className="dashboard-card">
          <div className="card-header">
            <div>
              <h2>Engagement Mix</h2>

              <p>
                How the audience is interacting with
                collected content.
              </p>
            </div>
          </div>

          <div className="sentiment-overview">
            <div className="sentiment-main">
              <div className="sentiment-circle">
                💜
              </div>

              <div>
                <strong>
                  {formatCompact(
                    metrics.totalInteractions
                  )}{" "}
                  interactions
                </strong>

                <span>
                  Across {data?.postCount || 0} posts
                </span>
              </div>
            </div>

            <div className="sentiment-item">
              <div>
                <span>❤️ Likes</span>

                <strong>
                  {engagementMix.likes}%
                </strong>
              </div>

              <div className="sentiment-progress">
                <div
                  style={{
                    width: `${engagementMix.likes}%`,
                  }}
                />
              </div>
            </div>

            <div className="sentiment-item">
              <div>
                <span>💬 Comments</span>

                <strong>
                  {engagementMix.comments}%
                </strong>
              </div>

              <div className="sentiment-progress neutral">
                <div
                  style={{
                    width: `${engagementMix.comments}%`,
                  }}
                />
              </div>
            </div>

            <div className="sentiment-item">
              <div>
                <span>🔁 Shares</span>

                <strong>
                  {engagementMix.shares}%
                </strong>
              </div>

              <div className="sentiment-progress negative">
                <div
                  style={{
                    width: `${engagementMix.shares}%`,
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* TOPIC PERFORMANCE */}
      <section className="dashboard-card">
        <div className="card-header">
          <div>
            <h2>Topic Performance</h2>

            <p>
              Compare engagement across topics
              identified in the collected posts.
            </p>
          </div>
        </div>

        <div className="platform-performance">
          {topicPerformance.map((topic) => {
            const maxTopicInteractions = Math.max(
              ...topicPerformance.map(
                (item) =>
                  Number(
                    item.interactions || 0
                  )
              ),
              1
            );

            const width =
              (Number(topic.interactions || 0) /
                maxTopicInteractions) *
              100;

            return (
              <div
                className="platform-performance-item"
                key={topic.topic}
              >
                <div className="platform-performance-header">
                  <div className="platform-name">
                    <div className="platform-mini-icon">
                      #
                    </div>

                    <strong>
                      {topic.topic}
                    </strong>
                  </div>

                  <strong>
                    {formatCompact(
                      topic.interactions
                    )}
                  </strong>
                </div>

                <div className="platform-progress">
                  <div
                    style={{
                      width: `${width}%`,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* TOP CONTENT */}
      <section className="dashboard-card">
        <div className="card-header">
          <div>
            <h2>Top Performing Content</h2>

            <p>
              Posts receiving the highest
              engagement scores.
            </p>
          </div>
        </div>

        <div className="content-performance-table">
          <div className="content-performance-header">
            <span>Content</span>
            <span>Topic</span>
            <span>Score</span>
            <span>Interactions</span>
            <span>Date</span>
          </div>

          {topContent.map(
            (content, index) => (
              <div
                className="content-performance-row"
                key={`${content.date}-${index}`}
              >
                <div className="performance-title">
                  <div className="performance-number">
                    {String(index + 1).padStart(
                      2,
                      "0"
                    )}
                  </div>

                  <strong
                    title={content.title}
                  >
                    {content.title}
                  </strong>
                </div>

                <span className="performance-type">
                  {content.type}
                </span>

                <strong className="performance-rate">
                  {formatCompact(
                    content.engagementScore
                  )}
                </strong>

                <span>
                  {formatCompact(
                    content.interactions
                  )}
                </span>

                <span className="growth">
                  {content.date}
                </span>
              </div>
            )
          )}
        </div>
      </section>

      {/* AI INSIGHT */}
      <section className="dashboard-card engagement-ai-card">
        <div className="engagement-ai-icon">
          ✨
        </div>

        <div>
          <span className="ai-badge">
            SAAMI AI INSIGHT
          </span>

          <h2>
            {topContent.length > 0
              ? `Your strongest content is around ${topContent[0].type}.`
              : "Your engagement insights are ready."}
          </h2>

          <p>
            {topContent.length > 0
              ? `The highest-scoring post generated ${formatNumber(
                  topContent[0].interactions
                )} total interactions. Use the strongest-performing topics and content patterns as guidance for your next generation.`
              : "Generate or collect social posts to see performance patterns here."}
          </p>
        </div>
      </section>
    </main>
  );
}

export default Engagement;