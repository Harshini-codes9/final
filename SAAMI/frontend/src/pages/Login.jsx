import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import "../App.css";

function Login() {

  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");


  const handleLogin = async (event) => {

    event.preventDefault();

    setError("");
    setLoading(true);

    try {

      console.log("🔐 LOGIN BUTTON CLICKED");
      console.log("📧 Email:", email);


      // -----------------------------------------------
      // SEND LOGIN REQUEST
      // -----------------------------------------------

      const response = await fetch(
        "http://localhost:5000/api/login",
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify({
            email: email.trim(),
          }),
        }
      );


      const data = await response.json();

      console.log("📦 Login response:", data);


      // -----------------------------------------------
      // LOGIN FAILED
      // -----------------------------------------------

      if (!response.ok) {

        setError(
          data.message || "Login failed"
        );

        return;
      }


      // -----------------------------------------------
      // SAVE LOGGED-IN USER
      // -----------------------------------------------

      const user = data.user;

      console.log("✅ USER LOGGED IN:", user);


      localStorage.setItem(
        "saamiUser",
        JSON.stringify(user)
      );

      if (data.token) {
        localStorage.setItem("saamiAuthToken", data.token);
      }


      console.log(
        "💾 saamiUser updated:",
        JSON.parse(
          localStorage.getItem("saamiUser")
        )
      );


      // -----------------------------------------------
      // GO TO DASHBOARD
      // -----------------------------------------------

      navigate("/dashboard");

    } catch (error) {

      console.error(
        "❌ Login error:",
        error
      );

      setError(
        "Cannot connect to the backend. Make sure your server is running."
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
              WELCOME BACK
            </span>

            <h1>
              Log in to SAAMI
            </h1>

            <p>
              Continue managing your company's
              social media with AI.
            </p>

          </div>


          <form onSubmit={handleLogin}>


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
              placeholder="Enter your password"
              value={password}
              onChange={(event) =>
                setPassword(event.target.value)
              }
              required
            />


            <div className="forgot-password">
              Forgot password?
            </div>


            {error && (

              <p
                style={{
                  color: "#dc2626",
                  fontSize: "13px",
                  marginBottom: "15px",
                }}
              >
                {error}
              </p>

            )}


            <button
              type="submit"
              className="auth-submit"
              disabled={loading}
            >

              {loading
                ? "Logging in..."
                : "Log In →"}

            </button>


          </form>


          <p className="auth-switch">

            Don't have an account?

            <Link to="/signup">
              {" "}Create one
            </Link>

          </p>


        </div>


        <div className="auth-side">

          <div className="auth-side-content">

            <span>
              ✦ SAAMI
            </span>

            <h2>
              Know the trend.
              Create the content.
            </h2>

            <p>
              SAAMI brings trend intelligence
              and AI-powered content creation
              together for your business.
            </p>

          </div>

        </div>


      </div>

    </div>

  );

}

export default Login;