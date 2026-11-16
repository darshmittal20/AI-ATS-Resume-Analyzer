
const express = require("express");
const cors = require("cors");

const app = express();
const PORT = 5000;

const analyzeResume = require("./services/atsScorer");
const multer = require("multer");
const pdfParse = require("pdf-parse");
app.use(cors());
app.use(express.json());

//PDF data extraction function
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024 // Maximum 5 MB
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype !== "application/pdf") {
      return cb(new Error("Only PDF files are allowed."));
    }

    cb(null, true);
  }
});
//
app.get("/", (req, res) => {
  res.json({
    message: "AI ATS Resume Analyzer API is running!"
  });
});
//Resume skills Matching
app.post("/api/analysis/analyze", (req, res) => {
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

    return res.status(200).json(result);
  } catch (error) {
    console.error("Analysis error:", error);

    return res.status(500).json({
      message: "Resume analysis failed."
    });
  }
});
//PDF Upload and Analysis
app.post(
  "/api/analysis/upload",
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

      const result = analyzeResume(
        resumeText,
        jobDescription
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
//
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
