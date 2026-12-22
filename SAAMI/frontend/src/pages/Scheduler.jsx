import { useState } from "react";
import "../App.css";

function Scheduler() {
  const savedCompany = localStorage.getItem("saamiCompany");

  const company = savedCompany
    ? JSON.parse(savedCompany)
    : {
      name: "Your Company",
      industry: "Business",
      audience: "your audience",
      tone: "Professional",
      platforms: [],
    };

  const savedPosts =
    JSON.parse(localStorage.getItem("saamiScheduledPosts")) || [];

  const [scheduledPosts, setScheduledPosts] =
    useState(savedPosts);

  const [content, setContent] = useState("");

  const [platform, setPlatform] = useState(
    company.platforms?.[0] || "LinkedIn"
  );

  const [date, setDate] = useState("");

  const [time, setTime] = useState("");

  const [status, setStatus] = useState("Scheduled");


  const savePosts = (posts) => {
    setScheduledPosts(posts);

    localStorage.setItem(
      "saamiScheduledPosts",
      JSON.stringify(posts)
    );
  };


  const schedulePost = async () => {
    if (!content.trim() || !date || !time) {
      alert(
        "Please enter content, date and time before scheduling."
      );
      return;
    }

    const newPost = {
      id: Date.now(),
      content,
      platform,
      date,
      time,
      status,
      company: company.name,
      createdAt: new Date().toISOString(),
    };

    // Send to the backend so it can post at the right time
    if (status === "Scheduled") {
      try {
        const res = await fetch("http://localhost:5000/api/schedule", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            caption: content,
            platform,
            runAt: new Date(`${date}T${time}`).toISOString(),
          }),
        });

        const data = await res.json();

        if (!res.ok || !data.ok) {
          alert("Backend error: " + (data.error || "could not schedule"));
          return;
        }
      } catch (e) {
        alert("Could not reach the backend: " + e.message);
        return;
      }
    }

    const updatedPosts = [...scheduledPosts, newPost];
    savePosts(updatedPosts);

    setContent("");
    setDate("");
    setTime("");

    alert("Post scheduled successfully! 🎉");
  };


  const deletePost = (id) => {
    const updatedPosts =
      scheduledPosts.filter(
        (post) => post.id !== id
      );

    savePosts(updatedPosts);
  };


  const editPost = (post) => {
    setContent(post.content);
    setPlatform(post.platform);
    setDate(post.date);
    setTime(post.time);

    deletePost(post.id);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };


  const formatDate = (dateString) => {
    if (!dateString) return "";

    const dateObject = new Date(
      `${dateString}T00:00:00`
    );

    return dateObject.toLocaleDateString(
      "en-US",
      {
        weekday: "short",
        month: "short",
        day: "numeric",
        year: "numeric",
      }
    );
  };


  return (
    <main className="main-content">

      {/* HEADER */}

      <header className="topbar">

        <div>

          <h1>
            Content Scheduler
          </h1>

          <p>
            Plan and organize your upcoming
            social media content.
          </p>

        </div>


        <div className="topbar-actions">

          <div className="user-circle">
            {company.name
              ?.charAt(0)
              .toUpperCase() || "A"}
          </div>

        </div>

      </header>


      {/* COMPANY CONTEXT */}

      <section className="company-context">

        <div className="context-left">

          <div className="company-icon">
            {company.name
              ?.charAt(0)
              .toUpperCase() || "C"}
          </div>


          <div>

            <span>
              SCHEDULING FOR
            </span>

            <h3>
              {company.name}
            </h3>

            <p>
              {company.industry} ·{" "}
              {company.audience ||
                "your audience"}
            </p>

          </div>

        </div>


        <div className="context-tags">

          <span>
            {company.tone || "Professional"} tone
          </span>

        </div>

      </section>


      {/* MAIN SCHEDULER */}

      <section className="scheduler-layout">


        {/* CREATE SCHEDULE */}

        <div className="dashboard-card scheduler-form-card">

          <div className="card-header">

            <div>

              <h2>
                Schedule Content
              </h2>

              <p>
                Choose when and where your
                content should be published.
              </p>

            </div>

          </div>


          {/* CONTENT */}

          <div className="studio-field">

            <label>
              CONTENT
            </label>

            <textarea
              className="scheduler-content-input"
              value={content}
              onChange={(e) =>
                setContent(e.target.value)
              }
              placeholder="Paste or write the content you want to schedule..."
            />

            <small className="field-hint">
              You can paste content generated
              by SAAMI's Content Studio.
            </small>

          </div>


          {/* PLATFORM */}

          <div className="studio-field">

            <label>
              PLATFORM
            </label>

            <div className="studio-options">

              {[
                "Telegram",
                "Discord",
                "Mastodon",
              ].map((item) => (

                <button
                  key={item}
                  className={
                    platform === item
                      ? "studio-option selected"
                      : "studio-option"
                  }
                  onClick={() =>
                    setPlatform(item)
                  }
                >

                  <span>
                    {item === "Telegram" && "✈"}
                    {item === "Discord" && "💬"}
                    {item === "Mastodon" && "🐘"}
                    {item === "X / Twitter" && "𝕏"}
                    {item === "YouTube" && "▶"}
                  </span>

                  {item}

                </button>

              ))}

            </div>

          </div>


          {/* DATE */}

          <div className="scheduler-date-time">

            <div className="studio-field">

              <label>
                DATE
              </label>

              <input
                type="date"
                value={date}
                min={
                  new Date()
                    .toISOString()
                    .split("T")[0]
                }
                onChange={(e) =>
                  setDate(e.target.value)
                }
              />

            </div>


            <div className="studio-field">

              <label>
                TIME
              </label>

              <input
                type="time"
                value={time}
                onChange={(e) =>
                  setTime(e.target.value)
                }
              />

            </div>

          </div>


          {/* STATUS */}

          <div className="studio-field">

            <label>
              STATUS
            </label>

            <select
              value={status}
              onChange={(e) =>
                setStatus(e.target.value)
              }
            >

              <option value="Scheduled">
                Scheduled
              </option>

              <option value="Draft">
                Draft
              </option>

            </select>

          </div>


          {/* BUTTON */}

          <button
            className="studio-generate-button"
            onClick={schedulePost}
          >
            📅 Schedule Post
          </button>

        </div>


        {/* PREVIEW */}

        <div className="dashboard-card scheduler-preview-card">

          <div className="card-header">

            <div>

              <h2>
                Post Preview
              </h2>

              <p>
                Preview the content before
                scheduling it.
              </p>

            </div>

            {content && (
              <span className="content-status">
                Ready
              </span>
            )}

          </div>


          {!content ? (

            <div className="content-empty-state">

              <div className="content-empty-icon">
                📅
              </div>

              <h3>
                Nothing scheduled yet
              </h3>

              <p>
                Add your content, choose a
                platform and select a date and
                time to create a scheduled post.
              </p>

            </div>

          ) : (

            <div className="scheduler-post-preview">

              <div className="scheduler-preview-header">

                <div className="social-avatar">
                  {company.name
                    ?.charAt(0)
                    .toUpperCase() || "S"}
                </div>

                <div>

                  <strong>
                    {company.name}
                  </strong>

                  <small>
                    {platform}
                  </small>

                </div>

              </div>


              <div className="scheduler-preview-content">

                {content}

              </div>


              <div className="scheduler-preview-footer">

                <span>
                  📅{" "}
                  {date
                    ? formatDate(date)
                    : "Select date"}
                </span>

                <span>
                  🕐{" "}
                  {time || "Select time"}
                </span>

              </div>

            </div>

          )}

        </div>

      </section>


      {/* UPCOMING POSTS */}

      <section className="dashboard-card upcoming-posts-card">

        <div className="card-header">

          <div>

            <h2>
              Upcoming Content
            </h2>

            <p>
              Your scheduled social media posts.
            </p>

          </div>


          <span className="ai-badge">
            {scheduledPosts.length}{" "}
            {scheduledPosts.length === 1
              ? "Post"
              : "Posts"}
          </span>

        </div>


        {scheduledPosts.length === 0 ? (

          <div className="scheduler-empty-list">

            <span>
              📭
            </span>

            <strong>
              No scheduled posts
            </strong>

            <p>
              Your upcoming content will
              appear here after you schedule it.
            </p>

          </div>

        ) : (

          <div className="scheduled-post-list">

            {scheduledPosts
              .sort(
                (a, b) =>
                  new Date(
                    `${a.date}T${a.time}`
                  ) -
                  new Date(
                    `${b.date}T${b.time}`
                  )
              )
              .map((post) => (

                <div
                  className="scheduled-post-item"
                  key={post.id}
                >

                  <div className="scheduled-date">

                    <strong>
                      {new Date(
                        `${post.date}T00:00:00`
                      ).getDate()}
                    </strong>

                    <span>
                      {new Date(
                        `${post.date}T00:00:00`
                      ).toLocaleDateString(
                        "en-US",
                        {
                          month: "short",
                        }
                      )}
                    </span>

                  </div>


                  <div className="scheduled-post-info">

                    <div className="scheduled-post-top">

                      <span className="platform-badge">
                        {post.platform}
                      </span>

                      <span
                        className={
                          post.status === "Scheduled"
                            ? "schedule-status"
                            : "schedule-status draft"
                        }
                      >
                        {post.status}
                      </span>

                    </div>


                    <p>
                      {post.content.length > 150
                        ? `${post.content.substring(
                          0,
                          150
                        )}...`
                        : post.content}
                    </p>


                    <small>
                      🕐 {post.time}
                    </small>

                  </div>


                  <div className="scheduled-post-actions">

                    <button
                      className="schedule-action edit"
                      onClick={() =>
                        editPost(post)
                      }
                    >
                      ✏️
                    </button>

                    <button
                      className="schedule-action delete"
                      onClick={() =>
                        deletePost(post.id)
                      }
                    >
                      🗑️
                    </button>

                  </div>

                </div>

              ))}

          </div>

        )}

      </section>


      {/* SCHEDULING TIPS */}

      <section className="dashboard-card">

        <div className="card-header">

          <div>

            <h2>
              Smart Scheduling Tips ✨
            </h2>

            <p>
              Simple ways to improve your
              content planning.
            </p>

          </div>

        </div>


        <div className="dashboard-create-grid">

          <div className="create-option">

            <span>
              📆
            </span>

            <strong>
              Stay Consistent
            </strong>

            <small>
              Maintain a regular posting schedule
              to keep your audience engaged.
            </small>

          </div>


          <div className="create-option">

            <span>
              🎯
            </span>

            <strong>
              Know Your Audience
            </strong>

            <small>
              Plan content around the interests
              of {company.audience || "your audience"}.
            </small>

          </div>


          <div className="create-option">

            <span>
              📊
            </span>

            <strong>
              Review Performance
            </strong>

            <small>
              Use Engagement Insights to identify
              which content performs best.
            </small>

          </div>

        </div>

      </section>

    </main>
  );
}

export default Scheduler;