
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/authContext";

function Dashboard() {
  const { token } = useAuth();
  const navigate = useNavigate();

  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const response = await fetch(
          "http://localhost:5000/api/analysis/history",
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Could not load dashboard.");
        }

        setHistory(data.history || []);
      } catch (err) {
        setError(err.message || "Something went wrong.");
      } finally {
        setLoading(false);
      }
    };

    if (token) {
      fetchDashboardData();
    }
  }, [token]);

  const totalAnalyses = history.length;

  const averageScore = totalAnalyses
    ? Math.round(
        history.reduce(
          (total, item) => total + Number(item.atsScore || 0),
          0
        ) / totalAnalyses
      )
    : 0;

  const highestScore = totalAnalyses
    ? Math.max(...history.map((item) => Number(item.atsScore || 0)))
    : 0;

  const latestAnalysis = history.length > 0 ? history[0] : null;

  const recentAnalyses = history.slice(0, 5);

  const chartData = [...history]
    .slice(0, 7)
    .reverse();

  return (
    <div className="dashboard-page">
      <nav className="navbar">
        <a className="brand" href="/">
          <span className="brand-icon">A</span>
          ResumeIQ
        </a>

        <div className="nav-actions">
          <button
            className="history-button"
            onClick={() => navigate("/")}
          >
            Resume Analyzer
          </button>

          <button
            className="logout-button"
            onClick={() => navigate("/history")}
          >
            Analysis History
          </button>
        </div>
      </nav>

      <main className="dashboard-container">
        <div className="dashboard-heading">
          <span className="eyebrow">YOUR OVERVIEW</span>
          <h1>Dashboard</h1>
          <p>
            Track your resume analysis performance and progress.
          </p>
        </div>

        {loading && <p>Loading dashboard...</p>}

        {error && <p className="error-message">{error}</p>}

        {!loading && !error && (
          <>
            <div className="dashboard-stats">
              <div className="dashboard-stat-card">
                <span className="stat-icon">▤</span>
                <p>Total Analyses</p>
                <h2>{totalAnalyses}</h2>
                <span className="stat-description">
                  Resumes analyzed
                </span>
              </div>

              <div className="dashboard-stat-card">
                <span className="stat-icon">◉</span>
                <p>Average ATS Score</p>
                <h2>{averageScore}%</h2>
                <span className="stat-description">
                  Across all analyses
                </span>
              </div>

              <div className="dashboard-stat-card">
                <span className="stat-icon">↗</span>
                <p>Highest ATS Score</p>
                <h2>{highestScore}%</h2>
                <span className="stat-description">
                  Your best match
                </span>
              </div>

              <div className="dashboard-stat-card">
                <span className="stat-icon">◷</span>
                <p>Latest Analysis</p>
                <h2 className="latest-stat">
                  {latestAnalysis
                    ? `${latestAnalysis.atsScore ?? 0}%`
                    : "—"}
                </h2>
                <span className="stat-description">
                  {latestAnalysis
                    ? new Date(
                        latestAnalysis.createdAt
                      ).toLocaleDateString()
                    : "No analysis yet"}
                </span>
              </div>
            </div>

            {totalAnalyses === 0 ? (
              <div className="dashboard-empty">
                <h2>Start your first analysis</h2>
                <p>
                  Your dashboard statistics will appear here
                  after you analyze a resume.
                </p>

                <button
                  className="analyze-button"
                  onClick={() => navigate("/")}
                >
                  Analyze Resume
                </button>
              </div>
            ) : (
              <>
                <section className="dashboard-section">
                  <div className="dashboard-section-heading">
                    <div>
                      <h2>ATS Score Trend</h2>
                      <p>
                        Your latest 7 resume analysis scores.
                      </p>
                    </div>
                  </div>

                  <div className="trend-chart">
                    {chartData.map((item) => {
                      const score = Math.min(
                        100,
                        Math.max(0, Number(item.atsScore) || 0)
                      );

                      return (
                        <div
                          className="trend-column"
                          key={item._id}
                        >
                          <strong>{score}%</strong>

                          <div className="trend-bar-track">
                            <div
                              className="trend-bar"
                              style={{
                                height: `${Math.max(score, 2)}%`
                              }}
                            />
                          </div>

                          <span>
                            {new Date(
                              item.createdAt
                            ).toLocaleDateString("en-IN", {
                              day: "numeric",
                              month: "short"
                            })}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </section>

                <section className="dashboard-section">
                  <div className="dashboard-section-heading">
                    <div>
                      <h2>Recent Analyses</h2>
                      <p>Your latest resume analysis reports.</p>
                    </div>

                    <button
                      className="view-details-button"
                      onClick={() => navigate("/history")}
                    >
                      View All
                    </button>
                  </div>

                  <div className="recent-analysis-list">
                    {recentAnalyses.map((item) => (
                      <div
                        className="recent-analysis-item"
                        key={item._id}
                      >
                        <div>
                          <h3>
                            {item.resumeName || "Resume Analysis"}
                          </h3>

                          <p>
                            {new Date(
                              item.createdAt
                            ).toLocaleString()}
                          </p>
                        </div>

                        <div className="recent-score">
                          {item.atsScore ?? 0}%
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              </>
            )}

            <div className="dashboard-quick-actions">
              <button
                className="analyze-button"
                onClick={() => navigate("/")}
              >
                + Analyze New Resume
              </button>

              <button
                className="history-button"
                onClick={() => navigate("/history")}
              >
                View Analysis History
              </button>
            </div>
          </>
        )}
      </main>
    </div>
  );
}

export default Dashboard;
