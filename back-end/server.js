
const express = require("express");
require("dotenv").config();
const cors = require("cors");
const multer = require("multer");
const pdfParse = require("pdf-parse");
const mongoose = require("mongoose");

const connectDB = require("./config/db");
const analyzeResume = require("./services/atsScorer");
const authRoutes = require("./routes/authRoutes");
const Analysis = require("./models/Analysis");
const authMiddleware = require("./middleware/authMiddleware");

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

// Authentication Routes
app.use("/api/auth", authRoutes);

// PDF upload configuration
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype !== "application/pdf") {
      return cb(new Error("Only PDF files are allowed."));
    }

    cb(null, true);
  }
});

// Save analysis in MongoDB
const saveAnalysis = async (userId, resumeName, jobDescription, result) => {
  const analysis = await Analysis.create({
    user: userId,
    resumeName,
    jobDescription,

    atsScore: result.score ?? result.atsScore,

    skillScore: result.skillScore ?? 0,
    keywordScore: result.keywordScore ?? 0,
    textSimilarityScore: result.textSimilarityScore ?? 0,

    matchedSkills: result.matchedSkills || [],
    missingSkills: result.missingSkills || [],

    matchedKeywords: result.matchedKeywords || [],
    missingKeywords: result.missingKeywords || [],

    suggestions: result.suggestions || []
  });

  return analysis;
};

// Health check
app.get("/", (req, res) => {
  res.json({
    message: "AI ATS Resume Analyzer API is running!"
  });
});

// Text Analysis API - Protected
app.post("/api/analysis/analyze", authMiddleware, async (req, res) => {
  try {
    const { resumeText, jobDescription } = req.body;

    if (
      typeof resumeText !== "string" ||
      typeof jobDescription !== "string" ||
      !resumeText.trim() ||
      !jobDescription.trim()
    ) {
      return res.status(400).json({
        message: "Resume text and job description are required."
      });
    }

    const result = analyzeResume(resumeText, jobDescription);

    await saveAnalysis(
      req.user.id,
      "Text Resume",
      jobDescription,
      result
    );

    return res.status(200).json(result);

  } catch (error) {
    console.error("Analysis error:", error);

    return res.status(500).json({
      message: "Resume analysis failed."
    });
  }
});

// PDF Upload and Analysis API - Protected
app.post(
  "/api/analysis/upload",
  authMiddleware,
  upload.single("resume"),
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({
          message: "Please upload a PDF resume."
        });
      }

      const { jobDescription } = req.body;

      if (
        typeof jobDescription !== "string" ||
        !jobDescription.trim()
      ) {
        return res.status(400).json({
          message: "Job description is required."
        });
      }

      const pdfData = await pdfParse(req.file.buffer);
      const resumeText = pdfData.text.trim();

      if (!resumeText) {
        return res.status(400).json({
          message: "No readable text found in the PDF."
        });
      }

      const result = analyzeResume(resumeText, jobDescription);

      await saveAnalysis(
        req.user.id,
        req.file.originalname,
        jobDescription,
        result
      );

      return res.status(200).json(result);

    } catch (error) {
      console.error("PDF analysis error:", error);

      return res.status(500).json({
        message: "Could not process the PDF resume."
      });
    }
  }
);

// Get logged-in user's complete analysis history
app.get("/api/analysis/history", authMiddleware, async (req, res) => {
  try {
    const history = await Analysis.find({
      user: req.user.id
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      message: "Analysis history fetched successfully.",
      total: history.length,
      history
    });

  } catch (error) {
    console.error("History fetch error:", error);

    return res.status(500).json({
      message: "Could not fetch analysis history."
    });
  }
});

// Delete one analysis - Protected
app.delete(
  "/api/analysis/history/:id",
  authMiddleware,
  async (req, res) => {
    try {
      const { id } = req.params;

      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({
          message: "Invalid analysis ID."
        });
      }

      const deletedAnalysis = await Analysis.findOneAndDelete({
        _id: id,
        user: req.user.id
      });

      if (!deletedAnalysis) {
        return res.status(404).json({
          message: "Analysis not found or you are not authorized to delete it."
        });
      }

      return res.status(200).json({
        message: "Analysis deleted successfully.",
        deletedId: id
      });

    } catch (error) {
      console.error("Delete analysis error:", error);

      return res.status(500).json({
        message: "Could not delete analysis."
      });
    }
  }
);

// Delete all analyses of logged-in user - Protected
app.delete(
  "/api/analysis/history",
  authMiddleware,
  async (req, res) => {
    try {
      const result = await Analysis.deleteMany({
        user: req.user.id
      });

      return res.status(200).json({
        message: "Analysis history cleared successfully.",
        deletedCount: result.deletedCount
      });

    } catch (error) {
      console.error("Clear history error:", error);

      return res.status(500).json({
        message: "Could not clear analysis history."
      });
    }
  }
);

// Start server after MongoDB connection
const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`Server running at http://localhost:${PORT}`);
    });

  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();
