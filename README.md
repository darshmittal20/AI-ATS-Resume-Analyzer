# ResumeIQ – AI-Based ATS Resume Analyzer

ResumeIQ is a web-based ATS Resume Analyzer that helps job seekers evaluate how well their resumes match a given job description. It analyzes uploaded resumes, calculates an ATS compatibility score, identifies matched and missing skills and keywords, and provides suggestions for improvement.

## Features

- **User Authentication:** Secure signup and login using JWT authentication.
- **PDF Resume Upload:** Upload resumes in PDF format for analysis.
- **ATS Compatibility Score:** Get an overall score based on resume and job description matching.
- **Skill Analysis:** Identify matched and missing skills.
- **Keyword Analysis:** Find relevant matched and missing keywords.
- **Score Breakdown:** View Skill Match, Keyword Match, and Text Similarity scores.
- **Improvement Suggestions:** Receive suggestions based on missing skills and keywords.
- **Analysis History:** Access previously saved resume analyses.
- **Dashboard:** View total analyses, average ATS score, highest score, and recent analysis activity.
- **Manage History:** Delete individual analyses or clear the complete analysis history.
- **PDF Report:** Download an analysis report.

## Tech Stack

| Category | Technologies |
|---|---|
| Frontend | React.js, Vite, JavaScript, HTML, CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JSON Web Token (JWT) |
| Resume Processing | Multer, pdf-parse |
| Analysis | Skill Matching, Keyword Matching, TF-IDF, Cosine Similarity |
| Development Tools | Git, GitHub, npm |

## How It Works

1. The user creates an account or logs in.
2. The user uploads a PDF resume.
3. The user enters the target job description.
4. The backend extracts text from the uploaded PDF.
5. The analyzer compares resume content with the job description.
6. The system calculates the ATS compatibility score using:
   - Skill Matching
   - Keyword Matching
   - Text Similarity using TF-IDF and Cosine Similarity
7. The results display matched skills, missing skills, matched keywords, missing keywords, and improvement suggestions.
8. The analysis is saved to the user's account and can be accessed later through the dashboard and analysis history.

## Project Structure

```text
AI-ATS-Resume-Analyzer/
│
├── back-end/
│   ├── config/
│   │   └── db.js
│   ├── middleware/
│   │   └── authMiddleware.js
│   ├── models/
│   │   ├── Analysis.js
│   │   └── User.js
│   ├── routes/
│   │   └── authRoutes.js
│   ├── server.js
│   └── package.json
│
├── front-end/
│   ├── src/
│   │   ├── context/
│   │   │   └── authContext.jsx
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx
│   │   │   ├── History.jsx
│   │   │   ├── Login.jsx
│   │   │   └── Signup.jsx
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── main.jsx
│   └── package.json
│
├── .gitignore
├── package.json
└── README.md
```

## Installation and Setup

### Prerequisites

- Node.js and npm
- MongoDB database
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/darshmittal20/AI-ATS-Resume-Analyzer
cd AI-ATS-Resume-Analyzer
```

### 2. Install Root Dependencies

```bash
npm install
```

### 3. Setup Backend

```bash
cd back-end
npm install
```

Create a `.env` file inside the `back-end` directory and configure the required environment variables for the MongoDB connection, JWT secret, and server port.

Use the exact environment variable names expected by the backend source code. Never upload your actual `.env` file to GitHub.

Start the backend:

```bash
npm run dev
```

The backend runs at:

```text
http://localhost:5000
```

### 4. Setup Frontend

Open another terminal:

```bash
cd front-end
npm install
npm run dev
```

Open the local URL displayed by Vite in your terminal, usually:

```text
http://localhost:5173
```

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/analysis/analyze` | Analyze resume text |
| POST | `/api/analysis/upload` | Upload and analyze a PDF resume |
| GET | `/api/analysis/history` | Retrieve user's analysis history |
| DELETE | `/api/analysis/history/:id` | Delete an individual analysis |
| DELETE | `/api/analysis/history` | Clear all analysis history |

Authentication routes are handled separately through the auth routes.

## Future Scope

- Integration of advanced semantic resume matching.
- Support for additional resume file formats.
- More detailed resume improvement recommendations.
- Deployment for public access.

## Project Information

**Project Name:** ResumeIQ – AI-Based ATS Resume Analyzer and Scoring System

**Project Type:** B.Tech Computer Science and Engineering – Mini Project

**Institution:** GLA University

## License

This project was developed for academic purposes.