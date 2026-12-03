
import { jsPDF } from "jspdf";
import { useState } from "react";
import {
  Navigate,
  Route,
  Routes,
  useNavigate
} from "react-router-dom";

import "./App.css";

import Login from "./pages/Login";
import Signup from "./pages/Signup";
import History from "./pages/History";
import Dashboard from "./pages/Dashboard";

import { useAuth } from "./context/authContext";

function Analyzer() {
  const { token, user, logout } = useAuth();
  const navigate = useNavigate();

  const [resume, setResume] = useState(null);
  const [jobDescription, setJobDescription] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [fileInputKey, setFileInputKey] = useState(0);

  async function handleAnalyze(event) {
    event.preventDefault();
    setError("");
    setResult(null);

    if (!resume) {
      setError("Please upload your PDF resume.");
      return;
    }

    if (!jobDescription.trim()) {
      setError("Please enter the job description.");
      return;
    }

    const formData = new FormData();
    formData.append("resume", resume);
    formData.append("jobDescription", jobDescription);

    try {
      setLoading(true);

      const response = await fetch(
        "http://localhost:5000/api/analysis/upload",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`
          },
          body: formData
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Analysis failed.");
      }

      setResult(data);
    } catch (err) {
      setError(
        err.message ||
          "Unable to connect to the backend. Check whether the server is running."
      );
    } finally {
      setLoading(false);
    }
  }

  // Download ATS Analysis Report as PDF
  const handleDownloadReport = () => {
    if (!result) return;

    const doc = new jsPDF();
    let y = 20;

    const addSection = (heading, items) => {
      if (y > 250) {
        doc.addPage();
        y = 20;
      }

      doc.setFont("helvetica", "bold");
      doc.setFontSize(13);
      doc.text(heading, 20, y);
      y += 10;

      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);

      const content = Array.isArray(items)
        ? items.length
          ? items.join(", ")
          : "None"
        : items || "None";

      const lines = doc.splitTextToSize(content, 170);

      lines.forEach((line) => {
        if (y > 275) {
          doc.addPage();
          y = 20;
        }

        doc.text(line, 20, y);
        y += 6;
      });

      y += 8;
    };

    doc.setFontSize(20);
    doc.setFont("helvetica", "bold");
    doc.text("ResumeIQ", 20, y);
    y += 10;

    doc.setFontSize(14);
    doc.text("ATS Resume Analysis Report", 20, y);
    y += 12;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.text(
      `Date: ${new Date().toLocaleDateString()}`,
      20,
      y
    );
    y += 15;

    addSection("ATS Match Score", `${result.score}%`);
    addSection("Skill Match Score", `${result.skillScore ?? 0}%`);
    addSection("Keyword Match Score", `${result.keywordScore ?? 0}%`);
    addSection(
      "Text Similarity Score",
      `${result.textSimilarityScore ?? 0}%`
    );

    addSection("Matched Skills", result.matchedSkills);
    addSection("Missing Skills", result.missingSkills);

    addSection("Matched Job Keywords", result.matchedKeywords);
    addSection("Missing Job Keywords", result.missingKeywords);

    addSection("Keywords Found in Resume", result.resumeKeywords);

    const suggestions = (result.suggestions || []).map(
      (item) => `${item.skill}: ${item.suggestion}`
    );

    addSection("Improvement Suggestions", suggestions);
    addSection("Skills Found in Resume", result.resumeSkills);

    addSection(
      "Analysis Note",
      "This score is based on supported skill matching, predefined job keyword matching and TF-IDF text similarity. It is not an official ATS score."
    );

    doc.save("ResumeIQ-Analysis-Report.pdf");
  };

  // Reset analysis and start again
  function handleReset() {
    setResume(null);
    setJobDescription("");
    setResult(null);
    setError("");
    setFileInputKey((prev) => prev + 1);
  }

  return (
    <div className="app">
      <nav className="navbar">
        <a className="brand" href="/">
          <span className="brand-icon">A</span>
          ResumeIQ
        </a>

        <span className="nav-label">AI Resume Analyzer</span>

        <div className="nav-actions">
          <span className="welcome-user">
            Hi, {user?.name || "User"}
          </span>

          <button
            type="button"
            className="history-button"
            onClick={() => navigate("/dashboard")}
          >
            Dashboard
          </button>

          <button
            type="button"
            className="history-button"
            onClick={() => navigate("/history")}
          >
            Analysis History
          </button>

          <button
            type="button"
            className="logout-button"
            onClick={() => {
              logout();
              navigate("/login");
            }}
          >
            Logout
          </button>
        </div>
      </nav>

      <main className="container">
        <section className="hero">
          <span className="eyebrow">SMARTER JOB APPLICATIONS</span>

          <h1>
            Your resume,
            <br />
            <span>one step ahead.</span>
          </h1>

          <p>
            Analyze your resume against a job description.
            Discover matching skills, missing keywords, and
            opportunities to improve.
          </p>
        </section>

        <form className="analyzer-card" onSubmit={handleAnalyze}>
          <div className="section-heading">
            <span className="step">01</span>

            <div>
              <h2>Upload your resume</h2>
              <p>Choose your resume in PDF format (max 5 MB).</p>
            </div>
          </div>

          <label className="upload-area">
            <input
              key={fileInputKey}
              type="file"
              accept=".pdf,application/pdf"
              onChange={(event) => {
                setResume(event.target.files?.[0] || null);
                setResult(null);
                setError("");
              }}
            />

            <span className="upload-icon">↑</span>

            <strong>
              {resume
                ? resume.name
                : "Click to upload your resume"}
            </strong>

            <span className="upload-hint">
              {resume
                ? `${(resume.size / 1024 / 1024).toFixed(2)} MB`
                : "PDF files only"}
            </span>
          </label>

          <div className="section-heading second-heading">
            <span className="step">02</span>

            <div>
              <h2>Job description</h2>
              <p>Paste the job requirements you want to target.</p>
            </div>
          </div>

          <textarea
            value={jobDescription}
            onChange={(event) =>
              setJobDescription(event.target.value)
            }
            placeholder="Example: We are looking for a React developer with JavaScript, Node.js, MongoDB, REST API and Git experience..."
            rows={7}
          />

          {error && (
            <div className="error-message">{error}</div>
          )}

          <button
            className="analyze-button"
            disabled={loading}
          >
            {loading
              ? "Analyzing resume..."
              : "Analyze my resume →"}
          </button>

          <p className="privacy-note">
            Your resume is processed by your local backend.
          </p>
        </form>

        {result && (
          <section className="results">
            <div className="results-heading">
              <span className="eyebrow">YOUR ANALYSIS</span>
              <h2>Resume match report</h2>
            </div>

            <div className="score-card">
              <div
                className="score-circle"
                style={{
                  "--score": `${result.score}%`
                }}
              >
                <div>
                  <strong>{result.score}%</strong>
                  <span>ATS Match</span>
                </div>
              </div>

              <div className="score-description">
                <h3>Analysis complete</h3>
                <p>{result.message}</p>
                <p>
                  This score is based on skill matching, supported
                  job keyword matching and text similarity. It is
                  not an official ATS score.
                </p>
              </div>
            </div>

            {/* ATS Score Breakdown */}
            <div className="score-breakdown">
              <h3>Score Breakdown</h3>

              <div className="breakdown-grid">
                <div className="breakdown-item">
                  <span>Skill Match</span>
                  <strong>{result.skillScore ?? 0}%</strong>

                  <div className="progress-bar">
                    <div
                      className="progress-fill skill-progress"
                      style={{
                        width: `${result.skillScore ?? 0}%`
                      }}
                    ></div>
                  </div>
                </div>

                <div className="breakdown-item">
                  <span>Keyword Match</span>
                  <strong>{result.keywordScore ?? 0}%</strong>

                  <div className="progress-bar">
                    <div
                      className="progress-fill keyword-progress"
                      style={{
                        width: `${result.keywordScore ?? 0}%`
                      }}
                    ></div>
                  </div>
                </div>

                <div className="breakdown-item">
                  <span>Text Similarity</span>
                  <strong>{result.textSimilarityScore ?? 0}%</strong>

                  <div className="progress-bar">
                    <div
                      className="progress-fill text-progress"
                      style={{
                        width: `${result.textSimilarityScore ?? 0}%`
                      }}
                    ></div>
                  </div>
                </div>

                <div className="breakdown-item">
                  <span>Final ATS Score</span>
                  <strong>{result.score}%</strong>

                  <div className="progress-bar">
                    <div
                      className="progress-fill final-progress"
                      style={{
                        width: `${result.score}%`
                      }}
                    ></div>
                  </div>
                </div>
              </div>
            </div>

            {/* Skill Matching */}
            <div className="skill-grid">
              <div className="skill-card">
                <h3>✓ Matched skills</h3>

                {result.matchedSkills?.length > 0 ? (
                  <div className="tags">
                    {result.matchedSkills.map((skill) => (
                      <span className="tag matched" key={skill}>
                        {skill}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p>No matching skills detected.</p>
                )}
              </div>

              <div className="skill-card">
                <h3>! Missing skills</h3>

                {result.missingSkills?.length > 0 ? (
                  <div className="tags">
                    {result.missingSkills.map((skill) => (
                      <span className="tag missing" key={skill}>
                        {skill}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p>No missing supported skills detected.</p>
                )}
              </div>
            </div>

            {/* Job Keyword Matching */}
            <div className="skill-grid keyword-grid">
              <div className="skill-card">
                <h3>✓ Matched job keywords</h3>

                {result.matchedKeywords?.length > 0 ? (
                  <div className="tags">
                    {result.matchedKeywords.map((keyword) => (
                      <span className="tag matched" key={keyword}>
                        {keyword}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p>No matching supported keywords detected.</p>
                )}
              </div>

              <div className="skill-card">
                <h3>! Missing job keywords</h3>

                {result.missingKeywords?.length > 0 ? (
                  <div className="tags">
                    {result.missingKeywords.map((keyword) => (
                      <span className="tag missing" key={keyword}>
                        {keyword}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p>No missing supported keywords detected.</p>
                )}
              </div>
            </div>

            {/* Improvement Suggestions */}
            <div className="suggestions-card">
              <div className="suggestions-heading">
                <span className="eyebrow">NEXT STEPS</span>
                <h3>How to improve your resume</h3>
                <p>
                  Suggestions based on missing skills and job keywords.
                </p>
              </div>

              {result.suggestions?.length > 0 ? (
                <div className="suggestions-list">
                  {result.suggestions.map((item, index) => (
                    <div
                      className="suggestion-item"
                      key={`${item.skill}-${index}`}
                    >
                      <div className="suggestion-skill">
                        <span className="suggestion-icon">↗</span>
                        <strong>{item.skill}</strong>
                      </div>

                      <p>{item.suggestion}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="all-skills-message">
                  <span>✓</span>
                  <p>
                    Great job! No missing supported skills or
                    keywords were detected.
                  </p>
                </div>
              )}
            </div>

            {/* Detected Skills */}
            <div className="detected-skills">
              <h3>Skills found in your resume</h3>

              <div className="tags">
                {result.resumeSkills?.map((skill) => (
                  <span className="tag neutral" key={skill}>
                    {skill}
                  </span>
                ))}

                {!result.resumeSkills?.length && (
                  <p>No supported skills detected.</p>
                )}
              </div>
            </div>

            {/* Detected Keywords */}
            <div className="detected-skills">
              <h3>Job-related keywords found in your resume</h3>

              <div className="tags">
                {result.resumeKeywords?.map((keyword) => (
                  <span className="tag neutral" key={keyword}>
                    {keyword}
                  </span>
                ))}

                {!result.resumeKeywords?.length && (
                  <p>No supported job keywords detected.</p>
                )}
              </div>
            </div>

            {/* Download PDF Report */}
            <button
              type="button"
              className="download-btn"
              onClick={handleDownloadReport}
            >
              ↓ Download PDF Report
            </button>

            {/* Analyze Another Resume */}
            <button
              type="button"
              className="reset-btn"
              onClick={handleReset}
            >
              ↻ Analyze Another Resume
            </button>
          </section>
        )}

        <footer>
          ResumeIQ · AI-Based ATS Resume Analyzer · College Project
        </footer>
      </main>
    </div>
  );
}

function ProtectedRoute({ children }) {
  const { token } = useAuth();

  return token ? children : <Navigate to="/login" replace />;
}

function PublicRoute({ children }) {
  const { token } = useAuth();

  return token ? <Navigate to="/" replace /> : children;
}

function App() {
  return (
    <Routes>
      <Route
        path="/login"
        element={
          <PublicRoute>
            <Login />
          </PublicRoute>
        }
      />

      <Route
        path="/signup"
        element={
          <PublicRoute>
            <Signup />
          </PublicRoute>
        }
      />

      <Route
        path="/"
        element={
          <ProtectedRoute>
            <Analyzer />
          </ProtectedRoute>
        }
      />

      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/history"
        element={
          <ProtectedRoute>
            <History />
          </ProtectedRoute>
        }
      />

      <Route
        path="*"
        element={<Navigate to="/" replace />}
      />
    </Routes>
  );
}

export default App;
