import { useEffect, useRef, useState } from "react";

import {
  AlertTriangle,
  ArrowRight,
  Download,
  Eye,
  FileText,
  FolderKanban,
  Info,
  PlayCircle,
  RefreshCw,
  RotateCcw,
  Shield,
  Sparkles,
  Target,
  TrendingUp,
  UploadCloud,
} from "lucide-react";

import { apiFetch } from "../utils/api";

function ResumeUpload({ user, setActivePage }) {
  const fileInputRef = useRef(null);

  const [resumeFile, setResumeFile] = useState(null);
  const [previewURL, setPreviewURL] = useState("");

  const [dragActive, setDragActive] = useState(false);

  const [error, setError] = useState("");

  const [savedResume, setSavedResume] = useState(null);

  const [uploading, setUploading] = useState(false);

  const [analyzing, setAnalyzing] = useState(false);
  const [progress, setProgress] = useState(0);

  const [analysis, setAnalysis] = useState(null);
  const [analysisTab, setAnalysisTab] =
    useState("improve");

  const storageKey = `talentVueResume_${user?.id}`;
  const historyKey = `talentVueResumeHistory_${user?.id}`;

  const [resumeVersions, setResumeVersions] = useState([]);
  const [jdText, setJdText] = useState("");

  const saveSnapshot = (analysisData, label) => {
    try {
      const raw = localStorage.getItem(historyKey);
      const list = raw ? JSON.parse(raw) : [];
      const entry = {
        id: Date.now(),
        label: label || "Snapshot",
        createdAt: new Date().toISOString(),
        analysis: analysisData,
      };
      const next = [entry, ...list].slice(0, 5);
      localStorage.setItem(historyKey, JSON.stringify(next));
      setResumeVersions(next);
    } catch {
      console.log("Unable to save resume snapshot.");
    }
  };

  const restoreSnapshot = (entry) => {
    if (!entry?.analysis) return;
    setAnalysis(entry.analysis);
    setSavedResume((previous) => {
      if (!previous) return previous;
      const metadata = {
        ...previous,
        status: "analyzed",
        analysis: entry.analysis,
        analysisSource: "ai",
      };
      localStorage.setItem(storageKey, JSON.stringify(metadata));
      return metadata;
    });
    setAnalysisTab("improve");
  };

  useEffect(() => {
    if (!user?.id) return;

    let cachedAnalysis = null;
    let cachedAnalysisSource = null;

    const savedData = localStorage.getItem(storageKey);

    if (savedData) {
      try {
        const parsedData = JSON.parse(savedData);

        setSavedResume(parsedData);

        cachedAnalysis = parsedData.analysis || null;
        cachedAnalysisSource =
          parsedData.analysisSource || null;

        if (
          parsedData.analysis &&
          cachedAnalysisSource === "ai"
        ) {
          setAnalysis(parsedData.analysis);
        }
      } catch {
        console.log("Unable to load saved resume.");
      }
    }

    try {
      const hist = localStorage.getItem(historyKey);
      if (hist) {
        setResumeVersions(JSON.parse(hist));
      } else {
        setResumeVersions([]);
      }
    } catch {
      setResumeVersions([]);
    }

    const loadResumeFromBackend = async () => {
      try {
        const { ok, data } = await apiFetch(
          "/api/resume"
        );

        if (
          !ok ||
          !data ||
          !data.resume
        ) {
          return;
        }

        const metadata = {
          id: data.resume.id,
          fileName: data.resume.fileName,
          fileSize: data.resume.fileSize,
          fileType: data.resume.fileType,
          filePath: data.resume.filePath ?? "",
          uploadedAt: data.resume.uploadedAt,
          status: "uploaded",
          analysis: cachedAnalysis,
          analysisSource: cachedAnalysisSource,
        };

        setSavedResume(metadata);

        localStorage.setItem(
          storageKey,
          JSON.stringify(metadata)
        );
      } catch {
        console.log(
          "Unable to fetch resume. Keeping locally cached resume metadata."
        );
      }
    };

    loadResumeFromBackend();
  }, [storageKey, historyKey, user?.id]);

  useEffect(() => {
    if (!user?.id) return;

    const loadLatestAnalysis = async () => {
      try {
        const { ok, data } = await apiFetch(
          "/api/resume/analysis"
        );

        if (
          !ok ||
          !data ||
          !Array.isArray(data.analyses) ||
          !data.analyses.length ||
          !data.analyses[0].analysis
        ) {
          return;
        }

        const latestAnalysis =
          data.analyses[0].analysis;

        setAnalysis(latestAnalysis);

        setSavedResume((previous) => {
          if (!previous) return previous;

          const metadata = {
            ...previous,
            status: "analyzed",
            analysis: latestAnalysis,
            analysisSource: "ai",
          };

          localStorage.setItem(
            storageKey,
            JSON.stringify(metadata)
          );

          return metadata;
        });
      } catch {
        console.log(
          "Unable to fetch saved AI resume analysis."
        );
      }
    };

    loadLatestAnalysis();
  }, [storageKey, user?.id]);

  useEffect(() => {
    if (!resumeFile) {
      setPreviewURL("");
      return;
    }

    const url = URL.createObjectURL(resumeFile);

    setPreviewURL(url);

    return () => {
      URL.revokeObjectURL(url);
    };
  }, [resumeFile]);

  const validateFile = (file) => {
    setError("");

    if (!file) {
      return false;
    }

    const isPDF =
      file.type === "application/pdf" ||
      file.name.toLowerCase().endsWith(".pdf");

    if (!isPDF) {
      setError("Only PDF resume files are allowed.");
      return false;
    }

    const maxSize = 5 * 1024 * 1024;

    if (file.size > maxSize) {
      setError("Resume size must be less than 5 MB.");
      return false;
    }

    return true;
  };

  const selectFile = async (file) => {
    if (!validateFile(file)) {
      return;
    }

    const token = localStorage.getItem("talentVueToken");

    if (!token) {
      setError("Your session has expired. Please login again.");
      return;
    }

    try {
      setUploading(true);
      setError("");
      setAnalysis(null);
      setProgress(0);

      const formData = new FormData();

      formData.append("resume", file);

      const { ok, data } = await apiFetch(
        "/api/resume/upload",
        {
          method: "POST",
          body: formData,
        }
      );

      if (!ok) {
        setError(
          data.message || "Resume upload failed."
        );
        return;
      }

      setResumeFile(file);

      const metadata = {
        id: data.resume.id,
        fileName: data.resume.fileName,
        fileSize: data.resume.fileSize,
        fileType: data.resume.fileType,
        filePath: data.resume.filePath,
        uploadedAt: data.resume.uploadedAt,
        status: "uploaded",
        analysis: null,
      };

      localStorage.setItem(
        storageKey,
        JSON.stringify(metadata)
      );

      setSavedResume(metadata);
    } catch (error) {
      console.log("Resume upload error:", error);

      setError(
        "Unable to upload resume. Please make sure the backend is running."
      );
    } finally {
      setUploading(false);
    }
  };

  const handleFileChange = (event) => {
    const file = event.target.files[0];

    selectFile(file);

    event.target.value = "";
  };

  const handleDragEnter = (event) => {
    event.preventDefault();
    event.stopPropagation();

    setDragActive(true);
  };

  const handleDragLeave = (event) => {
    event.preventDefault();
    event.stopPropagation();

    setDragActive(false);
  };

  const handleDragOver = (event) => {
    event.preventDefault();
    event.stopPropagation();

    setDragActive(true);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    event.stopPropagation();

    setDragActive(false);

    const file = event.dataTransfer.files[0];

    selectFile(file);
  };

  const handleBrowse = () => {
    fileInputRef.current?.click();
  };

  const handleRemove = () => {
    setResumeFile(null);
    setPreviewURL("");
    setSavedResume(null);
    setAnalysis(null);
    setProgress(0);
    setError("");

    localStorage.removeItem(storageKey);
  };

  const handleAnalyze = async () => {
    if (!savedResume) {
      setError("Please upload your resume first.");
      return;
    }

    setError("");
    setAnalyzing(true);
    setProgress(15);

    try {
      const { ok, data } = await apiFetch(
        "/api/resume/analyze",
        { method: "POST" }
      );

      if (!ok) {
        setError(
          data?.message ||
            "AI resume analysis failed."
        );
        return;
      }

      const prevAnalysis = analysis;
      if (prevAnalysis) {
        saveSnapshot(prevAnalysis, "Before analysis");
      }

      const metadata = {
        ...savedResume,
        analyzedAt: new Date().toISOString(),
        status: "analyzed",
        analysis: data.analysis,
        analysisSource: "ai",
      };

      localStorage.setItem(
        storageKey,
        JSON.stringify(metadata)
      );

      setSavedResume(metadata);
      setAnalysis(data.analysis);
      setProgress(100);
      saveSnapshot(data.analysis, "Latest analysis");
    } catch {
      setError(
        "Unable to reach the AI service. Please make sure the backend is running."
      );
    } finally {
      setAnalyzing(false);
    }
  };

  const formatFileSize = (bytes) => {
    if (!bytes) {
      return "0 KB";
    }

    const sizeInKB = bytes / 1024;

    if (sizeInKB < 1024) {
      return `${sizeInKB.toFixed(1)} KB`;
    }

    return `${(sizeInKB / 1024).toFixed(2)} MB`;
  };

  const formatUploadedAt = (value) => {
    if (!value) return "";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return "";
    }

    return date.toLocaleDateString(undefined, {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const hasResume = Boolean(
    resumeFile || savedResume
  );

  const skills = analysis?.skills || [];
  const projects = analysis?.projects || [];
  const strengths = analysis?.strengths || [];
  const improvements = analysis?.improvements || [];

  const score = Number(analysis?.score) || 0;
  const scoreGap = Math.max(0, 100 - score);

  const improvementItems = improvements.length
    ? improvements
    : [
        "Add clearer skill evidence and measurable project impact (numbers, scale, outcome).",
      ];
  const parseWarnings = Array.isArray(analysis?.parseWarnings)
    ? analysis.parseWarnings
    : [];

  const scoreLabel = !analysis
    ? "Analysis not started"
    : score >= 85
    ? "Strong foundation"
    : score >= 70
    ? "Almost interview-ready"
    : score >= 50
    ? "Good start, needs polish"
    : "Needs focused improvements";

  const parseabilityScore = Math.max(0, Math.min(100, Math.round(score * 0.95 + (skills.length >= 4 ? 5 : 0))));
  const structureScore = Math.max(0, Math.min(100, Math.round(score * 0.9 + (projects.length >= 1 ? 10 : 0))));
  const evidenceScore = Math.max(0, Math.min(100, Math.round(score * 0.85 + (strengths.length >= 2 ? 15 : 0))));

  const jdKeywords = (() => {
    const text = (jdText || "").toLowerCase();
    if (!text.trim()) return { matched: [], missing: [] };
    const tokens = Array.from(
      new Set(
        text
          .replace(/[^a-z0-9+#. ]/g, " ")
          .split(/\s+/)
          .filter((w) => w.length >= 3 && !["with", "and", "the", "for", "you", "are", "will", "have", "this", "that", "from"].includes(w))
      )
    ).slice(0, 40);
    const skillText = skills.map((s) => String(s).toLowerCase()).join(" ");
    const projectText = projects.map((p) => String(p).toLowerCase()).join(" ");
    const hay = `${skillText} ${projectText} ${(analysis?.profileType || "").toLowerCase()}`;
    const matched = tokens.filter((t) => hay.includes(t));
    const missing = tokens.filter((t) => !hay.includes(t)).slice(0, 12);
    return { matched, missing };
  })();

  const downloadTemplate = (type) => {
    const atsText = [
      "YOUR NAME",
      "City, Country | +91-XXXXXXXXXX | you@email.com | linkedin.com/in/you | github.com/you",
      "",
      "SUMMARY",
      "2-3 lines: role target + key skills + one measurable result if possible.",
      "",
      "SKILLS",
      "Category: Skill1, Skill2, Skill3",
      "Category: Skill4, Skill5",
      "",
      "PROJECTS",
      "Project Name | Tech Stack | Month Year - Month Year",
      "- Built ... resulting in ... (add numbers: users, %, time saved).",
      "- Implemented ... using ...; improved ... by ...",
      "",
      "EXPERIENCE (if any)",
      "Role | Company | Month Year - Month Year",
      "- Did X that led to Y (metric).",
      "",
      "EDUCATION",
      "Degree, College/University, Year",
      "",
      "CERTIFICATIONS (optional)",
      "- Name, Issuer, Year",
      "",
      "---",
      "ATS-SAFE TIPS: Single column, no tables/images/icons as graphics, standard headings above, use plain bullets (-), save as PDF with selectable text.",
    ].join("\n");
    const modernText = [
      "YOUR NAME",
      "📍 City | 📞 +91-XXXXXXXXXX | ✉ you@email.com | 🔗 linkedin.com/in/you | 💻 github.com/you",
      "",
      "SUMMARY",
      "2-3 lines focused on role + impact.",
      "",
      "SKILLS",
      "Core: ... | Tools: ... | Concepts: ...",
      "",
      "PROJECTS",
      "• Project Name (Tech) — short impact line with number if possible.",
      "• What you built, your role, result.",
      "",
      "EXPERIENCE",
      "• Role @ Company (Dates): action + result.",
      "",
      "EDUCATION",
      "• Degree, Institute, Year",
      "",
      "---",
      "NOTE: Emojis/icons can reduce parsing accuracy on some ATS. Use this style for human readers; for strict ATS portals prefer the ATS-Safe template.",
    ].join("\n");
    const content = type === "modern" ? modernText : atsText;
    const name = type === "modern" ? "resume-template-modern-text.txt" : "resume-template-ats-safe.txt";
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = name;
    a.click();
    URL.revokeObjectURL(url);
  };

  const scrollToScorePlan = () => {
    setAnalysisTab("improve");

    window.requestAnimationFrame(() => {
      document
        .getElementById("resume-score-plan")
        ?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
    });
  };

  const headerActionLabel = uploading
    ? "Uploading..."
    : analyzing
    ? "Analyzing..."
    : analysis
    ? "Start interview"
    : hasResume
    ? "Analyze resume"
    : "Upload resume";

  const handleHeaderAction = () => {
    if (analysis) {
      setActivePage("Start Interview");
      return;
    }

    if (hasResume) {
      handleAnalyze();
      return;
    }

    handleBrowse();
  };

  return (
    <div className="space-y-4">
      <section className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <div className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--tv-accent)]"></span>

            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--tv-muted)]">
              Resume workspace
            </p>
          </div>

          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[var(--tv-text)]">
            Make your resume interview-ready
          </h1>

          <p className="mt-2 text-sm leading-6 text-[var(--tv-muted)]">
            Upload once and TalentVue turns it into
            personalised questions, skill checks and
            practical next steps for your next round.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${
              analysis
                ? "bg-[var(--tv-success-soft)] text-[var(--tv-success)]"
                : hasResume
                ? "bg-[var(--tv-accent-soft)] text-[var(--tv-accent)]"
                : "bg-[var(--tv-surface-soft)] text-[var(--tv-muted)]"
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                analysis
                  ? "bg-[var(--tv-success)]"
                  : hasResume
                  ? "bg-[var(--tv-accent)]"
                  : "bg-[var(--tv-muted)]"
              }`}
            ></span>

            {analysis
              ? "Analysis ready"
              : hasResume
              ? "Resume uploaded"
              : "No resume yet"}
          </span>

          <button
            onClick={handleHeaderAction}
            disabled={uploading || analyzing}
            className="inline-flex items-center gap-2 rounded-lg bg-[var(--tv-accent-solid)] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[var(--tv-accent-solid-hover)] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {analysis ? (
              <PlayCircle size={16} />
            ) : hasResume ? (
              <Sparkles size={16} />
            ) : (
              <UploadCloud size={16} />
            )}

            {headerActionLabel}
          </button>
        </div>
      </section>

      {error && (
        <div className="rounded-xl border border-[var(--tv-danger)]/30 bg-[var(--tv-danger-soft)] px-4 py-3 text-sm leading-6 text-[var(--tv-danger)]">
          {error}
        </div>
      )}

      <section className="grid gap-4 xl:grid-cols-[minmax(0,1.35fr)_minmax(320px,0.65fr)]">
        <div className="space-y-4">
          <div className="rounded-2xl border border-[var(--tv-border)] bg-[var(--tv-surface)] p-4 sm:p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold text-[var(--tv-text)]">
                  Resume file
                </h2>

                <p className="mt-1 text-sm text-[var(--tv-muted)]">
                  PDF only, up to 5 MB. This is used
                  only for your interview preparation.
                </p>
              </div>

              {hasResume && (
                <span className="rounded-full bg-[var(--tv-surface-soft)] px-3 py-1 text-xs font-medium text-[var(--tv-muted)]">
                  {formatFileSize(
                    resumeFile?.size ||
                      savedResume?.fileSize
                  )}{" "}
                  · PDF
                </span>
              )}
            </div>

            {!resumeFile && !savedResume && (
              <div
                onDragEnter={handleDragEnter}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={handleBrowse}
                className={`mt-4 flex min-h-[190px] cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-5 py-6 text-center transition ${
                  dragActive
                    ? "border-[var(--tv-accent)] bg-[var(--tv-accent-soft)]"
                    : "border-[var(--tv-border)] bg-[var(--tv-surface-soft)] hover:border-[var(--tv-accent-border)]"
                }`}
              >
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--tv-accent-soft)] text-[var(--tv-accent)]">
                  <UploadCloud size={26} />
                </span>

                <h3 className="mt-4 text-lg font-semibold text-[var(--tv-text)]">
                  Drop your resume here
                </h3>

                <p className="mt-1.5 max-w-md text-sm leading-6 text-[var(--tv-muted)]">
                  We'll read your skills, projects and
                  experience to ask questions that
                  actually sound like you.
                </p>

                <button
                  type="button"
                  disabled={uploading}
                  onClick={(event) => {
                    event.stopPropagation();
                    handleBrowse();
                  }}
                  className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[var(--tv-accent-solid)] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[var(--tv-accent-solid-hover)] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <FileText size={16} />

                  {uploading
                    ? "Uploading..."
                    : "Choose PDF"}
                </button>

                <p className="mt-3 text-xs text-[var(--tv-muted)]">
                  Drag and drop works too
                </p>
              </div>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,application/pdf"
              onChange={handleFileChange}
              className="hidden"
            />

            {(resumeFile || savedResume) && (
              <div className="mt-5 space-y-5">
                <div className="flex flex-col gap-4 rounded-2xl border border-[var(--tv-accent-border)] bg-[var(--tv-accent-soft)] p-4 sm:flex-row sm:items-center">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[var(--tv-surface)] text-[var(--tv-danger)]">
                    <FileText size={22} />
                  </span>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-[var(--tv-text)]">
                      {resumeFile?.name ||
                        savedResume?.fileName}
                    </p>

                    <p className="mt-1 text-xs text-[var(--tv-muted)]">
                      {formatFileSize(
                        resumeFile?.size ||
                          savedResume?.fileSize
                      )}

                      {savedResume?.uploadedAt &&
                        ` · Uploaded ${formatUploadedAt(
                          savedResume.uploadedAt
                        )}`}
                    </p>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={handleBrowse}
                      disabled={uploading}
                      className="rounded-lg border border-[var(--tv-border)] bg-[var(--tv-surface)] px-3 py-2 text-xs font-semibold text-[var(--tv-muted)] transition hover:border-[var(--tv-accent-border)] hover:text-[var(--tv-accent)] disabled:opacity-60"
                    >
                      Change
                    </button>

                    <button
                      onClick={handleRemove}
                      disabled={uploading}
                      className="rounded-lg border border-[var(--tv-danger)]/30 bg-[var(--tv-surface)] px-3 py-2 text-xs font-semibold text-[var(--tv-danger)] transition hover:bg-[var(--tv-danger-soft)] disabled:opacity-60"
                    >
                      Remove
                    </button>
                  </div>
                </div>

                {uploading && (
                  <div className="flex items-center gap-3 rounded-xl bg-[var(--tv-accent-soft)] px-4 py-3 text-sm text-[var(--tv-accent)]">
                    <RefreshCw
                      size={16}
                      className="animate-spin"
                    />
                    Uploading your resume...
                  </div>
                )}

                <div className="flex flex-col gap-4 border-t border-[var(--tv-border)] pt-5 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-sm font-semibold text-[var(--tv-text)]">
                      {analysis
                        ? "Analysis complete"
                        : "Ready for analysis"}
                    </p>

                    <p className="mt-1 text-sm leading-6 text-[var(--tv-muted)]">
                      {analysis
                        ? "Run it again after updating your resume."
                        : "Extract skills, projects and the strongest interview topics."}
                    </p>
                  </div>

                  <button
                    onClick={handleAnalyze}
                    disabled={analyzing || uploading}
                    className={`inline-flex items-center justify-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold text-white transition ${
                      analyzing || uploading
                        ? "cursor-not-allowed bg-[var(--tv-accent-solid)] opacity-60"
                        : "bg-[var(--tv-accent-solid)] hover:bg-[var(--tv-accent-solid-hover)]"
                    }`}
                  >
                    {analysis ? (
                      <RefreshCw size={16} />
                    ) : (
                      <Sparkles size={16} />
                    )}

                    {analyzing
                      ? "Analyzing..."
                      : analysis
                      ? "Analyze again"
                      : "Analyze resume"}
                  </button>
                </div>

                {analyzing && (
                  <div className="rounded-xl bg-[var(--tv-surface-soft)] p-4">
                    <div className="flex justify-between text-sm">
                      <span className="font-semibold text-[var(--tv-text)]">
                        Reading your resume
                      </span>

                      <span className="font-semibold text-[var(--tv-accent)]">
                        {progress}%
                      </span>
                    </div>

                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-[var(--tv-surface-strong)]">
                      <div
                        className="h-full rounded-full bg-[var(--tv-accent-solid)] transition-all duration-300"
                        style={{
                          width: `${progress}%`,
                        }}
                      ></div>
                    </div>

                    <p className="mt-2 text-xs text-[var(--tv-muted)]">
                      Finding skills, projects and
                      improvement areas.
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>

          {previewURL && (
            <details className="overflow-hidden rounded-2xl border border-[var(--tv-border)] bg-[var(--tv-surface)]">
              <summary className="flex cursor-pointer list-none items-center justify-between px-5 py-4">
                <span className="flex items-center gap-2 text-sm font-semibold text-[var(--tv-text)]">
                  <Eye size={16} />
                  Preview resume
                </span>

                <span className="text-xs font-medium text-[var(--tv-muted)]">
                  Open / close
                </span>
              </summary>

              <div className="h-[440px] border-t border-[var(--tv-border)] bg-[var(--tv-surface-soft)] sm:h-[560px]">
                <iframe
                  src={previewURL}
                  title="Resume Preview"
                  className="h-full w-full"
                ></iframe>
              </div>
            </details>
          )}
        </div>

        <aside>
          {analysis ? (
            <div className="rounded-2xl border border-[var(--tv-border)] bg-[var(--tv-surface)] p-4 sm:p-5">
              <div className="flex items-center justify-between gap-3">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--tv-muted)]">
                  Resume score
                </p>

                <span className="rounded-full bg-[var(--tv-success-soft)] px-2.5 py-1 text-xs font-semibold text-[var(--tv-success)]">
                  AI reviewed
                </span>
              </div>

              <div className="mt-4 flex items-center gap-4">
                <div
                  className="relative flex h-24 w-24 shrink-0 items-center justify-center rounded-full"
                  style={{
                    background: `conic-gradient(var(--tv-accent-solid) ${
                      score * 3.6
                    }deg, var(--tv-surface-strong) 0)`,
                  }}
                >
                  <div className="flex h-[72px] w-[72px] flex-col items-center justify-center rounded-full bg-[var(--tv-surface)]">
                    <span className="text-2xl font-semibold leading-none text-[var(--tv-text)]">
                      {score}
                    </span>

                    <span className="mt-1 text-[10px] font-medium text-[var(--tv-muted)]">
                      out of 100
                    </span>
                  </div>
                </div>

                <div className="min-w-0 flex-1">
                  <span
                    className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                      score >= 85
                        ? "bg-[var(--tv-success-soft)] text-[var(--tv-success)]"
                        : score >= 70
                        ? "bg-[var(--tv-accent-soft)] text-[var(--tv-accent)]"
                        : "bg-[var(--tv-warning-soft)] text-[var(--tv-warning)]"
                    }`}
                  >
                    {scoreLabel}
                  </span>

                  <p className="mt-2.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--tv-muted)]">
                    Detected profile
                  </p>

                  <p className="mt-1 text-sm font-semibold leading-5 text-[var(--tv-text)]">
                    {analysis.profileType}
                  </p>
                </div>
              </div>

              <div className="mt-4 rounded-xl border border-[var(--tv-accent-border)] bg-[var(--tv-accent-soft)] p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-[var(--tv-accent)]">
                    {scoreGap > 0
                      ? `${scoreGap} points left`
                      : "Perfect score"}
                  </p>

                  {scoreGap > 0 && (
                    <span className="rounded-full bg-[var(--tv-surface)] px-2 py-0.5 text-[10px] font-semibold text-[var(--tv-accent)]">
                      Target 100
                    </span>
                  )}
                </div>

                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[var(--tv-surface)]">
                  <div
                    className="h-full rounded-full bg-[var(--tv-accent-solid)]"
                    style={{
                      width: `${score}%`,
                    }}
                  ></div>
                </div>

                <button
                  onClick={
                    scoreGap > 0
                      ? scrollToScorePlan
                      : () =>
                          setActivePage(
                            "Start Interview"
                          )
                  }
                  className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[var(--tv-accent-solid)] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[var(--tv-accent-solid-hover)]"
                >
                  {scoreGap > 0 ? (
                    <Target size={16} />
                  ) : (
                    <PlayCircle size={16} />
                  )}

                  {scoreGap > 0
                    ? "Review fixes"
                    : "Start interview"}
                </button>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-[var(--tv-border)] bg-[var(--tv-surface)] p-4 sm:p-5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--tv-muted)]">
                What you unlock
              </p>

              <h2 className="mt-2 text-xl font-semibold tracking-tight text-[var(--tv-text)]">
                More than a score
              </h2>

              <p className="mt-2 text-sm leading-6 text-[var(--tv-muted)]">
                Your resume becomes the context behind
                every question, so practice feels closer
                to a real interview.
              </p>

              <div className="mt-5 space-y-4">
                <BenefitRow
                  icon={Target}
                  title="Personalised questions"
                  text="Built from your own skills, projects and experience."
                />

                <BenefitRow
                  icon={TrendingUp}
                  title="Clear improvement areas"
                  text="See what is working and what to fix first."
                />

                <BenefitRow
                  icon={Sparkles}
                  title="Better interview context"
                  text="Project-defence and follow-up questions that match your resume."
                />
              </div>

              <button
                onClick={
                  hasResume ? handleAnalyze : handleBrowse
                }
                disabled={analyzing || uploading}
                className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[var(--tv-accent-solid)] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[var(--tv-accent-solid-hover)] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {hasResume ? (
                  <Sparkles size={16} />
                ) : (
                  <UploadCloud size={16} />
                )}

                {uploading
                  ? "Uploading..."
                  : analyzing
                  ? "Analyzing..."
                  : hasResume
                  ? "Analyze resume"
                  : "Upload resume"}
              </button>
            </div>
          )}
        </aside>
      </section>

      {analysis && (
        <>
          <section className="rounded-2xl border border-[var(--tv-warning)]/30 bg-[var(--tv-warning-soft)] p-4 sm:p-5">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--tv-surface)] text-[var(--tv-warning)]">
                <Info size={19} />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[var(--tv-text)]">
                  About ATS scores (read this once)
                </p>
                <p className="mt-1 text-sm leading-6 text-[var(--tv-muted)]">
                  Different websites use different parsers and rules, so scores will vary. There is no single &quot;100% guaranteed&quot; number. Aim for: simple single-column layout, standard headings, plain text (selectable PDF/DOCX), keywords that match the role/job description, and measurable bullets (numbers/outcomes). Icons/emojis and photos can hurt parsing on some ATS — use them only if you understand the trade-off.
                </p>
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-[var(--tv-border)] bg-[var(--tv-surface)] p-2.5 sm:p-3">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div className="px-1">
                <p className="text-sm font-semibold text-[var(--tv-text)]">
                  Resume report
                </p>

                <p className="text-xs text-[var(--tv-muted)]">
                  Action plan, evidence, strengths, templates, and history.
                </p>
              </div>

              <div className="flex flex-wrap gap-1 rounded-xl bg-[var(--tv-surface-soft)] p-1">
                {[
                  {
                    id: "improve",
                    label:
                      scoreGap > 0
                        ? `Improve (+${scoreGap})`
                        : "Score",
                  },
                  { id: "evidence", label: `Skills & projects (${skills.length + projects.length})` },
                  { id: "strengths", label: `What works (${strengths.length})` },
                  { id: "templates", label: "Templates" },
                  { id: "history", label: `History (${resumeVersions.length})` },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setAnalysisTab(tab.id)}
                    className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                      analysisTab === tab.id
                        ? "bg-[var(--tv-surface)] text-[var(--tv-accent)] shadow-sm"
                        : "text-[var(--tv-muted)] hover:text-[var(--tv-text)]"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>
          </section>

          {analysisTab === "improve" && (
            <div className="space-y-4">
              <section className="rounded-2xl border border-[var(--tv-border)] bg-[var(--tv-surface)] p-4 sm:p-5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--tv-muted)]">
                  Score breakdown (internal checks)
                </p>
                <p className="mt-1 text-sm leading-6 text-[var(--tv-muted)]">
                  These are rough indicators from your analyzed content, not a promise from any external ATS site. External scorers differ.
                </p>
                <div className="mt-4 grid gap-4 md:grid-cols-3">
                  {[
                    { label: "Parseability & clarity", value: parseabilityScore, hint: "Simple structure, readable text, standard sections help." },
                    { label: "Structure & sections", value: structureScore, hint: "Skills/projects/experience signals detected in analysis." },
                    { label: "Evidence & impact", value: evidenceScore, hint: "Strengths and measurable language improve this." },
                  ].map((item) => (
                    <div key={item.label} className="rounded-xl border border-[var(--tv-border)] bg-[var(--tv-surface-soft)] p-4">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-semibold text-[var(--tv-text)]">{item.label}</p>
                        <span className="text-sm font-semibold text-[var(--tv-accent)]">{item.value}%</span>
                      </div>
                      <div className="mt-2 h-2 overflow-hidden rounded-full bg-[var(--tv-surface-strong)]">
                        <div className="h-full rounded-full bg-[var(--tv-accent-solid)]" style={{ width: `${item.value}%` }} />
                      </div>
                      <p className="mt-2 text-xs leading-5 text-[var(--tv-muted)]">{item.hint}</p>
                    </div>
                  ))}
                </div>
              </section>

              <section className="rounded-2xl border border-[var(--tv-border)] bg-[var(--tv-surface)] p-4 sm:p-5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--tv-muted)]">
                  Match against a job description (optional)
                </p>
                <p className="mt-2 text-sm leading-6 text-[var(--tv-muted)]">
                  Paste the JD text below to see rough keyword gaps (based on skills/projects/profile found in your resume). Add missing terms naturally — do not keyword-stuff.
                </p>
                <textarea
                  value={jdText}
                  onChange={(e) => setJdText(e.target.value)}
                  placeholder="Paste job description here..."
                  className="mt-3 min-h-[120px] w-full rounded-xl border border-[var(--tv-border)] bg-[var(--tv-surface-soft)] p-3 text-sm text-[var(--tv-text)] outline-none focus:border-[var(--tv-accent-border)]"
                />
                {jdText.trim() && (
                  <div className="mt-4 grid gap-4 md:grid-cols-2">
                    <div className="rounded-xl border border-[var(--tv-border)] bg-[var(--tv-surface-soft)] p-4">
                      <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--tv-success)]">Likely matched terms</p>
                      <p className="mt-2 text-sm text-[var(--tv-text)]">{jdKeywords.matched.length ? jdKeywords.matched.slice(0, 20).join(", ") : "None detected from pasted text yet."}</p>
                    </div>
                    <div className="rounded-xl border border-[var(--tv-border)] bg-[var(--tv-surface-soft)] p-4">
                      <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--tv-warning)]">Consider adding (if true for you)</p>
                      <p className="mt-2 text-sm text-[var(--tv-text)]">{jdKeywords.missing.length ? jdKeywords.missing.join(", ") : "No obvious gaps from the quick scan, or JD is very short."}</p>
                    </div>
                  </div>
                )}
              </section>

              {parseWarnings.length > 0 && (
                <section className="rounded-2xl border border-[var(--tv-border)] bg-[var(--tv-surface-soft)] p-4 sm:p-5">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--tv-warning)]">
                    ATS parse checks (from extracted text)
                  </p>
                  <p className="mt-1 text-sm leading-6 text-[var(--tv-muted)]">
                    These are automatic hints from what we could read from your file. Fixing layout/headings often helps more than chasing a single site&apos;s score.
                  </p>
                  <ul className="mt-4 space-y-2">
                    {parseWarnings.map((w, i) => (
                      <li key={`${w}-${i}`} className="flex gap-2 text-sm leading-6 text-[var(--tv-text)]">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--tv-warning)]" />
                        {w}
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {scoreGap > 0 ? (
            <section
              id="resume-score-plan"
              className="rounded-2xl border border-[var(--tv-border)] bg-[var(--tv-surface)] p-4 sm:p-5"
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="max-w-2xl">
                  <div className="flex items-center gap-2.5">
                    <AlertTriangle
                      size={18}
                      className="text-[var(--tv-warning)]"
                    />

                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--tv-warning)]">
                      Score improvement plan
                    </p>
                  </div>

                  <h2 className="mt-2 text-xl font-semibold tracking-tight text-[var(--tv-text)]">
                    Why your score is {score}/100
                  </h2>

                  <p className="mt-2 text-sm leading-6 text-[var(--tv-muted)]">
                    Focus on fixes below, then upload the updated PDF and analyze again. Small, honest edits (metrics, clearer bullets, role keywords) help more than design tricks.
                  </p>
                </div>

                <div className="w-fit rounded-xl border border-[var(--tv-accent-border)] bg-[var(--tv-accent-soft)] px-4 py-3 text-center">
                  <p className="text-2xl font-semibold text-[var(--tv-accent)]">
                    +{scoreGap}
                  </p>

                  <p className="text-xs text-[var(--tv-muted)]">
                    points to gain (internal)
                  </p>
                </div>
              </div>

              <div className="mt-5">
                <div className="h-2 overflow-hidden rounded-full bg-[var(--tv-surface-strong)]">
                  <div
                    className="h-full rounded-full bg-[var(--tv-accent-solid)]"
                    style={{
                      width: `${score}%`,
                    }}
                  ></div>
                </div>

                <div className="mt-2 flex justify-between text-xs text-[var(--tv-muted)]">
                  <span>Current {score}</span>
                  <span>Target 100</span>
                </div>
              </div>

              <div className="mt-5 grid gap-3 md:grid-cols-2">
                {improvementItems.map(
                  (improvement, index) => (
                    <div
                      key={`${improvement}-${index}`}
                      className="flex gap-3 rounded-xl border border-[var(--tv-border)] bg-[var(--tv-surface-soft)] p-4"
                    >
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[var(--tv-warning-soft)] text-xs font-bold text-[var(--tv-warning)]">
                        {index + 1}
                      </span>

                      <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--tv-warning)]">
                          What to fix
                        </p>

                        <p className="mt-1 text-sm leading-6 text-[var(--tv-text)]">
                          {improvement}
                        </p>
                        <p className="mt-2 text-xs leading-5 text-[var(--tv-muted)]">
                          <span className="font-semibold text-[var(--tv-text)]">Tip:</span> rewrite this as a short bullet with a number or outcome (e.g. “improved X by 20%”, “served N users”, “reduced time by Y minutes”). Keep it honest.
                        </p>
                      </div>
                    </div>
                  )
                )}
              </div>

              <div className="mt-5 flex flex-col gap-4 rounded-xl border border-[var(--tv-accent-border)] bg-[var(--tv-accent-soft)] p-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-semibold text-[var(--tv-text)]">
                    How to improve the score
                  </p>

                  <p className="mt-1 text-sm leading-6 text-[var(--tv-muted)]">
                    Edit your resume in a doc editor (or use our ATS-safe template), export a selectable PDF, upload it, then re-analyze. If you want, tell the AI assistant what to change and apply carefully — use History below to remember snapshots.
                  </p>
                </div>

                <div className="flex flex-col gap-2 sm:flex-row">
                  <button
                    onClick={handleBrowse}
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-[var(--tv-accent-solid)] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[var(--tv-accent-solid-hover)]"
                  >
                    <UploadCloud size={16} />
                    Upload updated resume
                  </button>

                  <button
                    onClick={handleAnalyze}
                    disabled={analyzing || uploading}
                    className="inline-flex items-center justify-center gap-2 rounded-lg border border-[var(--tv-border)] bg-[var(--tv-surface)] px-4 py-2.5 text-sm font-semibold text-[var(--tv-muted)] transition hover:border-[var(--tv-accent-border)] hover:text-[var(--tv-accent)] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <RefreshCw size={16} />
                    Re-analyze
                  </button>
                </div>
              </div>
            </section>
          ) : (
            <section className="rounded-2xl border border-[var(--tv-border)] bg-[var(--tv-success-soft)] p-4 sm:p-5">
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--tv-surface)] text-[var(--tv-success)]">
                  <TrendingUp size={19} />
                </span>

                <div>
                  <h2 className="text-lg font-semibold text-[var(--tv-text)]">
                    Strong score. Keep it current.
                  </h2>

                  <p className="mt-1 text-sm leading-6 text-[var(--tv-muted)]">
                    Your internal score is {score}/100. Re-upload and analyze after meaningful changes. Remember: external ATS sites may score differently.
                  </p>
                </div>
              </div>
            </section>
          )}
            </div>
          )}

          {analysisTab === "templates" && (
            <section className="rounded-2xl border border-[var(--tv-border)] bg-[var(--tv-surface)] p-4 sm:p-5">
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--tv-accent-soft)] text-[var(--tv-accent)]">
                  <FileText size={19} />
                </span>
                <div className="min-w-0">
                  <h2 className="text-base font-semibold text-[var(--tv-text)]">ATS-friendly templates (download)</h2>
                  <p className="mt-1 text-sm leading-6 text-[var(--tv-muted)]">
                    These are text templates you can copy into Google Docs/Word, then export as a selectable PDF. Avoid images, text-in-images, multi-column tables, and heavy graphics for best parsing.
                  </p>
                </div>
              </div>
              <div className="mt-5 grid gap-4 md:grid-cols-2">
                <div className="rounded-xl border border-[var(--tv-border)] bg-[var(--tv-surface-soft)] p-4">
                  <div className="flex items-center gap-2">
                    <Shield size={18} className="text-[var(--tv-success)]" />
                    <p className="text-sm font-semibold text-[var(--tv-text)]">ATS-Safe (recommended)</p>
                  </div>
                  <p className="mt-2 text-sm leading-6 text-[var(--tv-muted)]">Single column, standard headings, no icons/photos/graphics. Best chance to parse cleanly across tools.</p>
                  <button onClick={() => downloadTemplate("ats")} className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[var(--tv-accent-solid)] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[var(--tv-accent-solid-hover)]">
                    <Download size={16} /> Download ATS-Safe template
                  </button>
                </div>
                <div className="rounded-xl border border-[var(--tv-border)] bg-[var(--tv-surface-soft)] p-4">
                  <div className="flex items-center gap-2">
                    <Sparkles size={18} className="text-[var(--tv-accent)]" />
                    <p className="text-sm font-semibold text-[var(--tv-text)]">Modern (text icons)</p>
                  </div>
                  <p className="mt-2 text-sm leading-6 text-[var(--tv-muted)]">Uses Unicode symbols (📞 ✉ etc.). Looks nicer to humans but may parse worse on some ATS — test if a portal matters.</p>
                  <button onClick={() => downloadTemplate("modern")} className="mt-4 inline-flex items-center gap-2 rounded-lg border border-[var(--tv-border)] bg-[var(--tv-surface)] px-4 py-2.5 text-sm font-semibold text-[var(--tv-text)] hover:border-[var(--tv-accent-border)]">
                    <Download size={16} /> Download Modern template
                  </button>
                </div>
              </div>
              <div className="mt-5 rounded-xl border border-[var(--tv-border)] bg-[var(--tv-surface-soft)] p-4 text-sm leading-6 text-[var(--tv-muted)]">
                <p className="font-semibold text-[var(--tv-text)]">Photo?</p>
                <p className="mt-1">For most software/tech roles, no photo is safer. Some design roles expect it — if you add a photo, keep layout simple and test parsing.</p>
              </div>
            </section>
          )}

          {analysisTab === "history" && (
            <section className="rounded-2xl border border-[var(--tv-border)] bg-[var(--tv-surface)] p-4 sm:p-5">
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--tv-accent-soft)] text-[var(--tv-accent)]">
                  <RotateCcw size={19} />
                </span>
                <div>
                  <h2 className="text-base font-semibold text-[var(--tv-text)]">Analysis history (this device)</h2>
                  <p className="mt-1 text-sm leading-6 text-[var(--tv-muted)]">
                    Snapshots saved when you run analysis. Restoring loads that score/fixes into view (your PDF file unchanged — re-upload if you edited the file).
                  </p>
                </div>
              </div>
              {resumeVersions.length === 0 ? (
                <p className="mt-4 text-sm text-[var(--tv-muted)]">No snapshots yet. Run &quot;Analyze resume&quot; to create one.</p>
              ) : (
                <ul className="mt-4 space-y-2">
                  {resumeVersions.map((entry) => (
                    <li key={entry.id} className="flex flex-col gap-2 rounded-xl border border-[var(--tv-border)] bg-[var(--tv-surface-soft)] p-4 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <p className="text-sm font-semibold text-[var(--tv-text)]">{entry.label || "Snapshot"}</p>
                        <p className="text-xs text-[var(--tv-muted)]">{entry.createdAt ? new Date(entry.createdAt).toLocaleString() : ""} {entry.analysis?.score != null ? `· Score ${entry.analysis.score}` : ""}</p>
                      </div>
                      <button onClick={() => restoreSnapshot(entry)} className="inline-flex items-center justify-center gap-2 rounded-lg border border-[var(--tv-border)] bg-[var(--tv-surface)] px-4 py-2 text-sm font-semibold text-[var(--tv-text)] hover:border-[var(--tv-accent-border)]">
                        <RotateCcw size={15} /> Restore
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}

          {analysisTab === "evidence" && (
            <section className="grid gap-4 lg:grid-cols-2">
            <div className="rounded-2xl border border-[var(--tv-border)] bg-[var(--tv-surface)] p-4 sm:p-5">
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--tv-accent-soft)] text-[var(--tv-accent)]">
                  <Target size={19} />
                </span>

                <div>
                  <h2 className="text-base font-semibold text-[var(--tv-text)]">
                    Skills interviewers will probe
                  </h2>

                  <p className="mt-1 text-sm leading-6 text-[var(--tv-muted)]">
                    Expect deeper questions on these
                    areas.
                  </p>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap gap-2">
                {skills.map((skill) => (
                  <span
                    key={skill}
                    className="rounded-full bg-[var(--tv-accent-soft)] px-3 py-1.5 text-xs font-semibold text-[var(--tv-accent)]"
                  >
                    {skill}
                  </span>
                ))}
              </div>

              {skills.length > 0 && (
                <div className="mt-5 border-t border-[var(--tv-border)] pt-4">
                  <p className="text-xs font-semibold text-[var(--tv-text)]">
                    Prepare a short example for:
                  </p>

                  <p className="mt-1 text-sm leading-6 text-[var(--tv-muted)]">
                    {skills.slice(0, 3).join(", ")}
                  </p>
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-[var(--tv-border)] bg-[var(--tv-surface)] p-4 sm:p-5">
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--tv-accent-soft)] text-[var(--tv-accent)]">
                  <FolderKanban size={19} />
                </span>

                <div>
                  <h2 className="text-base font-semibold text-[var(--tv-text)]">
                    Projects that give you an edge
                  </h2>

                  <p className="mt-1 text-sm leading-6 text-[var(--tv-muted)]">
                    Be ready to explain decisions,
                    tradeoffs and impact.
                  </p>
                </div>
              </div>

              <div className="mt-5 space-y-2">
                {projects.map((project, index) => (
                  <div
                    key={`${project}-${index}`}
                    className="flex items-center gap-3 rounded-xl bg-[var(--tv-surface-soft)] px-3.5 py-3"
                  >
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[var(--tv-accent-soft)] text-xs font-bold text-[var(--tv-accent)]">
                      {index + 1}
                    </span>

                    <p className="text-sm font-medium text-[var(--tv-text)]">
                      {project}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>
          )}

          {analysisTab === "strengths" && (
          <section className="rounded-2xl border border-[var(--tv-border)] bg-[var(--tv-success-soft)] p-4 sm:p-5">
            <div className="flex items-center gap-2.5">
              <TrendingUp
                size={18}
                className="text-[var(--tv-success)]"
              />

              <h2 className="text-base font-semibold text-[var(--tv-success)]">
                What is working
              </h2>
            </div>

            <div className="mt-4 grid gap-3 md:grid-cols-2">
              {strengths.map(
                (strength, index) => (
                  <div
                    key={`${strength}-${index}`}
                    className="flex gap-3 rounded-xl bg-[var(--tv-surface)] px-4 py-3"
                  >
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--tv-success)]"></span>

                    <p className="text-sm leading-6 text-[var(--tv-text)]">
                      {strength}
                    </p>
                  </div>
                )
              )}
            </div>
          </section>
          )}

          <section className="flex flex-col gap-4 rounded-2xl border border-[var(--tv-border)] bg-[var(--tv-surface)] p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
            <div>
              <p className="text-base font-semibold text-[var(--tv-text)]">
                Turn this resume into practice
              </p>

              <p className="mt-1 text-sm leading-6 text-[var(--tv-muted)]">
                Add project evidence for deeper
                questions, or start a mock interview
                with this context now.
              </p>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row">
              <button
                onClick={() => setActivePage("Projects")}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-[var(--tv-border)] px-4 py-2.5 text-sm font-semibold text-[var(--tv-muted)] transition hover:border-[var(--tv-accent-border)] hover:text-[var(--tv-accent)]"
              >
                <FolderKanban size={16} />
                Add project
              </button>

              <button
                onClick={() =>
                  setActivePage("Start Interview")
                }
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-[var(--tv-accent-solid)] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[var(--tv-accent-solid-hover)]"
              >
                <PlayCircle size={16} />
                Start interview
                <ArrowRight size={16} />
              </button>
            </div>
          </section>
        </>
      )}
    </div>
  );
}

function BenefitRow({ icon: Icon, title, text }) {
  return (
    <div className="flex gap-3">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--tv-accent-soft)] text-[var(--tv-accent)]">
        <Icon size={17} />
      </span>

      <div>
        <p className="text-sm font-semibold text-[var(--tv-text)]">
          {title}
        </p>

        <p className="mt-0.5 text-sm leading-5 text-[var(--tv-muted)]">
          {text}
        </p>
      </div>
    </div>
  );
}

export default ResumeUpload;
