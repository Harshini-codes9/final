import { useEffect, useState } from "react";
import "../App.css";


function Trends() {

  // ============================================================
  // COMPANY
  // ============================================================

  const getCompany = () => {

    const savedCompany =
      localStorage.getItem(
        "saamiCompany"
      );

    if (savedCompany) {

      try {

        return JSON.parse(
          savedCompany
        );

      } catch (error) {

        console.error(
          "❌ Could not read company:",
          error
        );
      }
    }

    return {
      _id: "default_company_id",
      id: "default_company_id",
      name: "Your Company",
      industry: "",
      description: "",
      audience: "",
      tone: "Professional",
      products: "",
      platforms: [],
    };
  };


  // ============================================================
  // STATE
  // ============================================================

  const [company, setCompany] =
    useState(getCompany);

  const [trends, setTrends] =
    useState([]);

  const [analysis, setAnalysis] =
    useState(null);

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState("");

  const [lastUpdated, setLastUpdated] =
    useState("Not analysed yet");

  const [selectedTrend, setSelectedTrend] =
    useState(null);


  // ============================================================
  // LOAD REAL TREND ANALYSIS
  // ============================================================

  const loadAnalysis = async () => {

    setLoading(true);

    setError("");

    try {

      const currentCompany =
        getCompany();

      setCompany(
        currentCompany
      );


      // --------------------------------------------------------
      // CLIENT ID
      // --------------------------------------------------------

      const clientId =
        currentCompany._id ||
        currentCompany.id ||
        localStorage.getItem(
          "saamiCompanyId"
        ) ||
        "default_company_id";


      console.log(
        "📊 Starting real trend analysis..."
      );

      console.log(
        "🏢 Company:",
        currentCompany.name
      );

      console.log(
        "🆔 Client ID:",
        clientId
      );


      // --------------------------------------------------------
      // CALL FASTAPI
      // --------------------------------------------------------

      const response =
        await fetch(
          `http://localhost:8000/analyze?client_id=${encodeURIComponent(
            clientId
          )}`,
          {
            method: "POST",

            headers: {
              Accept:
                "application/json",
            },
          }
        );


      const data =
        await response.json();


      console.log(
        "🤖 Trend Analysis response:",
        data
      );


      if (!response.ok) {

        throw new Error(
          data.detail ||
            "Trend analysis failed."
        );
      }


      if (!data.success) {

        throw new Error(
          data.message ||
            "Trend analysis failed."
        );
      }


      // --------------------------------------------------------
      // SAVE RESULTS
      // --------------------------------------------------------

      setAnalysis(
        data.analysis
      );

      setTrends(
        data.trends || []
      );

      setCompany(
        data.client ||
          currentCompany
      );

      setLastUpdated(
        "Just now"
      );


      // Select first trend automatically

      if (
        data.trends &&
        data.trends.length > 0
      ) {

        setSelectedTrend(
          data.trends[0]
        );

      } else {

        setSelectedTrend(
          null
        );
      }


      // --------------------------------------------------------
      // SAVE FOR OTHER PAGES
      // --------------------------------------------------------

      localStorage.setItem(
        "saamiLatestTrendAnalysis",
        JSON.stringify({
          client:
            data.client,

          analysis:
            data.analysis,

          trends:
            data.trends,

          generatedAt:
            new Date().toISOString(),
        })
      );


      console.log(
        "✅ REAL TREND ANALYSIS LOADED"
      );

    } catch (error) {

      console.error(
        "❌ Trend analysis error:",
        error
      );

      setError(
        error.message ||
          "Unable to connect to SAAMI backend."
      );

      setTrends([]);

    } finally {

      setLoading(false);
    }
  };


  // ============================================================
  // INITIAL LOAD
  // ============================================================

  useEffect(() => {

    loadAnalysis();

  }, []);


  // ============================================================
  // TREND SCORE
  //
  // Analyst gives total_score rather than percentage.
  // We normalize the current results relative to the
  // strongest detected trend.
  // ============================================================

  const getTrendScore = (
    trend
  ) => {

    if (
      !trend ||
      trends.length === 0
    ) {

      return 0;
    }


    const maxScore =
      Math.max(
        ...trends.map(
          (item) =>
            Number(
              item.total_score
            ) || 0
        )
      );


    if (!maxScore) {

      return 0;
    }


    return Math.round(
      (
        Number(
          trend.total_score
        ) /
        maxScore
      ) * 100
    );
  };


  // ============================================================
  // SUMMARY VALUES
  // ============================================================

  const averageEngagement =
    trends.length > 0
      ? Math.round(
          trends.reduce(
            (
              total,
              trend
            ) =>
              total +
              (
                Number(
                  trend.avg_score
                ) || 0
              ),
            0
          ) /
            trends.length
        )
      : 0;


  const totalPosts =
    trends.reduce(
      (
        total,
        trend
      ) =>
        total +
        (
          Number(
            trend.post_count
          ) || 0
        ),
      0
    );


  const topTrend =
    trends.length > 0
      ? trends[0]
      : null;


  // ============================================================
  // CREATE CONTENT FROM TREND
  // ============================================================

  const createContentFromTrend =
    (trend) => {

      if (!trend) {
        return;
      }


      const topic =
        trend.label ||
        "Industry Insight";


      localStorage.setItem(
        "saamiSelectedTopic",
        JSON.stringify({

          title: topic,

          description:
            `Create content about ${topic}.`,

          category:
            "Trending Topic",

          trend:
            trend,

        })
      );


      localStorage.setItem(
        "saamiSelectedTrend",
        JSON.stringify(
          trend
        )
      );


      window.location.href =
        "/content";
    };


  // ============================================================
  // COMPANY PLATFORMS
  // ============================================================

  const hasPlatforms =
    company.platforms &&
    company.platforms.length > 0;


  // ============================================================
  // UI
  // ============================================================

  return (

    <main className="main-content">

      {/* =====================================================
          HEADER
      ===================================================== */}

      <header className="topbar">

        <div>

          <h1>
            Trend Analysis 🔥
          </h1>

          <p>
            Discover real trends identified
            from social media data for{" "}
            <strong>
              {company.name ||
                "your company"}
            </strong>.
          </p>

        </div>


        <button
          className="refresh-button"
          onClick={loadAnalysis}
          disabled={loading}
        >

          {loading
            ? "⏳ Analysing..."
            : "↻ Refresh Analysis"}

        </button>

      </header>


      {/* =====================================================
          COMPANY CONTEXT
      ===================================================== */}

      <section className="company-context">

        <div className="context-left">

          <div className="company-icon">

            {company.name
              ?.charAt(0)
              .toUpperCase() ||
              "C"}

          </div>


          <div>

            <span>
              ANALYSIS CONTEXT
            </span>

            <h3>
              {company.name ||
                "Your Company"}
            </h3>

            <p>

              {company.industry ||
                "Industry not provided"}

              {" · "}

              Targeting{" "}

              {company.audience ||
                "your audience"}

            </p>

          </div>

        </div>


        <div className="context-tags">

          {company.industry && (

            <span>
              {company.industry}
            </span>

          )}


          {company.tone && (

            <span>
              {company.tone} tone
            </span>

          )}

        </div>

      </section>


      {/* =====================================================
          ERROR
      ===================================================== */}

      {error && (

        <section className="dashboard-card">

          <div className="insight-box">

            <div className="insight-icon">
              ⚠️
            </div>

            <p>

              <strong>
                Trend analysis failed
              </strong>

              <br />

              {error}

            </p>

          </div>

        </section>

      )}


      {/* =====================================================
          LOADING
      ===================================================== */}

      {loading && (

        <section className="dashboard-card">

          <div
            style={{
              padding: "40px",
              textAlign: "center",
            }}
          >

            <div
              style={{
                fontSize: "36px",
                marginBottom: "12px",
              }}
            >
              🧠
            </div>

            <h3>
              SAAMI is analysing trends...
            </h3>

            <p>
              Scraping posts and clustering
              them using NLP + ML.
            </p>

          </div>

        </section>

      )}


      {/* =====================================================
          SUMMARY CARDS
      ===================================================== */}

      {!loading &&
        trends.length > 0 && (

        <section className="stats-grid">

          {/* ACTIVE TRENDS */}

          <div className="stat-card">

            <div className="stat-icon">
              🔥
            </div>

            <div>

              <p>
                Active Trends
              </p>

              <h2>
                {trends.length}
              </h2>

              <span className="positive">
                ↑ AI detected
              </span>

            </div>

          </div>


          {/* AVERAGE SCORE */}

          <div className="stat-card">

            <div className="stat-icon">
              📈
            </div>

            <div>

              <p>
                Avg Engagement Score
              </p>

              <h2>
                {averageEngagement}
              </h2>

              <span className="positive">
                Based on analysed posts
              </span>

            </div>

          </div>


          {/* POSTS */}

          <div className="stat-card">

            <div className="stat-icon">
              💬
            </div>

            <div>

              <p>
                Analysed Posts
              </p>

              <h2>
                {totalPosts}
              </h2>

              <span className="positive">
                Used for trend detection
              </span>

            </div>

          </div>

        </section>

      )}


      {/* =====================================================
          TREND RESULTS
      ===================================================== */}

      {!loading &&
        trends.length > 0 && (

        <section className="dashboard-card trend-analysis-card">

          <div className="card-header">

            <div>

              <h2>
                Trending Topics
              </h2>

              <p>
                Real topics identified by
                SAAMI's Analyst Agent.
              </p>

            </div>


            <span className="ai-badge">
              SAAMI AI
            </span>

          </div>


          {/* TREND TABLE */}

          <div className="trend-table">

            <div className="table-header">

              <span>
                Topic
              </span>

              <span>
                Trend Score
              </span>

              <span>
                Avg Engagement
              </span>

              <span>
                Posts
              </span>

              <span>
                Action
              </span>

            </div>


            {trends.map(
              (
                trend,
                index
              ) => {

                const score =
                  getTrendScore(
                    trend
                  );

                const isSelected =
                  selectedTrend?.cluster_id ===
                  trend.cluster_id;


                return (

                  <div
                    className="table-row"
                    key={
                      trend.cluster_id ??
                      index
                    }
                    onClick={() =>
                      setSelectedTrend(
                        trend
                      )
                    }
                    style={{
                      cursor:
                        "pointer",
                      background:
                        isSelected
                          ? "rgba(124, 58, 237, 0.06)"
                          : undefined,
                    }}
                  >

                    {/* TOPIC */}

                    <div className="topic-info">

                      <strong>

                        {trend.label ||
                          "Unknown Trend"}

                      </strong>

                      <small>

                        Rank #
                        {trend.rank}

                      </small>

                    </div>


                    {/* SCORE */}

                    <div className="score-container">

                      <span>
                        {score}%
                      </span>

                      <div className="trend-progress">

                        <div
                          style={{
                            width:
                              `${score}%`,
                          }}
                        />

                      </div>

                    </div>


                    {/* AVG SCORE */}

                    <span className="table-value">

                      {trend.avg_score ??
                        0}

                    </span>


                    {/* POST COUNT */}

                    <span className="table-value">

                      {trend.post_count ??
                        0}

                    </span>


                    {/* ACTION */}

                    <button
                      className="generate-button"
                      onClick={(event) => {

                        event.stopPropagation();

                        createContentFromTrend(
                          trend
                        );

                      }}
                    >
                      Create Content →
                    </button>

                  </div>

                );

              }
            )}

          </div>

        </section>

      )}


      {/* =====================================================
          SELECTED TREND DETAILS
      ===================================================== */}

      {!loading &&
        selectedTrend && (

        <section className="dashboard-grid">

          {/* KEYWORDS */}

          <div className="dashboard-card">

            <div className="card-header">

              <div>

                <h2>
                  🔑 Trend Keywords
                </h2>

                <p>
                  Keywords identified by
                  the Analyst Agent.
                </p>

              </div>

            </div>


            <div className="topic-chip-container">

              {(
                selectedTrend.keywords ||
                []
              ).map(
                (
                  keyword,
                  index
                ) => (

                  <span
                    className="topic-chip"
                    key={index}
                  >
                    #{keyword}
                  </span>

                )
              )}

            </div>

          </div>


          {/* TREND INFORMATION */}

          <div className="dashboard-card">

            <div className="card-header">

              <div>

                <h2>
                  📊 Trend Details
                </h2>

                <p>
                  Metrics calculated from
                  the analysed posts.
                </p>

              </div>

            </div>


            <div className="context-grid">

              <div className="context-detail">

                <span>
                  RANK
                </span>

                <strong>
                  #{selectedTrend.rank}
                </strong>

              </div>


              <div className="context-detail">

                <span>
                  TREND SCORE
                </span>

                <strong>
                  {getTrendScore(
                    selectedTrend
                  )}%
                </strong>

              </div>


              <div className="context-detail">

                <span>
                  AVG ENGAGEMENT
                </span>

                <strong>
                  {selectedTrend.avg_score}
                </strong>

              </div>


              <div className="context-detail">

                <span>
                  POSTS
                </span>

                <strong>
                  {selectedTrend.post_count}
                </strong>

              </div>

            </div>

          </div>

        </section>

      )}


      {/* =====================================================
          SAMPLE POSTS
      ===================================================== */}

      {!loading &&
        selectedTrend &&
        selectedTrend.sample_posts?.length > 0 && (

        <section className="dashboard-card">

          <div className="card-header">

            <div>

              <h2>
                💬 Sample High-Engagement Posts
              </h2>

              <p>
                Examples from the analysed
                posts in this trend cluster.
              </p>

            </div>

          </div>


          <div>

            {selectedTrend.sample_posts.map(
              (
                post,
                index
              ) => (

                <div
                  className="insight-box"
                  key={index}
                  style={{
                    marginBottom:
                      "12px",
                  }}
                >

                  <div className="insight-icon">
                    {index + 1}
                  </div>

                  <p>
                    {post}
                  </p>

                </div>

              )
            )}

          </div>


          <button
            className="studio-generate-button"
            onClick={() =>
              createContentFromTrend(
                selectedTrend
              )
            }
          >
            ✨ Create Content From This Trend
          </button>

        </section>

      )}


      {/* =====================================================
          ANALYSIS CONTEXT
      ===================================================== */}

      <section className="dashboard-card">

        <div className="card-header">

          <div>

            <h2>
              Analysis Context
            </h2>

            <p>
              Company information currently
              used by SAAMI.
            </p>

          </div>

          <span className="ai-badge">
            SAAMI AI
          </span>

        </div>


        <div className="context-grid">

          <div className="context-detail">

            <span>
              INDUSTRY
            </span>

            <strong>
              {company.industry ||
                "Not provided"}
            </strong>

          </div>


          <div className="context-detail">

            <span>
              TARGET AUDIENCE
            </span>

            <strong>
              {company.audience ||
                "Not provided"}
            </strong>

          </div>


          <div className="context-detail">

            <span>
              PRODUCTS / SERVICES
            </span>

            <strong>
              {company.products ||
                "Not provided"}
            </strong>

          </div>


          <div className="context-detail">

            <span>
              PLATFORMS
            </span>

            <strong>

              {hasPlatforms
                ? company.platforms.join(
                    ", "
                  )
                : "Not provided"}

            </strong>

          </div>

        </div>

      </section>


      {/* =====================================================
          WHAT SAAMI ANALYSED
      ===================================================== */}

      <section className="dashboard-card">

        <div className="card-header">

          <div>

            <h2>
              What SAAMI Analysed
            </h2>

            <p>
              The actual pipeline used to
              produce these trends.
            </p>

          </div>

        </div>


        <div className="dashboard-create-grid">

          <div className="create-option">

            <span>
              🕷️
            </span>

            <strong>
              Social Posts
            </strong>

            <small>
              Posts collected by the
              Scraper Agent.
            </small>

          </div>


          <div className="create-option">

            <span>
              🧹
            </span>

            <strong>
              NLP Processing
            </strong>

            <small>
              Text cleaned and processed
              before clustering.
            </small>

          </div>


          <div className="create-option">

            <span>
              🧠
            </span>

            <strong>
              Topic Clustering
            </strong>

            <small>
              Similar posts grouped into
              topic clusters.
            </small>

          </div>


          <div className="create-option">

            <span>
              📊
            </span>

            <strong>
              Engagement Ranking
            </strong>

            <small>
              Clusters ranked using
              engagement scores.
            </small>

          </div>

        </div>

      </section>


      {/* =====================================================
          CONNECTED PLATFORMS
      ===================================================== */}

      <section className="dashboard-card">

        <div className="card-header">

          <div>

            <h2>
              Connected Platforms
            </h2>

            <p>
              Platforms selected during
              company setup.
            </p>

          </div>

        </div>


        <div className="selected-platforms">

          {hasPlatforms ? (

            company.platforms.map(
              (
                platform,
                index
              ) => (

                <div
                  className="selected-platform"
                  key={index}
                >

                  <span>

                    {platform ===
                      "LinkedIn" &&
                      "in"}

                    {platform ===
                      "Instagram" &&
                      "◎"}

                    {platform ===
                      "Facebook" &&
                      "f"}

                    {platform ===
                      "X / Twitter" &&
                      "𝕏"}

                    {platform ===
                      "YouTube" &&
                      "▶"}

                  </span>

                  <strong>
                    {platform}
                  </strong>

                </div>

              )
            )

          ) : (

            <p className="empty-platforms">
              No social media platforms
              selected yet.
            </p>

          )}

        </div>

      </section>


      {/* =====================================================
          LAST UPDATED
      ===================================================== */}

      <div
        style={{
          marginTop:
            "18px",

          textAlign:
            "right",

          color:
            "#8b93a5",

          fontSize:
            "10px",
        }}
      >

        Last analysis:{" "}

        {lastUpdated}

      </div>

    </main>
  );
}


export default Trends;