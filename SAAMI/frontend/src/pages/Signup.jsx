import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import "../App.css";

function Signup() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSignup = async (event) => {
    event.preventDefault();

    console.log("🔥 SIGNUP BUTTON CLICKED");
    console.log("Name:", name);
    console.log("Email:", email);

    setError("");
    setLoading(true);

    try {
      console.log("📡 Sending request to backend...");

      const response = await fetch(
        "http://localhost:5000/api/users",
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify({
            name: name.trim(),
            email: email.trim(),
          }),
        }
      );

      console.log("📡 Backend response status:", response.status);

      const data = await response.json();

      console.log("📦 Backend response:", data);

      if (!response.ok) {
        setError(
          data.message ||
          "Unable to create account."
        );

        setLoading(false);
        return;
      }

      console.log("✅ USER CREATED SUCCESSFULLY");

      // Save the MongoDB user locally
      localStorage.setItem(
        "saamiUser",
        JSON.stringify(data.user)
      );

      if (data.token) {
        localStorage.setItem("saamiAuthToken", data.token);
      }

      console.log(
        "💾 User saved to localStorage:",
        data.user
      );

      // Go to content or home
      //navigate("/content");
      // New account: set up the company first
      localStorage.removeItem("saamiCompany");
      localStorage.removeItem("saamiCompanyId");
      navigate("/onboarding");

    } catch (error) {
      console.error(
        "❌ SIGNUP ERROR:",
        error
      );

      setError(
        "Unable to connect to SAAMI server. Make sure the backend is running."
      );

    } finally {
      setLoading(false);
    }
  };


  return (
    <div className="auth-page">

      <div className="auth-brand">

        <Link
          to="/"
          className="auth-logo"
        >

          <div className="landing-logo-icon">
            S
          </div>

          <strong>
            SAAMI
          </strong>

        </Link>

      </div>


      <div className="auth-container">

        <div className="auth-card">

          <div className="auth-heading">

            <span className="auth-badge">
              GET STARTED
            </span>

            <h1>
              Create your account
            </h1>

            <p>
              Start building smarter social media
              content for your company.
            </p>

          </div>


          <form onSubmit={handleSignup}>

            <label>
              Full Name
            </label>

            <input
              type="text"
              placeholder="Enter your name"
              value={name}
              onChange={(event) =>
                setName(event.target.value)
              }
              required
            />


            <label>
              Work Email
            </label>

            <input
              type="email"
              placeholder="you@company.com"
              value={email}
              onChange={(event) =>
                setEmail(event.target.value)
              }
              required
            />


            <label>
              Password
            </label>

            <input
              type="password"
              placeholder="Create a password"
              value={password}
              onChange={(event) =>
                setPassword(event.target.value)
              }
              required
            />


            {error && (
              <p className="auth-error">
                {error}
              </p>
            )}


            <button
              type="submit"
              className="auth-submit"
              disabled={loading}
            >
              {loading
                ? "Creating Account..."
                : "Create Account →"}
            </button>

          </form>


          <p className="auth-switch">

            Already have an account?

            <Link to="/login">
              {" "}Log in
            </Link>

          </p>

        </div>


        <div className="auth-side">

          <div className="auth-side-content">

            <span>
              ✦ SAAMI
            </span>

            <h2>
              Your AI-powered
              social media team.
            </h2>

            <p>
              Give SAAMI your company context and let it
              help you discover trends and create content
              that fits your brand.
            </p>

          </div>

        </div>

      </div>

    </div>
  );
}

export default Signup;