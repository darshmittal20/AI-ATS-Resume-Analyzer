
const SKILLS = [
  "javascript",
  "typescript",
  "react",
  "node.js",
  "express.js",
  "mongodb",
  "mysql",
  "sql",
  "python",
  "java",
  "html",
  "css",
  "rest api",
  "git",
  "github",
  "docker",
  "aws",
  "machine learning",
  "data structures",
  "algorithms"
];

// Additional job-related keywords
const JOB_KEYWORDS = [
  "problem solving",
  "communication",
  "teamwork",
  "leadership",
  "analytical skills",
  "critical thinking",
  "time management",
  "project management",
  "agile",
  "scrum",
  "debugging",
  "testing",
  "unit testing",
  "integration testing",
  "deployment",
  "responsive design",
  "database management",
  "api development",
  "frontend development",
  "backend development",
  "software development",
  "object oriented programming",
  "data analysis",
  "documentation",
  "collaboration",
  "adaptability",
  "attention to detail",
  "troubleshooting",
  "system design",
  "cloud computing",
  "requirements gathering"
];

// Suggestions for missing skills
const SKILL_SUGGESTIONS = {
  javascript: "Highlight JavaScript projects and practical coding experience.",
  typescript: "Consider using TypeScript in a project and highlighting its benefits.",
  react: "Build a React application and mention its components and features.",
  "node.js": "Showcase a backend project developed using Node.js.",
  "express.js": "Add a relevant backend project demonstrating Express.js.",
  mongodb: "Mention MongoDB database design and CRUD operations in your projects.",
  mysql: "Highlight SQL queries, database design and MySQL experience.",
  sql: "Demonstrate SQL knowledge through database-related projects.",
  python: "Include Python projects or practical programming experience.",
  java: "Highlight Java applications or problem-solving experience.",
  html: "Mention HTML experience through web development projects.",
  css: "Showcase responsive web designs using CSS.",
  "rest api": "Highlight REST API development and integration experience.",
  git: "Mention version control workflows using Git.",
  github: "Add relevant GitHub repositories with clear project documentation.",
  docker: "Explore containerizing an application using Docker.",
  aws: "Consider deploying a project using AWS services.",
  "machine learning": "Showcase a machine learning project and explain its implementation.",
  "data structures": "Highlight your knowledge of data structures through coding problems.",
  algorithms: "Demonstrate algorithmic problem-solving through coding practice."
};

// Suggestions for missing job keywords
const KEYWORD_SUGGESTIONS = {
  "problem solving": "Highlight projects or coding problems where you solved practical challenges.",
  communication: "Mention presentations, teamwork or activities demonstrating communication skills.",
  teamwork: "Include team projects and explain your contribution.",
  leadership: "Highlight situations where you managed or guided a team.",
  "analytical skills": "Showcase projects involving data analysis or logical decision-making.",
  "critical thinking": "Mention examples where you evaluated problems and developed solutions.",
  "time management": "Highlight how you managed deadlines during projects or assignments.",
  "project management": "Mention project planning, task distribution and execution experience.",
  agile: "Learn Agile practices and mention relevant experience.",
  scrum: "Explore Scrum methodology and its practical implementation.",
  debugging: "Highlight your experience identifying and fixing software errors.",
  testing: "Mention software testing practices used in your projects.",
  "unit testing": "Add unit tests to your projects and mention the testing tools used.",
  "integration testing": "Demonstrate how you test interactions between application components.",
  deployment: "Deploy your projects and mention the deployment process.",
  "responsive design": "Showcase websites that work across mobile, tablet and desktop screens.",
  "database management": "Highlight database design, queries and data management experience.",
  "api development": "Showcase APIs developed and tested in your projects.",
  "frontend development": "Highlight frontend projects and user interface development.",
  "backend development": "Mention backend APIs, server-side logic and database integration.",
  "software development": "Highlight complete software projects and their implementation.",
  "object oriented programming": "Demonstrate OOP concepts through practical programming projects.",
  "data analysis": "Showcase projects involving data processing and analysis.",
  documentation: "Mention project documentation and technical writing experience.",
  collaboration: "Highlight collaborative projects and team contributions.",
  adaptability: "Provide examples of learning new technologies and adapting to challenges.",
  "attention to detail": "Highlight testing, debugging and careful project implementation.",
  troubleshooting: "Mention practical examples of identifying and resolving technical issues.",
  "system design": "Explore system architecture and design concepts through projects.",
  "cloud computing": "Consider deploying an application using cloud platforms.",
  "requirements gathering": "Mention how you collected and understood project requirements."
};

// Common words ignored during text analysis
const STOP_WORDS = new Set([
  "the", "a", "an", "and", "or", "but", "is", "are",
  "was", "were", "be", "been", "being", "to", "of",
  "in", "on", "at", "for", "with", "by", "from",
  "as", "this", "that", "these", "those", "it",
  "we", "you", "they", "he", "she", "i", "our",
  "your", "their", "will", "can", "should", "have",
  "has", "had", "do", "does", "did", "not", "about",
  "into", "through", "using", "who", "what", "which",
  "when", "where", "how", "all", "any", "more",
  "also", "such", "than", "then", "them", "its"
]);

// Normalize text before analysis
function normalizeText(text) {
  return text
    .toLowerCase()
    .replace(/react\s*js/g, "react")
    .replace(/node\s*js/g, "node.js")
    .replace(/express\s*js/g, "express.js")
    .replace(/restful apis?/g, "rest api")
    .replace(/problem-solving/g, "problem solving")
    .replace(/front-end/g, "frontend")
    .replace(/back-end/g, "backend")
    .replace(/\s+/g, " ")
    .trim();
}

// Escape special regex characters
function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Extract supported skills
function extractSkills(text) {
  const normalizedText = normalizeText(text);

  return SKILLS.filter((skill) => {
    const escapedSkill = escapeRegex(skill);
    const pattern = new RegExp(`\\b${escapedSkill}\\b`, "i");

    return pattern.test(normalizedText);
  });
}

// Extract supported job-related keywords
function extractKeywords(text) {
  const normalizedText = normalizeText(text);

  return JOB_KEYWORDS.filter((keyword) => {
    const escapedKeyword = escapeRegex(keyword);
    const pattern = new RegExp(`\\b${escapedKeyword}\\b`, "i");

    return pattern.test(normalizedText);
  });
}

// Convert text into meaningful tokens
function tokenize(text) {
  return normalizeText(text)
    .match(/[a-z0-9+#.]+/g)?.filter(
      (word) => word.length > 1 && !STOP_WORDS.has(word)
    ) || [];
}

// Calculate TF-IDF vector
function calculateTfIdf(documents) {
  const tokenizedDocs = documents.map(tokenize);

  const documentFrequency = {};

  tokenizedDocs.forEach((tokens) => {
    const uniqueWords = new Set(tokens);

    uniqueWords.forEach((word) => {
      documentFrequency[word] =
        (documentFrequency[word] || 0) + 1;
    });
  });

  return tokenizedDocs.map((tokens) => {
    const termFrequency = {};

    tokens.forEach((word) => {
      termFrequency[word] = (termFrequency[word] || 0) + 1;
    });

    const vector = {};
    const totalWords = tokens.length || 1;
    const totalDocuments = documents.length;

    Object.keys(termFrequency).forEach((word) => {
      const tf = termFrequency[word] / totalWords;

      const idf =
        Math.log(
          (totalDocuments + 1) /
          (documentFrequency[word] + 1)
        ) + 1;

      vector[word] = tf * idf;
    });

    return vector;
  });
}

// Calculate cosine similarity between two vectors
function cosineSimilarity(vectorA, vectorB) {
  const allWords = new Set([
    ...Object.keys(vectorA),
    ...Object.keys(vectorB)
  ]);

  let dotProduct = 0;
  let magnitudeA = 0;
  let magnitudeB = 0;

  allWords.forEach((word) => {
    const a = vectorA[word] || 0;
    const b = vectorB[word] || 0;

    dotProduct += a * b;
    magnitudeA += a * a;
    magnitudeB += b * b;
  });

  if (magnitudeA === 0 || magnitudeB === 0) {
    return 0;
  }

  return dotProduct /
    (Math.sqrt(magnitudeA) * Math.sqrt(magnitudeB));
}

// Calculate text similarity score
function calculateTextSimilarity(resumeText, jobDescription) {
  const vectors = calculateTfIdf([
    resumeText,
    jobDescription
  ]);

  const similarity = cosineSimilarity(
    vectors[0],
    vectors[1]
  );

  return Math.round(similarity * 100);
}

// Main ATS analysis function
function analyzeResume(resumeText, jobDescription) {
  if (!resumeText?.trim() || !jobDescription?.trim()) {
    throw new Error("Resume text and job description are required.");
  }

  const resumeSkills = extractSkills(resumeText);
  const requiredSkills = extractSkills(jobDescription);

  const matchedSkills = requiredSkills.filter((skill) =>
    resumeSkills.includes(skill)
  );

  const missingSkills = requiredSkills.filter(
    (skill) => !resumeSkills.includes(skill)
  );

  // Job keyword analysis
  const resumeKeywords = extractKeywords(resumeText);
  const requiredKeywords = extractKeywords(jobDescription);

  const matchedKeywords = requiredKeywords.filter((keyword) =>
    resumeKeywords.includes(keyword)
  );

  const missingKeywords = requiredKeywords.filter(
    (keyword) => !resumeKeywords.includes(keyword)
  );

  // 1. Skill matching score
  const skillScore =
    requiredSkills.length === 0
      ? 0
      : Math.round(
          (matchedSkills.length / requiredSkills.length) * 100
        );

  // 2. Keyword matching score
  const keywordScore =
    requiredKeywords.length === 0
      ? 0
      : Math.round(
          (matchedKeywords.length / requiredKeywords.length) * 100
        );

  // 3. TF-IDF and cosine similarity score
  const textSimilarityScore = calculateTextSimilarity(
    resumeText,
    jobDescription
  );

  // 4. Combined ATS score
  let score;

  if (requiredSkills.length > 0 && requiredKeywords.length > 0) {
    score = Math.round(
      skillScore * 0.6 +
      keywordScore * 0.2 +
      textSimilarityScore * 0.2
    );
  } else if (requiredSkills.length > 0) {
    score = Math.round(
      skillScore * 0.7 +
      textSimilarityScore * 0.3
    );
  } else if (requiredKeywords.length > 0) {
    score = Math.round(
      keywordScore * 0.7 +
      textSimilarityScore * 0.3
    );
  } else {
    score = textSimilarityScore;
  }

  // Generate suggestions for missing skills
  const skillSuggestions = missingSkills.map((skill) => ({
    skill,
    suggestion:
      SKILL_SUGGESTIONS[skill] ||
      `Consider learning ${skill} and adding relevant practical experience.`
  }));

  // Generate suggestions for missing keywords
  const keywordSuggestions = missingKeywords.map((keyword) => ({
    skill: keyword,
    suggestion:
      KEYWORD_SUGGESTIONS[keyword] ||
      `Consider demonstrating ${keyword} through relevant projects or experience.`
  }));

  const suggestions = [
    ...skillSuggestions,
    ...keywordSuggestions
  ];

  return {
    score,
    skillScore,
    keywordScore,
    textSimilarityScore,

    resumeSkills,
    requiredSkills,
    matchedSkills,
    missingSkills,

    resumeKeywords,
    requiredKeywords,
    matchedKeywords,
    missingKeywords,

    suggestions,

    message:
      requiredSkills.length > 0 && requiredKeywords.length > 0
        ? "ATS analysis completed using skill matching, keyword matching and TF-IDF text similarity."
        : requiredSkills.length > 0
          ? "ATS analysis completed using skill matching and TF-IDF text similarity."
          : requiredKeywords.length > 0
            ? "ATS analysis completed using keyword matching and TF-IDF text similarity."
            : "No supported skills or keywords were detected. Score is based on text similarity only."
  };
}

module.exports = analyzeResume;
