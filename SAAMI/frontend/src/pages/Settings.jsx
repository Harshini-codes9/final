import { useState } from "react";
import "../App.css";

function Settings() {
  /* =====================================================
     GET SAVED USER
  ===================================================== */

  const savedUser =
    localStorage.getItem("saamiUser");

  const savedCompany =
    localStorage.getItem("saamiCompany");


  let user = {
    name: "User",
    email: "",
  };

  let company = {
    name: "Your Company",
    industry: "",
    audience: "",
    tone: "",
    products: "",
    platforms: [],
  };


  try {
    if (savedUser) {
      user = JSON.parse(savedUser);
    }
  } catch (error) {
    console.error(
      "Error reading user profile:",
      error
    );
  }


  try {
    if (savedCompany) {
      company = JSON.parse(savedCompany);
    }
  } catch (error) {
    console.error(
      "Error reading company profile:",
      error
    );
  }


  /* =====================================================
     USER STATE
  ===================================================== */

  const [name, setName] = useState(
    user.name || ""
  );

  const [email, setEmail] = useState(
    user.email || ""
  );

  const [saved, setSaved] = useState(false);


  /* =====================================================
     SAVE PROFILE
  ===================================================== */

  const saveProfile = () => {
    const updatedUser = {
      ...user,

      name:
        name.trim() || "User",

      email:
        email.trim() || "SAAMI User",
    };


    // Save user information
    localStorage.setItem(
      "saamiUser",
      JSON.stringify(updatedUser)
    );


    // Tell Sidebar that profile changed
    window.dispatchEvent(
      new Event("saamiProfileUpdated")
    );


    setSaved(true);


    setTimeout(() => {
      setSaved(false);
    }, 2500);
  };


  return (
    <main className="main-content">

      {/* =================================================
          HEADER
      ================================================= */}

      <header className="topbar">

        <div>

          <h1>
            Settings
          </h1>

          <p>
            Manage your SAAMI profile and
            company preferences.
          </p>

        </div>

      </header>


      {/* =================================================
          PERSONAL PROFILE
      ================================================= */}

      <section className="dashboard-card settings-profile-card">

        <div className="settings-section-heading">

          <div>

            <h2>
              Personal Profile
            </h2>

            <p>
              Your account information used by
              SAAMI.
            </p>

          </div>

        </div>


        {/* PROFILE PREVIEW */}

        <div className="settings-profile-header">

          <div className="settings-avatar">

            {name
              ? name
                  .trim()
                  .charAt(0)
                  .toUpperCase()
              : "U"}

          </div>


          <div>

            <h3>
              {name || "Your Name"}
            </h3>

            <p>
              {email || "No email added"}
            </p>

          </div>

        </div>


        {/* FORM */}

        <div className="settings-form-grid">

          <div className="settings-field">

            <label>
              FULL NAME
            </label>

            <input
              type="text"
              value={name}
              onChange={(e) =>
                setName(e.target.value)
              }
              placeholder="Enter your name"
            />

          </div>


          <div className="settings-field">

            <label>
              EMAIL ADDRESS
            </label>

            <input
              type="email"
              value={email}
              onChange={(e) =>
                setEmail(e.target.value)
              }
              placeholder="Enter your email"
            />

          </div>

        </div>


        {/* SAVE */}

        <div className="settings-save-row">

          {saved && (
            <span className="settings-saved">
              ✓ Profile updated
            </span>
          )}


          <button
            className="settings-save-button"
            onClick={saveProfile}
          >
            Save Changes
          </button>

        </div>

      </section>


      {/* =================================================
          COMPANY PROFILE
      ================================================= */}

      <section className="dashboard-card">

        <div className="settings-section-heading">

          <div>

            <h2>
              Company Profile
            </h2>

            <p>
              Information SAAMI currently uses
              to personalize your content strategy.
            </p>

          </div>

        </div>


        <div className="settings-company-grid">

          {/* COMPANY */}

          <div className="settings-info-box">

            <span>
              COMPANY
            </span>

            <strong>
              {company.name ||
                "Not provided"}
            </strong>

          </div>


          {/* INDUSTRY */}

          <div className="settings-info-box">

            <span>
              INDUSTRY
            </span>

            <strong>
              {company.industry ||
                "Not provided"}
            </strong>

          </div>


          {/* AUDIENCE */}

          <div className="settings-info-box">

            <span>
              TARGET AUDIENCE
            </span>

            <strong>
              {company.audience ||
                "Not provided"}
            </strong>

          </div>


          {/* TONE */}

          <div className="settings-info-box">

            <span>
              BRAND TONE
            </span>

            <strong>
              {company.tone ||
                "Not provided"}
            </strong>

          </div>

        </div>


        {/* PLATFORMS */}

        <div className="settings-platforms">

          <span>
            PLATFORMS
          </span>


          <div>

            {company.platforms &&
            company.platforms.length > 0 ? (

              company.platforms.map(
                (platform) => (

                  <span
                    className="settings-platform-tag"
                    key={platform}
                  >
                    {platform}
                  </span>

                )
              )

            ) : (

              <small>
                No platforms selected
              </small>

            )}

          </div>

        </div>

      </section>


      {/* =================================================
          SAAMI INFORMATION
      ================================================= */}

      <section className="dashboard-card settings-saami-card">

        <div className="settings-saami-icon">
          S
        </div>


        <div>

          <span className="ai-badge">
            SAAMI
          </span>


          <h2>
            Your AI Media Intern
          </h2>


          <p>
            SAAMI uses your profile, company
            information, audience and brand
            preferences to create more relevant
            content opportunities.
          </p>

        </div>

      </section>

    </main>
  );
}

export default Settings;