
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/authContext";

function History() {
  const { token } = useAuth();
  const navigate = useNavigate();

  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [expandedId, setExpandedId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [clearing, setClearing] = useState(false);

  const fetchHistory = async () => {
    try {
      setLoading(true);
      setError("");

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
        throw new Error(data.message || "Could not fetch history.");
      }

      setHistory(data.history || []);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchHistory();
    }
  }, [token]);

  const toggleDetails = (id) => {
    setExpandedId((currentId) =>
      currentId === id ? null : id
    );
  };

  // Delete one analysis
  const deleteAnalysis = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this analysis?"
    );

    if (!confirmed) return;

    try {
      setDeletingId(id);
      setActionError("");

      const response = await fetch(
        `http://localhost:5000/api/analysis/history/${id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not delete analysis.");
      }

      setHistory((previousHistory) =>
        previousHistory.filter((item) => item._id !== id)
      );

      if (expandedId === id) {
        setExpandedId(null);
      }

    } catch (err) {
      setActionError(err.message || "Delete failed.");
    } finally {
      setDeletingId(null);
    }
  };

  // Delete all analysis history
  const clearAllHistory = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to delete ALL your analysis history? This action cannot be undone."
    );

    if (!confirmed) return;

    try {
      setClearing(true);
      setActionError("");

      const response = await fetch(
        "http://localhost:5000/api/analysis/history",
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not clear history.");
      }

      setHistory([]);
      setExpandedId(null);

    } catch (err) {
      setActionError(err.message || "Could not clear history.");
    } finally {
      setClearing(false);
    }
  };

  const renderList = (items) => {
    if (!items || items.length === 0) {
      return <p>None found</p>;
    }

    return (
      <ul className="detail-list">
        {items.map((item, index) => (
          <li key={index}>
            {typeof item === "object"
              ? item.skill || item.keyword || JSON.stringify(item)
              : item}
          </li>
        ))}
      </ul>
    );
  };

  const renderScoreBar = (label, value) => {
    const score = Math.min(
      100,
      Math.max(0, Number(value) || 0)
    );

    return (
      <div className="score-breakdown-item">
        <div className="score-breakdown-label">
          <strong>{label}</strong>
          <span>{score}%</span>
        </div>

        <div className="score-progress-track">
          <div
            className="score-progress-fill"
            style={{ width: `${score}%` }}
          />
        </div>
      </div>
    );
  };

  return (
    <div className="history-page">
      <nav className="navbar">
        <a className="brand" href="/">
          <span className="brand-icon">A</span>
          ResumeIQ
        </a>

        <button
          className="logout-button"
          onClick={() => navigate("/")}
        >
          Back to Analyzer
        </button>
      </nav>

      <main className="history-container">
        <div className="history-heading">
          <span className="eyebrow">YOUR ACTIVITY</span>
          <h1>Analysis History</h1>
          <p>View your previous resume analysis reports.</p>
        </div>

        {actionError && (
          <p className="error-message">{actionError}</p>
        )}

        {loading && <p>Loading your analysis history...</p>}

        {error && <p className="error-message">{error}</p>}

        {!loading && !error && history.length === 0 && (
          <div className="empty-history">
            <h2>No analysis history yet</h2>
            <p>Your previous resume analyses will appear here.</p>

            <button
              className="analyze-button"
              onClick={() => navigate("/")}
            >
              Analyze Resume
            </button>
          </div>
        )}

        {!loading && !error && history.length > 0 && (
          <>
            <div className="history-actions">
              <span>
                Total Analyses: <strong>{history.length}</strong>
              </span>

              <button
                className="clear-history-button"
                onClick={clearAllHistory}
                disabled={clearing || deletingId !== null}
              >
                {clearing ? "Clearing..." : "Clear All History"}
              </button>
            </div>

            <div className="history-list">
              {history.map((item) => {
                const hasScoreBreakdown =
                  Number(item.skillScore) > 0 ||
                  Number(item.keywordScore) > 0 ||
                  Number(item.textSimilarityScore) > 0;

                return (
                  <div className="history-card" key={item._id}>
                    <div className="history-card-top">
                      <div>
                        <h3>{item.resumeName || "Resume Analysis"}</h3>
                        <p>
                          {new Date(item.createdAt).toLocaleString()}
                        </p>
                      </div>

                      <div className="history-score">
                        <strong>{item.atsScore ?? 0}%</strong>
                        <span>ATS Score</span>
                      </div>
                    </div>

                    <div className="history-skills">
                      <div>
                        <strong>Matched Skills</strong>
                        <p>
                          {item.matchedSkills?.length
                            ? item.matchedSkills.join(", ")
                            : "None"}
                        </p>
                      </div>

                      <div>
                        <strong>Missing Skills</strong>
                        <p>
                          {item.missingSkills?.length
                            ? item.missingSkills.join(", ")
                            : "None"}
                        </p>
                      </div>
                    </div>

                    <div className="history-card-actions">
                      <button
                        className="view-details-button"
                        onClick={() => toggleDetails(item._id)}
                      >
                        {expandedId === item._id
                          ? "Hide Details"
                          : "View Details"}
                      </button>

                      <button
                        className="delete-analysis-button"
                        onClick={() => deleteAnalysis(item._id)}
                        disabled={deletingId !== null || clearing}
                      >
                        {deletingId === item._id
                          ? "Deleting..."
                          : "Delete"}
                      </button>
                    </div>

                    {expandedId === item._id && (
                      <div className="analysis-details">
                        <h2>Complete Analysis Report</h2>

                        <section className="detail-section">
                          <h3>ATS Compatibility Score</h3>
                          <p className="detail-score">
                            {item.atsScore ?? 0}%
                          </p>
                        </section>

                        <section className="detail-section">
                          <h3>Score Breakdown</h3>

                          {hasScoreBreakdown ? (
                            <div className="score-breakdown">
                              {renderScoreBar(
                                "Skill Match Score",
                                item.skillScore
                              )}

                              {renderScoreBar(
                                "Keyword Match Score",
                                item.keywordScore
                              )}

                              {renderScoreBar(
                                "Text Similarity Score",
                                item.textSimilarityScore
                              )}
                            </div>
                          ) : (
                            <p className="detail-note">
                              Score breakdown is unavailable for this
                              older analysis. New analyses will display
                              the detailed scores here.
                            </p>
                          )}
                        </section>

                        <section className="detail-section">
                          <h3>Matched Skills</h3>
                          {renderList(item.matchedSkills)}
                        </section>

                        <section className="detail-section">
                          <h3>Missing Skills</h3>
                          {renderList(item.missingSkills)}
                        </section>

                        <section className="detail-section">
                          <h3>Matched Keywords</h3>
                          {renderList(item.matchedKeywords)}
                        </section>

                        <section className="detail-section">
                          <h3>Missing Keywords</h3>
                          {renderList(item.missingKeywords)}
                        </section>

                        <section className="detail-section">
                          <h3>Improvement Suggestions</h3>

                          {item.suggestions?.length ? (
                            <ul className="detail-list">
                              {item.suggestions.map((suggestion, index) => (
                                <li key={index}>
                                  {typeof suggestion === "object"
                                    ? (
                                      <>
                                        <strong>{suggestion.skill}</strong>
                                        {" — "}
                                        {suggestion.suggestion}
                                      </>
                                    )
                                    : suggestion}
                                </li>
                              ))}
                            </ul>
                          ) : (
                            <p>No suggestions available.</p>
                          )}
                        </section>

                        <section className="detail-section">
                          <h3>Job Description</h3>
                          <div className="job-description-box">
                            {item.jobDescription ||
                              "Job description is not available for this analysis."}
                          </div>
                        </section>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </>
        )}
      </main>
    </div>
  );
}

export default History;
