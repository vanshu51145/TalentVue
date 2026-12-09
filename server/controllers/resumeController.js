const mongoose = require("mongoose");
const fs = require("fs");
const path = require("path");

const Resume = require("../models/Resume");
const ResumeAnalysis = require("../models/ResumeAnalysis");
const { requestJson } = require("../services/aiService");
const {
  extractResumeText,
} = require("../utils/resumeText");

const getUploadsDir = () =>
  path.join(__dirname, "..", "uploads");

const safeDownloadName = (value) => {
  const cleaned = String(value || "")
    .replace(/[^a-zA-Z0-9._ -]/g, "_")
    .trim();

  return cleaned
    ? cleaned.slice(-100)
    : "resume";
};

// Authenticated, ownership-checked resume file delivery
// (replaces public /uploads static access)
const getResumeFile = async (req, res) => {
  try {
    let resume;

    const fileId = req.query.id;

    if (fileId) {
      if (
        !mongoose.isValidObjectId(fileId)
      ) {
        return res.status(404).json({
          message: "Resume not found",
        });
      }

      resume = await Resume.findOne({
        _id: fileId,
        userId: req.user.id,
      });
    } else {
      resume = await Resume.findOne({
        userId: req.user.id,
      }).sort({ createdAt: -1 });
    }

    if (!resume || !resume.filePath) {
      return res.status(404).json({
        message: "Resume not found",
      });
    }

    // Defense in depth: only files inside uploads/ can be
    // served, never arbitrary paths (traversal guard)
    const uploadsDir = path.resolve(
      getUploadsDir()
    );

    const resolvedFile = path.resolve(
      resume.filePath
    );

    if (
      resolvedFile !== uploadsDir &&
      !resolvedFile.startsWith(
        uploadsDir + path.sep
      )
    ) {
      console.error(
        "RESUME FILE PATH ESCAPE BLOCKED:",
        resolvedFile
      );

      return res.status(404).json({
        message: "Resume not found",
      });
    }

    if (!fs.existsSync(resolvedFile)) {
      return res.status(404).json({
        message: "Resume not found",
      });
    }

    res.download(
      resolvedFile,
      safeDownloadName(resume.fileName)
    );
  } catch (error) {
    console.error(
      "RESUME FILE SERVE ERROR:",
      error
    );

    res.status(500).json({
      message: "Server error",
    });
  }
};

const uploadResume = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        message: "Please select a resume file",
      });
    }

    const resume = await Resume.create({
      userId: req.user.id,
      fileName: req.file.originalname,
      filePath: req.file.path,
      fileType: req.file.mimetype,
      fileSize: req.file.size,
    });

    res.status(201).json({
      message: "Resume uploaded successfully",
      resume: {
        id: resume._id,
        fileName: resume.fileName,
        fileType: resume.fileType,
        fileSize: resume.fileSize,
        uploadedAt: resume.uploadedAt,
      },
    });
  } catch (error) {
    console.error("RESUME UPLOAD ERROR:", error);
    res.status(500).json({
      message: "Server error",
    });
  }
};


const getResume = async (req, res) => {
  try {
    const resume = await Resume.findOne({
      userId: req.user.id,
    }).sort({ createdAt: -1 });

    if (!resume) {
      return res.status(404).json({
        message: "No resume found",
      });
    }

    res.status(200).json({
      message: "Resume fetched successfully",
      resume: {
        id: resume._id,
        fileName: resume.fileName,
        fileType: resume.fileType,
        fileSize: resume.fileSize,
        uploadedAt: resume.uploadedAt,
      },
    });
  } catch (error) {
    console.error("RESUME FETCH ERROR:", error);
    res.status(500).json({
      message: "Server error",
    });
  }
};


// Internal: Python AI service posts analysis results here (serviceAuth, no user JWT)
const saveResumeAnalysis = async (
  req,
  res
) => {
  try {
    const payload = req.body || {};

    if (
      !payload.userId ||
      !mongoose.isValidObjectId(
        payload.userId
      )
    ) {
      return res.status(400).json({
        message:
          "A valid userId is required",
      });
    }

    if (
      !payload.analysis ||
      typeof payload.analysis !==
        "object" ||
      Array.isArray(payload.analysis)
    ) {
      return res.status(400).json({
        message: "analysis is required",
      });
    }

    const savedAnalysis =
      await ResumeAnalysis.create({
        userId: payload.userId,
        analysis: payload.analysis,
      });

    res.status(201).json({
      message:
        "Resume analysis saved successfully",
      analysis: savedAnalysis,
    });
  } catch (error) {
    console.error(
      "AI RESUME ANALYSIS SAVE ERROR:",
      error
    );

    res.status(500).json({
      message: "Server error",
    });
  }
};

const getResumeAnalyses = async (
  req,
  res
) => {
  try {
    const analyses =
      await ResumeAnalysis.find({
        userId: req.user.id,
      }).sort({ createdAt: -1 });

    res.status(200).json({
      message:
        "Resume analyses fetched successfully",
      analyses,
    });
  } catch (error) {
    console.error(
      "AI RESUME ANALYSES FETCH ERROR:",
      error
    );

    res.status(500).json({
      message: "Server error",
    });
  }
};

const stringArray = (value) => {
  if (!Array.isArray(value)) return [];

  return value
    .filter((item) => item !== null && item !== undefined)
    .map((item) => String(item).trim())
    .filter(Boolean)
    .slice(0, 10);
};

const normalizeAnalysis = (raw) => {
  const numericScore = Number(raw && raw.score);
  const score = Number.isFinite(numericScore)
    ? Math.max(0, Math.min(100, Math.round(numericScore)))
    : 0;

  return {
    score,
    profileType:
      String(
        (raw && raw.profileType) ||
          "Profile not specified"
      )
        .trim()
        .slice(0, 120),
    skills: stringArray(raw && raw.skills),
    projects: stringArray(raw && raw.projects),
    strengths: stringArray(raw && raw.strengths),
    improvements: stringArray(
      raw && raw.improvements
    ),
  };
};

const buildResumeParseWarnings = (resumeText) => {
  const text = String(resumeText || "");
  const warnings = [];
  const lower = text.toLowerCase();
  if (text.length < 900) {
    warnings.push(
      "Very little text was extracted. If your PDF is image-based or has heavy graphics, ATS may not read it well. Prefer a text-based PDF/DOCX."
    );
  }
  if (!/(experience|work history|employment)/i.test(text)) {
    warnings.push(
      "No clear ‘Experience’/‘Work History’ section heading detected in extracted text. Use standard headings so ATS can parse sections."
    );
  }
  if (!/(education|academic)/i.test(text)) {
    warnings.push(
      "No clear ‘Education’ section heading detected. Add a standard Education section."
    );
  }
  if (!/(skills|technical skills|competenc)/i.test(text)) {
    warnings.push(
      "No clear ‘Skills’ section heading detected. Add a dedicated Skills section with comma-separated keywords."
    );
  }
  if (!/(projects?|portfolio)/i.test(text) && /(project)/i.test(text) === false) {
    warnings.push(
      "No ‘Projects’ section heading detected. If you have projects, list them under a clear Projects heading."
    );
  }
  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const longLines = lines.filter((l) => l.length > 220).length;
  if (longLines >= 3) {
    warnings.push(
      "Several very long lines were found. Short bullets are easier for both humans and many parsers."
    );
  }
  if (/\|.*\|/.test(text) || /\t{2,}/.test(text)) {
    warnings.push(
      "Table-like or multi-column formatting hints detected (pipes/tabs). Simple single-column layout is safer for ATS."
    );
  }
  if (/[★●■◆▶►]/.test(text)) {
    warnings.push(
      "Some decorative symbols detected. Prefer plain hyphens (-) or simple bullets for better parsing."
    );
  }
  const digitCount = (text.match(/\d/g) || []).length;
  if (digitCount < 8) {
    warnings.push(
      "Few numbers detected. Add measurable impact (percentages, counts, time saved) in experience/projects where true."
    );
  }
  if (lower.includes("linkedin.com") === false && lower.includes("github.com") === false) {
    warnings.push(
      "No LinkedIn/GitHub links detected in text. Adding relevant links (if you have them) can help reviewers; keep URLs plain text."
    );
  }
  return warnings.slice(0, 8);
};

// User-facing AI review: reads the authenticated user's
// uploaded resume and stores real model output
const analyzeResumeWithAI = async (
  req,
  res
) => {
  try {
    const resume = await Resume.findOne({
      userId: req.user.id,
    }).sort({ createdAt: -1 });

    if (!resume) {
      return res.status(404).json({
        message:
          "No resume found. Upload a resume first.",
      });
    }

    const resumeText = await extractResumeText(
      resume
    );

    const rawAnalysis = await requestJson({
      messages: [
        {
          role: "system",
          content:
            "You are a strict resume reviewer. Return ONLY valid JSON, with no markdown and no explanation, using exactly these keys: score (number from 0 to 100), profileType (string), skills (array of strings), projects (array of strings), strengths (array of strings), improvements (array of strings). Base every field only on the provided resume text. Score the resume's clarity, skill coverage, project detail and measurable impact using the full 0-100 range; do not default to a low score. Keep each string under 120 characters. Return 3 to 8 items in each array.",
        },
        {
          role: "user",
          content: `Resume text:\n${resumeText}`,
        },
      ],
      maxTokens: 1200,
      temperature: 0.2,
    });

    const analysis = normalizeAnalysis(
      rawAnalysis
    );
    const parseWarnings = buildResumeParseWarnings(resumeText);
    analysis.parseWarnings = parseWarnings;

    const savedAnalysis =
      await ResumeAnalysis.create({
        userId: req.user.id,
        analysis,
      });

    res.status(201).json({
      message:
        "AI resume analysis completed",
      analysisId: savedAnalysis._id,
      analysis,
    });
  } catch (error) {
    if (
      error &&
      typeof error.statusCode === "number"
    ) {
      return res
        .status(error.statusCode)
        .json({ message: error.message });
    }

    console.error(
      "AI RESUME ANALYSIS ERROR:",
      error
    );

    res.status(500).json({
      message: "Server error",
    });
  }
};

module.exports = {
  uploadResume,
  getResume,
  getResumeFile,
  saveResumeAnalysis,
  getResumeAnalyses,
  analyzeResumeWithAI,
};