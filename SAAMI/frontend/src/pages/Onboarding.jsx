import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../App.css";

function Onboarding() {

  const navigate = useNavigate();

  const [step, setStep] = useState(1);

  const [company, setCompany] = useState({
    name: "",
    industry: "",
    description: "",
    audience: "",
    tone: "",
    products: "",
    platforms: []
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");


  // =====================================================
  // HANDLE INPUT CHANGES
  // =====================================================

  const handleChange = (event) => {

    const { name, value } = event.target;

    setCompany({
      ...company,
      [name]: value
    });

  };


  // =====================================================
  // TOGGLE PLATFORM
  // =====================================================

  const togglePlatform = (platform) => {

    if (company.platforms.includes(platform)) {

      setCompany({
        ...company,

        platforms: company.platforms.filter(
          item => item !== platform
        )
      });

    } else {

      setCompany({
        ...company,

        platforms: [
          ...company.platforms,
          platform
        ]
      });

    }

  };


  // =====================================================
  // NEXT / SUBMIT
  // =====================================================

  const nextStep = async (event) => {

    event.preventDefault();

    setError("");


    // -----------------------------------------------
    // STEP 1 → STEP 2
    // -----------------------------------------------

    if (step === 1) {

      setStep(2);

      return;

    }


    // -----------------------------------------------
    // STEP 2 → STEP 3
    // -----------------------------------------------

    if (step === 2) {

      setStep(3);

      return;

    }


    // -----------------------------------------------
    // STEP 3 → SAVE COMPANY
    // -----------------------------------------------

    if (step === 3) {

      if (company.platforms.length === 0) {

        setError(
          "Please select at least one platform."
        );

        return;

      }


      // ---------------------------------------------
      // GET CURRENT USER
      // ---------------------------------------------

      const savedUser =
        localStorage.getItem("saamiUser");


      if (!savedUser) {

        setError(
          "User information not found. Please sign up again."
        );

        return;

      }


      let user;

      try {

        user = JSON.parse(savedUser);

      } catch (error) {

        console.error(
          "Error reading user:",
          error
        );

        setError(
          "Unable to read your user information."
        );

        return;

      }


      // ---------------------------------------------
      // GET USER ID
      // ---------------------------------------------

      const userId = user?._id;


      if (!userId) {

        setError(
          "User ID not found. Please sign up again."
        );

        return;

      }


      // ---------------------------------------------
      // START LOADING
      // ---------------------------------------------

      setLoading(true);


      try {

        console.log(
          "📡 Saving company to MongoDB..."
        );

        console.log(
          "👤 User ID:",
          userId
        );

        console.log(
          "🏢 Company:",
          company
        );


        // -------------------------------------------
        // SEND COMPANY TO BACKEND
        // -------------------------------------------

        const response =
          await fetch(
            "http://localhost:5000/api/companies",
            {
              method: "POST",

              headers: {
                "Content-Type":
                  "application/json",
              },

              body: JSON.stringify({

                userId,

                name:
                  company.name.trim(),

                industry:
                  company.industry.trim(),

                description:
                  company.description.trim(),

                audience:
                  company.audience.trim(),

                tone:
                  company.tone.trim(),

                products:
                  company.products.trim(),

                platforms:
                  company.platforms,

              }),
            }
          );


        console.log(
          "📡 Company response status:",
          response.status
        );


        const data =
          await response.json();


        console.log(
          "📦 Company response:",
          data
        );


        // -------------------------------------------
        // HANDLE ERROR
        // -------------------------------------------

        if (!response.ok) {

          setError(
            data.message ||
            "Unable to save company."
          );

          setLoading(false);

          return;

        }


        // -------------------------------------------
        // SAVE COMPANY LOCALLY
        // -------------------------------------------

        localStorage.setItem(
          "saamiCompany",
          JSON.stringify(
            data.company
          )
        );


        // -------------------------------------------
        // SAVE COMPANY ID
        // -------------------------------------------

        localStorage.setItem(
          "saamiCompanyId",
          data.company._id
        );


        console.log(
          "✅ Company created successfully!"
        );


        // -------------------------------------------
        // GO TO DASHBOARD
        // -------------------------------------------

        navigate("/dashboard");

      } catch (error) {

        console.error(
          "❌ Company creation error:",
          error
        );

        setError(
          "Unable to connect to SAAMI server. Make sure the backend is running."
        );

      } finally {

        setLoading(false);

      }

    }

  };


  return (
    <div className="onboarding-page">

      <div className="onboarding-top">

        <div className="auth-logo">

          <div className="landing-logo-icon">
            S
          </div>

          <strong>
            SAAMI
          </strong>

        </div>

        <span>
          Company Setup
        </span>

      </div>


      <div className="onboarding-container">

        <div className="onboarding-progress">

          <div
            className={
              step >= 1
                ? "progress-step active"
                : "progress-step"
            }
          >
            <span>1</span>
            Company
          </div>


          <div className="progress-line"></div>


          <div
            className={
              step >= 2
                ? "progress-step active"
                : "progress-step"
            }
          >
            <span>2</span>
            Brand & Audience
          </div>


          <div className="progress-line"></div>


          <div
            className={
              step >= 3
                ? "progress-step active"
                : "progress-step"
            }
          >
            <span>3</span>
            Platforms
          </div>

        </div>


        <div className="onboarding-card">


          {/* =================================================
              STEP 1
          ================================================= */}

          {step === 1 && (

            <form onSubmit={nextStep}>

              <div className="onboarding-heading">

                <span>
                  STEP 1 OF 3
                </span>

                <h1>
                  Tell us about your company
                </h1>

                <p>
                  This information helps SAAMI understand
                  your business and generate relevant content.
                </p>

              </div>


              <label>
                Company Name
              </label>

              <input
                name="name"
                value={company.name}
                onChange={handleChange}
                placeholder="e.g. GreenLeaf Technologies"
                required
              />


              <label>
                Industry
              </label>

              <select
                name="industry"
                value={company.industry}
                onChange={handleChange}
                required
              >

                <option value="">
                  Select your industry
                </option>

                <option>
                  Technology
                </option>

                <option>
                  Education
                </option>

                <option>
                  Healthcare
                </option>

                <option>
                  E-commerce
                </option>

                <option>
                  Finance
                </option>

                <option>
                  Marketing
                </option>

                <option>
                  Fashion
                </option>

                <option>
                  Food & Beverage
                </option>

                <option>
                  Other
                </option>

              </select>


              <label>
                What does your company do?
              </label>

              <textarea
                name="description"
                value={company.description}
                onChange={handleChange}
                placeholder="Briefly describe your company, products or services..."
                rows="4"
                required
              ></textarea>


              <button
                type="submit"
                className="onboarding-button"
              >
                Continue →
              </button>

            </form>

          )}


          {/* =================================================
              STEP 2
          ================================================= */}

          {step === 2 && (

            <form onSubmit={nextStep}>

              <div className="onboarding-heading">

                <span>
                  STEP 2 OF 3
                </span>

                <h1>
                  Understand your audience
                </h1>

                <p>
                  Help SAAMI create content that speaks to
                  the right people.
                </p>

              </div>


              <label>
                Target Audience
              </label>

              <textarea
                name="audience"
                value={company.audience}
                onChange={handleChange}
                placeholder="e.g. Students, young professionals, small businesses..."
                rows="3"
                required
              ></textarea>


              <label>
                Preferred Brand Tone
              </label>

              <select
                name="tone"
                value={company.tone}
                onChange={handleChange}
                required
              >

                <option value="">
                  Select a tone
                </option>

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
                  Casual
                </option>

                <option>
                  Inspirational
                </option>

                <option>
                  Bold & Creative
                </option>

              </select>


              <label>
                Products / Services
              </label>

              <textarea
                name="products"
                value={company.products}
                onChange={handleChange}
                placeholder="What products or services would you like to promote?"
                rows="3"
                required
              ></textarea>


              <div className="onboarding-actions">

                <button
                  type="button"
                  className="back-button"
                  onClick={() =>
                    setStep(step - 1)
                  }
                >
                  ← Back
                </button>


                <button
                  type="submit"
                  className="onboarding-button"
                >
                  Continue →
                </button>

              </div>

            </form>

          )}


          {/* =================================================
              STEP 3
          ================================================= */}

          {step === 3 && (

            <form onSubmit={nextStep}>

              <div className="onboarding-heading">

                <span>
                  STEP 3 OF 3
                </span>

                <h1>
                  Where do you post?
                </h1>

                <p>
                  Select the platforms where your company
                  wants to create content.
                </p>

              </div>


              <label>
                Social Media Platforms
              </label>


              <div className="platform-grid">

                {[
                  "Telegram",
                  "Discord",
                  "Mastodon"
                ].map(platform => (

                  <button
                    type="button"
                    key={platform}
                    className={
                      company.platforms.includes(platform)
                        ? "platform-option selected"
                        : "platform-option"
                    }
                    onClick={() =>
                      togglePlatform(platform)
                    }
                  >

                    <span className="platform-icon">
                      {platform === "Telegram" && "✈"}
                      {platform === "Discord" && "💬"}
                      {platform === "Mastodon" && "🐘"}
                    </span>

                    {platform}

                  </button>

                ))}

              </div>

              <div className="onboarding-note">

                ✦ You can change these preferences later
                from your company settings.

              </div>


              {error && (

                <p className="auth-error">
                  {error}
                </p>

              )}


              <div className="onboarding-actions">

                <button
                  type="button"
                  className="back-button"
                  onClick={() =>
                    setStep(step - 1)
                  }
                  disabled={loading}
                >
                  ← Back
                </button>


                <button
                  type="submit"
                  className="onboarding-button"
                  disabled={loading}
                >

                  {loading
                    ? "Saving Company..."
                    : "Complete Setup ✓"}

                </button>

              </div>

            </form>

          )}

        </div>

      </div>

    </div>
  );
}

export default Onboarding;