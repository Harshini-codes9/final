import { Link } from "react-router-dom";
import "../App.css";

function Landing() {
  return (
    <div className="landing-page">

      <nav className="landing-nav">

        <div className="landing-logo">
          <div className="landing-logo-icon">S</div>

          <div>
            <h2>SAAMI</h2>
            <span>Social Agentic AI Media Intern</span>
          </div>
        </div>

        <div className="landing-nav-links">
          <a href="#features">Features</a>
          <a href="#how-it-works">How it works</a>
          <Link to="/login" className="login-link">
            Log in
          </Link>

          <Link to="/signup" className="landing-button">
            Get Started
          </Link>
        </div>

      </nav>


      <section className="hero-section">

        <div className="hero-content">

          <div className="hero-badge">
            ✦ AI-powered social media assistant
          </div>

          <h1>
            Turn trends into
            <span> content that matters.</span>
          </h1>

          <p>
            SAAMI helps companies understand what's trending,
            discover what their audience cares about, and create
            engaging social media content with the power of AI.
          </p>

          <div className="hero-buttons">

            <Link to="/signup" className="hero-primary">
              Start Creating →
            </Link>

            <a href="#how-it-works" className="hero-secondary">
              See How It Works
            </a>

          </div>

          <div className="hero-note">
            Built for modern businesses • AI-powered • Data-driven
          </div>

        </div>


        <div className="hero-dashboard">

          <div className="mini-window">

            <div className="mini-header">
              <div className="mini-dots">
                <span></span>
                <span></span>
                <span></span>
              </div>

              <small>SAAMI Dashboard</small>
            </div>

            <div className="mini-content">

              <p className="mini-welcome">
                Good morning 👋
              </p>

              <h3>
                Here's what's trending
              </h3>

              <div className="mini-stats">

                <div>
                  <strong>12</strong>
                  <small>Active Trends</small>
                </div>

                <div>
                  <strong>78%</strong>
                  <small>Engagement</small>
                </div>

                <div>
                  <strong>24</strong>
                  <small>Generated Posts</small>
                </div>

              </div>


              <div className="mini-trend">

                <div className="mini-trend-title">
                  <span>#ArtificialIntelligence</span>
                  <strong>92%</strong>
                </div>

                <div className="mini-progress">
                  <div></div>
                </div>

              </div>


              <div className="mini-trend">

                <div className="mini-trend-title">
                  <span>#GenerativeAI</span>
                  <strong>87%</strong>
                </div>

                <div className="mini-progress">
                  <div style={{ width: "87%" }}></div>
                </div>

              </div>


              <div className="mini-post">

                <small>AI GENERATED CONTENT</small>

                <p>
                  The future of AI is changing how
                  businesses connect with their audience...
                </p>

                <button>
                  View Post →
                </button>

              </div>

            </div>

          </div>

        </div>

      </section>


      <section className="features-section" id="features">

        <div className="section-heading">

          <span>WHAT SAAMI DOES</span>

          <h2>
            Your AI-powered social media team.
          </h2>

          <p>
            From understanding trends to creating content,
            SAAMI brings the entire process into one platform.
          </p>

        </div>


        <div className="feature-grid">

          <div className="feature-card">
            <div className="feature-icon">📊</div>
            <h3>Trend Intelligence</h3>
            <p>
              Discover trending topics, hashtags and audience
              interests relevant to your business.
            </p>
          </div>


          <div className="feature-card">
            <div className="feature-icon">✦</div>
            <h3>AI Content Creation</h3>
            <p>
              Generate platform-specific posts based on your
              brand, audience and current trends.
            </p>
          </div>


          <div className="feature-card">
            <div className="feature-icon">🎨</div>
            <h3>Visual Content</h3>
            <p>
              Create engaging visual content that matches your
              brand identity and communication style.
            </p>
          </div>


          <div className="feature-card">
            <div className="feature-icon">📈</div>
            <h3>Engagement Insights</h3>
            <p>
              Understand how your content performs and discover
              opportunities to improve engagement.
            </p>
          </div>

        </div>

      </section>


      <section className="how-section" id="how-it-works">

        <div className="section-heading">

          <span>HOW IT WORKS</span>

          <h2>
            From company profile to content.
          </h2>

        </div>


        <div className="steps-grid">

          <div className="step">
            <div className="step-number">01</div>
            <h3>Tell us about your company</h3>
            <p>
              Add your industry, products, audience and brand
              communication preferences.
            </p>
          </div>


          <div className="step">
            <div className="step-number">02</div>
            <h3>SAAMI studies the trends</h3>
            <p>
              The system analyzes social media data and identifies
              topics that matter to your audience.
            </p>
          </div>


          <div className="step">
            <div className="step-number">03</div>
            <h3>Create and publish</h3>
            <p>
              Generate posts, visuals and other content based on
              the insights and review them before publishing.
            </p>
          </div>

        </div>

      </section>


      <section className="landing-cta">

        <h2>
          Ready to let AI handle your social media?
        </h2>

        <p>
          Set up your company profile and start discovering
          smarter content opportunities.
        </p>

        <Link to="/signup" className="hero-primary">
          Get Started with SAAMI →
        </Link>

      </section>


      <footer className="landing-footer">
        <strong>SAAMI</strong>
        <span>Social Agentic AI Media Intern</span>
        <span>© 2026 SAAMI</span>
      </footer>

    </div>
  );
}

export default Landing;