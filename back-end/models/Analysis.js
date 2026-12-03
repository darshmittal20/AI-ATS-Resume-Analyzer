
const mongoose = require("mongoose");

const analysisSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    resumeName: {
      type: String,
      required: true
    },

    jobDescription: {
      type: String,
      required: true
    },

    atsScore: {
      type: Number,
      required: true
    },

    // Detailed score breakdown
    skillScore: {
      type: Number,
      default: 0
    },

    keywordScore: {
      type: Number,
      default: 0
    },

    textSimilarityScore: {
      type: Number,
      default: 0
    },

    matchedSkills: {
      type: [String],
      default: []
    },

    missingSkills: {
      type: [String],
      default: []
    },

    matchedKeywords: {
      type: [String],
      default: []
    },

    missingKeywords: {
      type: [String],
      default: []
    },

    suggestions: [
      {
        skill: {
          type: String,
          default: ""
        },
        suggestion: {
          type: String,
          default: ""
        }
      }
    ]
  },
  { timestamps: true }
);

module.exports = mongoose.model("Analysis", analysisSchema);
