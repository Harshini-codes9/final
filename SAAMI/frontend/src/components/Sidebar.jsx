import { useEffect, useState } from "react";
import { NavLink, Link } from "react-router-dom";

function Sidebar() {
  const getUser = () => {
    const savedUser = localStorage.getItem("saamiUser");

    if (savedUser) {
      try {
        return JSON.parse(savedUser);
      } catch (error) {
        console.error("Error reading user details:", error);
      }
    }

    return {
      name: "User",
      email: "SAAMI User",
    };
  };

  const [user, setUser] = useState(getUser);

  // Update sidebar immediately when profile changes
  useEffect(() => {
    const updateUser = () => {
      setUser(getUser());
    };

    window.addEventListener(
      "saamiProfileUpdated",
      updateUser
    );

    return () => {
      window.removeEventListener(
        "saamiProfileUpdated",
        updateUser
      );
    };
  }, []);

  const userName = user.name || "User";
  const userEmail = user.email || "SAAMI User";

  const userInitial =
    userName.trim().charAt(0).toUpperCase() || "U";

  return (
    <aside className="sidebar">

      {/* LOGO */}

      <Link to="/" className="logo-section">
        <div className="logo-icon">
          S
        </div>

        <div>
          <h2>SAAMI</h2>
          <span>AI Media Intern</span>
        </div>
      </Link>


      {/* NAVIGATION */}

      <nav className="navigation">

        <NavLink
          to="/dashboard"
          className="nav-item"
        >
          <span>⌂</span>
          Dashboard
        </NavLink>


        <NavLink
          to="/trends"
          className="nav-item"
        >
          <span>◈</span>
          Trend Analysis
        </NavLink>


        <NavLink
          to="/content"
          className="nav-item"
        >
          <span>✦</span>
          Content Generator
        </NavLink>


        <NavLink
          to="/visuals"
          className="nav-item"
        >
          <span>▣</span>
          Visual Content
        </NavLink>


        <NavLink
          to="/engagement"
          className="nav-item"
        >
          <span>◉</span>
          Engagement
        </NavLink>


        <NavLink
          to="/scheduler"
          className="nav-item"
        >
          <span>◷</span>
          Scheduler
        </NavLink>

      </nav>


      {/* BOTTOM */}

      <div className="sidebar-bottom">

        {/* SETTINGS */}

        <NavLink
          to="/settings"
          className="nav-item"
        >
          <span>⚙</span>
          Settings
        </NavLink>


        {/* USER PROFILE */}

        <div className="profile">

          <div className="profile-avatar">
            {userInitial}
          </div>

          <div>
            <strong>
              {userName}
            </strong>

            <small>
              {userEmail}
            </small>
          </div>

        </div>

      </div>

    </aside>
  );
}

export default Sidebar;