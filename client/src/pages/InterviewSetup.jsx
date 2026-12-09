import { useEffect, useMemo, useRef, useState } from "react";

import {
  ArrowLeft,
  Check,
  FileText,
  FolderKanban,
  Play,
  Sparkles,
} from "lucide-react";

import { getAppSettings } from "../utils/appSettings";

const TECHNOLOGY_ROLES = [
  "Software Engineer",
  "Frontend Developer",
  "Backend Developer",
  "Full Stack Developer",
  "Java Developer",
  "Python Developer",
  "JavaScript Developer",
  "React Developer",
  "Node.js Developer",
  "Angular Developer",
  "Vue.js Developer",
  ".NET Developer",
  "PHP Developer",
  "Ruby Developer",
  "Go Developer",
  "Rust Developer",
  "C++ Developer",
  "Embedded Systems Engineer",
  "Mobile App Developer",
  "Android Developer",
  "iOS Developer",
  "Flutter Developer",
  "React Native Developer",
  "DevOps Engineer",
  "Site Reliability Engineer",
  "Cloud Engineer",
  "AWS Engineer",
  "Azure Engineer",
  "QA Engineer",
  "Manual Tester",
  "Automation Tester",
  "SDET",
  "Data Analyst",
  "Data Scientist",
  "Data Engineer",
  "Machine Learning Engineer",
  "AI Engineer",
  "NLP Engineer",
  "Computer Vision Engineer",
  "Business Intelligence Developer",
  "Database Administrator",
  "SQL Developer",
  "Big Data Engineer",
  "Hadoop Developer",
  "Spark Developer",
  "Cybersecurity Analyst",
  "Security Engineer",
  "Penetration Tester",
  "Ethical Hacker",
  "Network Engineer",
  "System Administrator",
  "Blockchain Developer",
  "Web3 Developer",
  "Smart Contract Developer",
  "UI/UX Designer",
  "Product Designer",
  "Product Manager",
  "Project Manager",
  "Scrum Master",
  "Business Analyst",
  "Technical Support Engineer",
  "IT Support Specialist",
  "Salesforce Developer",
  "SAP Developer",
  "ERP Consultant",
];

const ENGINEERING_ROLES = [
  "Civil Engineer",
  "Structural Engineer",
  "Mechanical Engineer",
  "Electrical Engineer",
  "Electronics Engineer",
  "Chemical Engineer",
  "Petroleum Engineer",
  "Mining Engineer",
  "Marine Engineer",
  "Aeronautical Engineer",
  "Automobile Engineer",
  "Production Engineer",
  "Industrial Engineer",
  "Quality Engineer",
  "Safety Officer",
  "Environmental Engineer",
  "PWD Engineer",
  "Municipal Engineer",
  "Railway Engineer",
  "Surveyor",
  "Quantity Surveyor",
  "Town Planner",
  "Architect",
  "Interior Designer",
];

const COMMERCE_ROLES = [
  "Accountant",
  "Chartered Accountant",
  "Cost Accountant",
  "Auditor",
  "Internal Auditor",
  "Tax Consultant",
  "GST Consultant",
  "Financial Analyst",
  "Finance Manager",
  "Banking Officer",
  "Bank PO",
  "Bank Clerk",
  "RBI Officer",
  "Insurance Officer",
  "Insurance Agent",
  "Stock Broker",
  "Equity Research Analyst",
  "Investment Banker",
  "Mutual Fund Advisor",
  "Wealth Manager",
  "Loan Officer",
  "Credit Analyst",
  "Accounts Executive",
  "Bookkeeper",
  "Payroll Executive",
  "Business Development Executive",
  "Sales Executive",
  "Marketing Executive",
  "Operations Executive",
  "Supply Chain Executive",
  "Procurement Executive",
  "Purchase Officer",
  "Logistics Executive",
  "Inventory Manager",
  "E-commerce Manager",
  "Company Secretary",
  "Entrepreneur",
  "Startup Founder",
];

const HR_ROLES = [
  "HR Executive",
  "HR Manager",
  "Recruiter",
  "Talent Acquisition Executive",
  "Employee Relations Executive",
  "Training and Development Executive",
  "Administration Officer",
  "Office Manager",
  "Front Office Executive",
  "Customer Support Executive",
  "Customer Success Manager",
];

const ARTS_ROLES = [
  "Teacher",
  "Primary School Teacher",
  "Secondary School Teacher",
  "College Professor",
  "Lecturer",
  "Education Coordinator",
  "Principal",
  "Vice Principal",
  "School Counselor",
  "Content Writer",
  "Copywriter",
  "Editor",
  "Proofreader",
  "Journalist",
  "Reporter",
  "News Anchor",
  "Content Strategist",
  "Technical Writer",
  "Creative Writer",
  "Public Relations Executive",
  "Event Manager",
  "Travel Consultant",
  "Tour Guide",
  "Translator",
  "Language Specialist",
  "Librarian",
  "Museum Curator",
  "Archivist",
  "Psychologist",
  "Counselor",
  "Social Worker",
  "NGO Officer",
  "Community Development Officer",
  "Policy Analyst",
  "Research Assistant",
  "Sociologist",
  "Historian",
  "Political Analyst",
  "Lawyer",
  "Advocate",
  "Legal Assistant",
  "Paralegal",
  "Judge",
];

const SCIENCE_ROLES = [
  "Research Scientist",
  "Research Fellow",
  "Scientist",
  "Biochemist",
  "Microbiologist",
  "Chemist",
  "Environmental Scientist",
  "Environmental Consultant",
  "Geologist",
  "Meteorologist",
  "Physicist",
  "Mathematician",
  "Statistician",
  "Actuary",
  "Nutritionist",
  "Dietitian",
  "Food Technologist",
  "Agricultural Officer",
  "Agronomist",
  "Horticulturist",
  "Wildlife Biologist",
  "Botanist",
  "Zoologist",
  "Forensic Scientist",
  "Clinical Research Associate",
  "Clinical Data Manager",
  "Medical Writer",
  "Laboratory Technician",
  "Lab Assistant",
];

const MEDICAL_ROLES = [
  "Doctor",
  "General Physician",
  "MBBS Doctor",
  "Surgeon",
  "Cardiologist",
  "Dermatologist",
  "Neurologist",
  "Pediatrician",
  "Obstetrician",
  "Gynecologist",
  "Orthopedist",
  "Ophthalmologist",
  "ENT Specialist",
  "Psychiatrist",
  "Dentist",
  "Dental Hygienist",
  "Pharmacist",
  "Pharmacy MR",
  "Medical Representative",
  "Nurse",
  "Staff Nurse",
  "Nurse Practitioner",
  "Midwife",
  "Physiotherapist",
  "Occupational Therapist",
  "Speech Therapist",
  "Radiologist",
  "Pathologist",
  "Anesthesiologist",
  "Emergency Physician",
  "Public Health Officer",
  "Epidemiologist",
  "Healthcare Administrator",
  "Hospital Manager",
  "Clinical Coordinator",
  "Clinical Pharmacist",
  "Regulatory Affairs Executive",
  "Medical Device Sales",
  "Pharma Sales Executive",
  "Veterinary Doctor",
  "Yoga Instructor",
  "Fitness Trainer",
];

const DIGITAL_ROLES = [
  "Digital Marketing Manager",
  "Digital Marketing Executive",
  "SEO Specialist",
  "SEM Specialist",
  "PPC Specialist",
  "Social Media Manager",
  "Content Marketing Manager",
  "Email Marketing Specialist",
  "Affiliate Marketing Manager",
  "Influencer Marketing Manager",
  "Google Ads Specialist",
  "Facebook Ads Specialist",
  "Analytics Manager",
  "Growth Marketing Manager",
  "Brand Manager",
  "Market Research Analyst",
  "Graphic Designer",
  "Video Editor",
  "Motion Designer",
  "Animator",
  "Photographer",
];

const GOVERNMENT_ROLES = [
  "Civil Servant",
  "IAS Officer",
  "IPS Officer",
  "IFS Officer",
  "IRS Officer",
  "Government Officer",
  "Admin Officer",
  "District Officer",
  "Tehsildar",
  "Municipal Officer",
  "Police Officer",
  "Constable",
  "Sub-Inspector",
  "Fire Officer",
  "Army Officer",
  "Navy Officer",
  "Air Force Officer",
  "Defence Officer",
  "CRPF Officer",
  "BSF Officer",
  "Customs Officer",
  "Income Tax Officer",
  "GST Officer",
  "Election Officer",
  "Public Prosecutor",
  "Government Teacher",
  "Panchayat Officer",
  "Block Development Officer",
  "Rural Development Officer",
  "Court Clerk",
  "Clerk",
  "Typist",
  "Stenographer",
  "Data Entry Operator",
  "Office Assistant",
  "Postal Officer",
  "Postman",
  "Railway Officer",
  "SSC Officer",
  "UPSC Officer",
  "Judiciary Officer",
];

const SERVICE_ROLES = [
  "Chef",
  "Restaurant Manager",
  "Bartender",
  "Housekeeping Supervisor",
  "Hotel Manager",
  "Travel Agent",
  "Tour Manager",
  "Hospitality Manager",
  "Event Planner",
  "Wedding Planner",
  "Fashion Designer",
  "Textile Designer",
  "Sports Coach",
  "Physical Education Teacher",
  "Sales Manager",
  "Retail Manager",
  "Store Manager",
  "Merchandiser",
];

const ROLE_OPTIONS = [
  ...new Set([
    ...TECHNOLOGY_ROLES,
    ...ENGINEERING_ROLES,
    ...COMMERCE_ROLES,
    ...HR_ROLES,
    ...ARTS_ROLES,
    ...SCIENCE_ROLES,
    ...MEDICAL_ROLES,
    ...DIGITAL_ROLES,
    ...GOVERNMENT_ROLES,
    ...SERVICE_ROLES,
  ]),
];

const ROLE_ALIASES = {
  bca: TECHNOLOGY_ROLES,
  bcs: TECHNOLOGY_ROLES,
  btech: TECHNOLOGY_ROLES,
  "b.tech": TECHNOLOGY_ROLES,
  mca: TECHNOLOGY_ROLES,
  cs: TECHNOLOGY_ROLES,
  computer: TECHNOLOGY_ROLES,
  coding: TECHNOLOGY_ROLES,
  developer: TECHNOLOGY_ROLES,
  software: TECHNOLOGY_ROLES,
  it: TECHNOLOGY_ROLES,
  bcom: COMMERCE_ROLES,
  "b.com": COMMERCE_ROLES,
  bba: COMMERCE_ROLES,
  mba: COMMERCE_ROLES,
  commerce: COMMERCE_ROLES,
  finance: COMMERCE_ROLES,
  accounting: COMMERCE_ROLES,
  banking: COMMERCE_ROLES,
  ba: ARTS_ROLES,
  "b.a": ARTS_ROLES,
  arts: ARTS_ROLES,
  humanities: ARTS_ROLES,
  teaching: ARTS_ROLES,
  law: ARTS_ROLES,
  bsc: SCIENCE_ROLES,
  "b.sc": SCIENCE_ROLES,
  science: SCIENCE_ROLES,
  research: SCIENCE_ROLES,
  lab: SCIENCE_ROLES,
  mbbs: MEDICAL_ROLES,
  medical: MEDICAL_ROLES,
  healthcare: MEDICAL_ROLES,
  pharma: MEDICAL_ROLES,
  pharmacy: MEDICAL_ROLES,
  nurse: MEDICAL_ROLES,
  digital: DIGITAL_ROLES,
  marketing: DIGITAL_ROLES,
  seo: DIGITAL_ROLES,
  govt: GOVERNMENT_ROLES,
  government: GOVERNMENT_ROLES,
  upsc: GOVERNMENT_ROLES,
  ssc: GOVERNMENT_ROLES,
  engineering: ENGINEERING_ROLES,
  mechanical: ENGINEERING_ROLES,
  electrical: ENGINEERING_ROLES,
  civil: ENGINEERING_ROLES,
  hotel: SERVICE_ROLES,
  hospitality: SERVICE_ROLES,
  sales: SERVICE_ROLES,
  hr: HR_ROLES,
};

const POPULAR_ROLES = [
  "HR Executive",
  "Pharmacy MR",
  "Backend Developer",
  "Frontend Developer",
  "Software Engineer",
  "Sales Executive",
  "Data Analyst",
  "Government Officer",
];

function InterviewSetup({ user, setActivePage }) {
  const [resume, setResume] = useState(null);
  const [projects, setProjects] = useState([]);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [notice, setNotice] = useState("");

  const [roleSuggestionsOpen, setRoleSuggestionsOpen] =
    useState(false);
  const [activeRoleIndex, setActiveRoleIndex] =
    useState(0);
  const noticeTimer = useRef(null);
  const roleListRef = useRef(null);

  const showNotice = (message) => {
    setNotice(message);
    window.clearTimeout(noticeTimer.current);
    noticeTimer.current = window.setTimeout(
      () => setNotice(""),
      4000
    );
  };

  useEffect(
    () => () =>
      window.clearTimeout(noticeTimer.current),
    []
  );

  const [formData, setFormData] = useState(() => {
    const preferences = getAppSettings();

    return {
      targetRole: "",
      experienceLevel: "Fresher",
      interviewType: preferences.projectMode
        ? "Project Defence"
        : "Mixed",
      difficulty: "Medium",
      duration: "20",
      questionCount: "10",
      selectedProjectId: "",
      useResume: preferences.useResume,
      useProjectEvidence:
        preferences.useProjectEvidence,
      jobDescription: "",
    };
  });

  const resumeKey = `talentVueResume_${user?.id}`;
  const projectsKey = `talentVueProjects_${user?.id}`;
  const setupKey = `talentVueInterviewSetup_${user?.id}`;

  // Load resume, projects and previous setup
  useEffect(() => {
    if (!user?.id) return;

    const savedResume = localStorage.getItem(resumeKey);
    const savedProjects = localStorage.getItem(projectsKey);
    const savedSetup = localStorage.getItem(setupKey);

    const preferences = getAppSettings();

    let parsedResume = null;
    let parsedProjects = [];

    if (savedResume) {
      try {
        parsedResume = JSON.parse(savedResume);
        setResume(parsedResume);
      } catch {
        console.log("Unable to load resume.");
      }
    }

    if (savedProjects) {
      try {
        parsedProjects = JSON.parse(savedProjects);

        if (Array.isArray(parsedProjects)) {
          setProjects(parsedProjects);
        }
      } catch {
        console.log("Unable to load projects.");
      }
    }

    if (savedSetup) {
      try {
        const parsedSetup = JSON.parse(savedSetup);

        setFormData((previous) => ({
          ...previous,
          ...parsedSetup,
          interviewType:
            preferences.projectMode
              ? "Project Defence"
              : parsedSetup.interviewType ||
                previous.interviewType,
          useResume: Boolean(
            preferences.useResume &&
              parsedResume &&
              parsedSetup.useResume !== false
          ),
          useProjectEvidence: Boolean(
            preferences.useProjectEvidence &&
              parsedProjects.length > 0 &&
              parsedSetup.useProjectEvidence !==
                false
          ),
        }));

        return;
      } catch {
        console.log("Unable to load interview setup.");
      }
    }

    // Auto-fill from resume
    if (parsedResume?.analysis?.profileType) {
      setFormData((previous) => ({
        ...previous,
        targetRole: parsedResume.analysis.profileType,
      }));
    }

    // Automatically select first project
    if (parsedProjects.length > 0) {
      setFormData((previous) => ({
        ...previous,
        selectedProjectId: String(parsedProjects[0].id),
      }));
    }

    setFormData((previous) => ({
      ...previous,
      interviewType: preferences.projectMode
        ? "Project Defence"
        : previous.interviewType,
      useResume: Boolean(
        preferences.useResume && parsedResume
      ),
      useProjectEvidence: Boolean(
        preferences.useProjectEvidence &&
          parsedProjects.length > 0
      ),
    }));
  }, [user?.id, resumeKey, projectsKey, setupKey]);

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));

    if (name === "targetRole") {
      setRoleSuggestionsOpen(true);
      setActiveRoleIndex(0);
    }

    setError("");
    setSuccess("");
  };

  const filteredRoles = useMemo(() => {
    const query = formData.targetRole.trim().toLowerCase();

    if (!query) return ROLE_OPTIONS;

    const matches = ROLE_OPTIONS.filter((role) =>
      role.toLowerCase().includes(query)
    );

    Object.entries(ROLE_ALIASES).forEach(
      ([key, roles]) => {
        const boundary =
          query.slice(key.length, key.length + 1) || "";

        if (
          query === key ||
          key.startsWith(query) ||
          (query.startsWith(key) &&
            /[^a-z0-9]/.test(boundary))
        ) {
          matches.push(...roles);
        }
      }
    );

    return [...new Set(matches)];
  }, [formData.targetRole]);

  useEffect(() => {
    if (!roleSuggestionsOpen) return;

    const list = roleListRef.current;
    const option = list?.querySelector(
      `[data-role-index="${activeRoleIndex}"]`
    );

    if (!list || !option) return;

    const header = list.querySelector(
      "[data-role-header]"
    );
    const headerOffset = header?.offsetHeight || 0;
    const optionTop = option.offsetTop;
    const optionBottom =
      optionTop + option.offsetHeight;
    const visibleTop = list.scrollTop + headerOffset;
    const visibleBottom =
      list.scrollTop + list.clientHeight;

    if (optionTop < visibleTop) {
      list.scrollTop = Math.max(
        optionTop - headerOffset - 8,
        0
      );
    } else if (optionBottom > visibleBottom) {
      list.scrollTop =
        optionBottom - list.clientHeight + 8;
    }
  }, [
    activeRoleIndex,
    roleSuggestionsOpen,
    filteredRoles,
  ]);

  const selectRole = (role) => {
    setFormData((previous) => ({
      ...previous,
      targetRole: role,
    }));
    setRoleSuggestionsOpen(false);
    setActiveRoleIndex(0);
    setError("");
    setSuccess("");
  };

  const selectedProject = useMemo(() => {
    return projects.find(
      (project) =>
        String(project.id) ===
        String(formData.selectedProjectId)
    );
  }, [projects, formData.selectedProjectId]);

  const enableProjectEvidence = (patch = {}) => {
    setFormData((previous) => {
      const hasSelectedProject = projects.some(
        (project) =>
          String(project.id) ===
          String(previous.selectedProjectId)
      );

      return {
        ...previous,
        ...patch,
        useProjectEvidence: true,
        selectedProjectId: hasSelectedProject
          ? previous.selectedProjectId
          : projects.length > 0
          ? String(projects[0].id)
          : "",
      };
    });
  };

  const toggleResumeEvidence = () => {
    if (formData.useResume) {
      setFormData((previous) => ({
        ...previous,
        useResume: false,
      }));
      setNotice("");
      return;
    }

    if (!resume) {
      showNotice(
        "No resume uploaded yet. Upload your resume first, then turn this on."
      );
      return;
    }

    setFormData((previous) => ({
      ...previous,
      useResume: true,
    }));
    setNotice("");
  };

  const toggleProjectEvidence = () => {
    if (formData.useProjectEvidence) {
      setFormData((previous) => ({
        ...previous,
        useProjectEvidence: false,
        selectedProjectId: "",
      }));
      setNotice("");
      return;
    }

    if (projects.length === 0) {
      showNotice(
        "No project evidence added yet. Add a project first, then turn this on."
      );
      return;
    }

    enableProjectEvidence();
    setNotice("");
  };

  const validateSetup = () => {
    if (!formData.targetRole.trim()) {
      setError("Please enter or select a target job role.");
      return false;
    }

    if (
      formData.interviewType === "Project Defence" &&
      projects.length === 0
    ) {
      setError(
        "Please add at least one project before starting a Project Defence interview."
      );
      return false;
    }

    if (
      formData.interviewType === "Project Defence" &&
      !formData.selectedProjectId
    ) {
      setError(
        "Please select the project you want to defend."
      );
      return false;
    }

    return true;
  };

  const createSetupData = () => {
    const includeResume = Boolean(
      formData.useResume && resume
    );

    const includeProjectEvidence = Boolean(
      formData.useProjectEvidence &&
        projects.length > 0
    );

    return {
      ...formData,

      targetRole: formData.targetRole.trim(),

      selectedProjectId: includeProjectEvidence
        ? formData.selectedProjectId
        : "",

      selectedProjectTitle: includeProjectEvidence
        ? selectedProject?.title || ""
        : "",

      useResume: includeResume,

      useProjectEvidence: includeProjectEvidence,

      resumeAvailable: Boolean(resume),

      resumeAnalyzed:
        resume?.status === "analyzed",

      projectEvidenceAvailable:
        projects.length > 0,

      createdAt: new Date().toISOString(),
    };
  };

  const handleSaveSetup = () => {
    if (!validateSetup()) return;

    const setupData = createSetupData();

    localStorage.setItem(
      setupKey,
      JSON.stringify(setupData)
    );

    setSuccess("Interview setup saved successfully.");
  };

  const handleStartInterview = () => {
    if (!validateSetup()) return;

    const setupData = createSetupData();

    localStorage.setItem(
      setupKey,
      JSON.stringify(setupData)
    );

    localStorage.setItem(
      `talentVuePendingInterview_${user.id}`,
      JSON.stringify({
        ...setupData,

        status: "ready",

        sessionId: Date.now(),
      })
    );

    window.dispatchEvent(
      new Event("talentvue:notifications")
    );

    setActivePage("Device Check");
  };

  return (
    <div className="pb-2">
      <section className="rounded-2xl border border-[var(--tv-border)] bg-[var(--tv-surface)] p-4 shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--tv-accent-soft)] text-[var(--tv-accent)]">
                <Sparkles size={14} />
              </span>

              <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--tv-accent)]">
                Mock Interview
              </span>
            </div>

            <h1 className="mt-1.5 text-xl font-bold tracking-tight text-[var(--tv-text)] sm:text-2xl">
              Configure your interview
            </h1>

            <p className="mt-1 text-xs leading-5 text-[var(--tv-muted)]">
              One clean page. Resume and projects are
              optional — quick start works without them.
            </p>
          </div>

          <button
            onClick={() => setActivePage("Overview")}
            className="inline-flex w-fit items-center gap-2 rounded-xl border border-[var(--tv-border)] px-3 py-2 text-xs font-semibold text-[var(--tv-muted)] transition hover:bg-[var(--tv-surface-soft)] hover:text-[var(--tv-accent)]"
          >
            <ArrowLeft size={15} />
            Dashboard
          </button>
        </div>

        <div className="mt-3 grid gap-2 border-t border-[var(--tv-border)] pt-3 sm:grid-cols-3">
          <ReadinessChip
            icon={FileText}
            label="Resume"
            value={resume ? "Available" : "Not added"}
            done={Boolean(resume)}
          />

          <ReadinessChip
            icon={FolderKanban}
            label="Projects"
            value={
              projects.length
                ? `${projects.length} saved`
                : "Not added"
            }
            done={projects.length > 0}
          />

          <ReadinessChip
            icon={Sparkles}
            label="Role"
            value={
              formData.targetRole
                ? "Ready to start"
                : "Pick a role"
            }
            done={Boolean(formData.targetRole)}
          />
        </div>
      </section>

      {error && (
          <div className="mt-4 rounded-xl border border-[var(--tv-danger)]/30 bg-[var(--tv-danger-soft)] px-3 py-2.5 text-sm leading-5 text-[var(--tv-danger)]">
          {error}
        </div>
      )}

      {success && (
          <div className="mt-4 rounded-xl border border-[var(--tv-success)]/30 bg-[var(--tv-success-soft)] px-3 py-2.5 text-sm text-[var(--tv-success)]">
          {success}
        </div>
      )}

      <div className="mt-4 grid gap-3 lg:grid-cols-2">
        <div className="border border-[var(--tv-border)] bg-[var(--tv-surface)] shadow-sm rounded-xl p-4">
            <SectionHeader
              number="01"
              title="Target Position"
              description="Tell TalentVue what kind of interview you want to prepare for."
            />

            <div className="mt-4 grid gap-3 md:grid-cols-2">
              <div className="relative">
                <Label htmlFor="targetRole">
                  Target Job Role *
                </Label>

                <input
                  id="targetRole"
                  name="targetRole"
                  type="text"
                  autoComplete="off"
                  value={formData.targetRole}
                  onChange={handleChange}
                  onFocus={() => {
                    setRoleSuggestionsOpen(true);
                    setActiveRoleIndex(0);
                  }}
                  onBlur={() => {
                    window.setTimeout(
                      () =>
                        setRoleSuggestionsOpen(false),
                      150
                    );
                  }}
                  onKeyDown={(event) => {
                    if (event.key === "Escape") {
                      setRoleSuggestionsOpen(false);
                      setActiveRoleIndex(0);
                      return;
                    }

                    if (
                      event.key === "ArrowDown" ||
                      event.key === "ArrowUp"
                    ) {
                      event.preventDefault();

                      if (
                        filteredRoles.length === 0
                      ) {
                        return;
                      }

                      setRoleSuggestionsOpen(true);
                      setActiveRoleIndex(
                        (current) => {
                          if (
                            !roleSuggestionsOpen
                          ) {
                            return event.key ===
                              "ArrowDown"
                              ? 0
                              : filteredRoles.length - 1;
                          }

                          return event.key ===
                            "ArrowDown"
                            ? Math.min(
                                current + 1,
                                filteredRoles.length - 1
                              )
                            : Math.max(current - 1, 0);
                        }
                      );
                      return;
                    }

                    if (
                      event.key === "Enter" &&
                      formData.targetRole.trim()
                    ) {
                      event.preventDefault();

                      if (filteredRoles.length > 0) {
                        selectRole(
                          filteredRoles[
                            activeRoleIndex
                          ] || filteredRoles[0]
                        );
                      } else {
                        setRoleSuggestionsOpen(false);
                      }
                    }
                  }}
                  aria-expanded={roleSuggestionsOpen}
                  aria-controls="roleSuggestions"
                  placeholder="Type a role — suggestions appear as you type"
                  className={inputStyle}
                />

                {roleSuggestionsOpen && (
                  <div
                    id="roleSuggestions"
                    ref={roleListRef}
                    role="listbox"
                    className="absolute left-0 right-0 top-full z-30 mt-2 max-h-64 overflow-y-auto overscroll-contain rounded-xl border border-[var(--tv-border)] bg-[var(--tv-surface)] p-2 shadow-sm"
                  >
                    <p
                      data-role-header
                      className="sticky top-0 z-10 rounded-lg bg-[var(--tv-surface-soft)] px-3 py-2 text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--tv-muted)]"
                    >
                      Suggested roles ·{" "}
                      {filteredRoles.length}

                      <span className="mt-1 block text-[9px] font-medium normal-case tracking-normal text-[var(--tv-muted)]">
                        ↑↓ navigate · Enter select · Esc close
                      </span>
                    </p>

                    {filteredRoles.length > 0 ? (
                      filteredRoles.map((role, index) => (
                        <button
                          key={role}
                          data-role-option
                          data-role-index={index}
                          type="button"
                          role="option"
                          aria-selected={
                            index === activeRoleIndex
                          }
                          onMouseEnter={() =>
                            setActiveRoleIndex(index)
                          }
                          onMouseDown={(event) =>
                            event.preventDefault()
                          }
                          onClick={() =>
                            selectRole(role)
                          }
                          className={`block w-full rounded-lg px-3 py-2 text-left text-sm transition hover:bg-[var(--tv-accent-soft)] hover:text-[var(--tv-accent)] ${
                            index === activeRoleIndex
                              ? "bg-[var(--tv-accent-soft)] font-semibold text-[var(--tv-accent)]"
                              : formData.targetRole === role
                              ? "bg-[var(--tv-accent-soft)]/60 font-medium text-[var(--tv-accent)]"
                              : "text-[var(--tv-text)]"
                          }`}
                        >
                          {role}
                        </button>
                      ))
                    ) : (
                      <p className="px-3 py-3 text-xs leading-5 text-[var(--tv-muted)]">
                        No preset match. Press Enter to use
                        this role as typed.
                      </p>
                    )}
                  </div>
                )}

                {resume?.analysis?.profileType && (
                  <button
                    type="button"
                    onClick={() =>
                      selectRole(
                        resume.analysis.profileType
                      )
                    }
                    className="mt-2 text-xs font-semibold text-[var(--tv-accent)]"
                  >
                    Use detected role:{" "}
                    {resume.analysis.profileType}
                  </button>
                )}
              </div>

              <div>
                <Label htmlFor="experienceLevel">
                  Experience Level
                </Label>

                <select
                  id="experienceLevel"
                  name="experienceLevel"
                  value={formData.experienceLevel}
                  onChange={handleChange}
                  className={inputStyle}
                >
                  <option>Fresher</option>
                  <option>Internship</option>
                  <option>Junior</option>
                  <option>Intermediate</option>
                </select>
              </div>
            </div>

            {/* Popular Roles */}
            <div className="mt-4">
              <p className="text-[11px] font-semibold text-[var(--tv-muted)]">
                Popular roles — type above to search every stream
              </p>

              <div className="mt-2 flex flex-wrap gap-2">
                {POPULAR_ROLES.map((role) => (
                  <button
                    key={role}
                    type="button"
                    onClick={() => selectRole(role)}
                    className={`rounded-full border px-3 py-1.5 text-[11px] font-semibold transition ${
                      formData.targetRole === role
                        ? "border-[var(--tv-accent)] bg-[var(--tv-accent-solid)] text-white"
                        : "border-[var(--tv-border)] bg-[var(--tv-surface)] text-[var(--tv-muted)] hover:border-[var(--tv-accent-border)] hover:text-[var(--tv-accent)]"
                    }`}
                  >
                    {role}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* INTERVIEW TYPE */}
          <div className="border border-[var(--tv-border)] bg-[var(--tv-surface)] shadow-sm rounded-xl p-4">
            <SectionHeader
              number="02"
              title="Interview Type"
              description="Select what the interviewer should focus on."
            />

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <InterviewTypeCard
                title="Technical"
                code="TECH"
                description="Programming, concepts, frameworks and problem solving."
                selected={
                  formData.interviewType === "Technical"
                }
                onClick={() =>
                  setFormData((previous) => ({
                    ...previous,
                    interviewType: "Technical",
                  }))
                }
              />

              <InterviewTypeCard
                title="HR"
                code="HR"
                description="Introduction, strengths, weaknesses and behavioural questions."
                selected={
                  formData.interviewType === "HR"
                }
                onClick={() =>
                  setFormData((previous) => ({
                    ...previous,
                    interviewType: "HR",
                  }))
                }
              />

              <InterviewTypeCard
                title="Project Defence"
                code="DEV"
                description="Deep questions about projects, decisions and contribution."
                selected={
                  formData.interviewType ===
                  "Project Defence"
                }
                onClick={() =>
                  enableProjectEvidence({
                    interviewType: "Project Defence",
                  })
                }
              />

              <InterviewTypeCard
                title="Mixed"
                code="ALL"
                description="Technical, HR, resume and project questions together."
                selected={
                  formData.interviewType === "Mixed"
                }
                onClick={() =>
                  setFormData((previous) => ({
                    ...previous,
                    interviewType: "Mixed",
                  }))
                }
              />
            </div>
        </div>

        <div className="border border-[var(--tv-border)] bg-[var(--tv-surface)] shadow-sm rounded-xl p-4">
            <SectionHeader
              number="02"
              title="Difficulty & Length"
              description="Set the challenge level, duration and question count."
            />

            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {[
                {
                  name: "Easy",
                  text: "Basic concepts and direct questions.",
                },
                {
                  name: "Medium",
                  text: "Concepts, examples and follow-up questions.",
                },
                {
                  name: "Hard",
                  text: "Deep technical reasoning and challenging follow-ups.",
                },
              ].map((item) => (
                <button
                  key={item.name}
                  type="button"
                  onClick={() =>
                    setFormData((previous) => ({
                      ...previous,
                      difficulty: item.name,
                    }))
                  }
                  className={`rounded-xl border p-3 text-left transition ${
                    formData.difficulty === item.name
                      ? "border-[var(--tv-accent)] bg-[var(--tv-accent-soft)] ring-2 ring-[var(--tv-focus)]"
                      : "border-[var(--tv-border)] bg-[var(--tv-surface)] hover:border-[var(--tv-accent-border)]"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-bold text-[var(--tv-text)]">
                      {item.name}
                    </p>

                    <span
                      className={`h-4 w-4 rounded-full border-4 ${
                        formData.difficulty === item.name
                          ? "border-[var(--tv-accent)] bg-[var(--tv-surface)]"
                          : "border-[var(--tv-border)]"
                      }`}
                    ></span>
                  </div>

                  <p className="mt-1 text-[11px] leading-4 text-[var(--tv-muted)]">
                    {item.text}
                  </p>
                </button>
              ))}
            </div>

            <div className="mt-4 border-t border-[var(--tv-border)] pt-3">
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--tv-muted)]">
                Length & questions
              </p>
            </div>

            <div className="mt-3 grid gap-3 md:grid-cols-2">
              <div>
                <Label htmlFor="duration">
                  Duration
                </Label>

                <select
                  id="duration"
                  name="duration"
                  value={formData.duration}
                  onChange={handleChange}
                  className={inputStyle}
                >
                  <option value="10">10 minutes</option>
                  <option value="20">20 minutes</option>
                  <option value="30">30 minutes</option>
                  <option value="45">45 minutes</option>
                </select>
              </div>

              <div>
                <Label htmlFor="questionCount">
                  Number of Questions
                </Label>

                <select
                  id="questionCount"
                  name="questionCount"
                  value={formData.questionCount}
                  onChange={handleChange}
                  className={inputStyle}
                >
                  <option value="5">5 questions</option>
                  <option value="10">10 questions</option>
                  <option value="15">15 questions</option>
                  <option value="20">20 questions</option>
                </select>
              </div>
            </div>
        </div>

        <div className="border border-[var(--tv-border)] bg-[var(--tv-surface)] shadow-sm rounded-xl p-4">
            <SectionHeader
              number="03"
              title="Optional Inputs"
              description="Add evidence or a job description for more relevant questions."
            />

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <button
                type="button"
                aria-pressed={formData.useResume}
                onClick={toggleResumeEvidence}
                className={`rounded-full border px-3 py-1.5 text-[11px] font-semibold transition ${
                  formData.useResume
                    ? "border-[var(--tv-accent-border)] bg-[var(--tv-accent-soft)] text-[var(--tv-accent)]"
                    : "border-[var(--tv-border)] bg-[var(--tv-surface-soft)] text-[var(--tv-muted)]"
                }`}
              >
                Resume:{" "}
                {formData.useResume
                  ? "included"
                  : "off"}
              </button>

              <button
                type="button"
                aria-pressed={
                  formData.useProjectEvidence
                }
                onClick={toggleProjectEvidence}
                className={`rounded-full border px-3 py-1.5 text-[11px] font-semibold transition ${
                  formData.useProjectEvidence
                    ? "border-[var(--tv-accent-border)] bg-[var(--tv-accent-soft)] text-[var(--tv-accent)]"
                    : "border-[var(--tv-border)] bg-[var(--tv-surface-soft)] text-[var(--tv-muted)]"
                }`}
              >
                Project evidence:{" "}
                {formData.useProjectEvidence
                  ? "included"
                  : "off"}
              </button>

              <button
                type="button"
                onClick={() =>
                  setActivePage("Settings")
                }
                className="text-[11px] font-semibold text-[var(--tv-accent)] hover:opacity-80"
              >
                Change in Settings
              </button>
            </div>

            {notice && (
              <div
                role="status"
                aria-live="polite"
                className="mt-3 rounded-xl border border-[var(--tv-warning)]/30 bg-[var(--tv-warning-soft)] px-3 py-2.5 text-xs leading-5 text-[var(--tv-warning)]"
              >
                {notice}
              </div>
            )}

            {formData.useProjectEvidence &&
              projects.length > 0 && (
                <div className="mt-4">
                  <Label htmlFor="selectedProjectId">
                    Primary Project
                  </Label>

                  <select
                    id="selectedProjectId"
                    name="selectedProjectId"
                    value={
                      formData.selectedProjectId
                    }
                    onChange={handleChange}
                    className={inputStyle}
                  >
                    <option value="">
                      Select a project
                    </option>

                    {projects.map((project) => (
                      <option
                        key={project.id}
                        value={project.id}
                      >
                        {project.title}
                      </option>
                    ))}
                  </select>

                  {selectedProject && (
                    <div className="mt-3 rounded-xl border border-[var(--tv-border)] bg-[var(--tv-surface-soft)] p-3">
                      <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--tv-muted)]">
                        Selected Project
                      </p>

                      <h3 className="mt-1 text-sm font-semibold text-[var(--tv-text)]">
                        {selectedProject.title}
                      </h3>

                      <p className="mt-0.5 text-[11px] text-[var(--tv-muted)]">
                        {selectedProject.projectType} •{" "}
                        {selectedProject.role}
                      </p>

                      <div className="mt-2 flex flex-wrap gap-2">
                        {selectedProject.technologies
                          ?.slice(0, 6)
                          .map((technology) => (
                            <span
                              key={technology}
                              className="rounded-full bg-[var(--tv-accent-soft)] px-2 py-1 text-[10px] font-semibold text-[var(--tv-accent)]"
                            >
                              {technology}
                            </span>
                          ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

            <div className="mt-4 border-t border-[var(--tv-border)] pt-3">
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--tv-muted)]">
                Job description
              </p>
            </div>

            <textarea
              name="jobDescription"
              value={formData.jobDescription}
              onChange={handleChange}
              rows="4"
              placeholder="Paste the target company's job description here..."
              className={textareaStyle}
            />

            <p className="mt-2 text-[11px] leading-4 text-[var(--tv-muted)]">
              TalentVue AI uses this job description,
              your target role and any optional evidence
              you include to generate role-specific questions.
            </p>
        </div>

        <div className="col-span-full flex flex-col gap-2 rounded-2xl border border-[var(--tv-border)] bg-[var(--tv-surface)] p-3 shadow-sm sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleSaveSetup}
              className="rounded-xl border border-[var(--tv-border)] px-3 py-2 text-xs font-semibold text-[var(--tv-muted)] transition hover:bg-[var(--tv-surface-soft)] hover:text-[var(--tv-accent)]"
            >
              Save setup
            </button>


          </div>

          <button
            type="button"
            onClick={handleStartInterview}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--tv-accent-solid)] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[var(--tv-accent-solid-hover)]"
          >
            Start Interview
            <Play size={15} />
          </button>
        </div>
      </div>
    </div>
  );
}

const inputStyle =
  "mt-1.5 w-full rounded-xl border border-[var(--tv-border)] bg-[var(--tv-surface)] px-3 py-2 text-sm text-[var(--tv-text)] outline-none transition focus:border-[var(--tv-accent)] focus:ring-4 focus:ring-[var(--tv-focus)] placeholder:text-[var(--tv-muted)]";

const textareaStyle =
  "mt-3 w-full resize-none rounded-xl border border-[var(--tv-border)] bg-[var(--tv-surface)] px-3 py-2.5 text-sm leading-6 text-[var(--tv-text)] outline-none transition placeholder:text-[var(--tv-muted)] focus:border-[var(--tv-accent)] focus:ring-4 focus:ring-[var(--tv-focus)]";

function Label({ htmlFor, children }) {
  return (
    <label
      htmlFor={htmlFor}
      className="block text-xs font-semibold text-[var(--tv-text)]"
    >
      {children}
    </label>
  );
}

function SectionHeader({
  number,
  title,
  description,
}) {
  return (
    <div className="flex items-start gap-3">
      <span className="flex h-8 min-w-8 items-center justify-center rounded-lg bg-[var(--tv-accent-soft)] text-[10px] font-bold text-[var(--tv-accent)]">
        {number}
      </span>

      <div className="min-w-0 flex-1">
        <h2 className="text-sm font-bold text-[var(--tv-text)]">
          {title}
        </h2>

        <p className="mt-0.5 text-[11px] leading-4 text-[var(--tv-muted)]">
          {description}
        </p>
      </div>
    </div>
  );
}

function ReadinessChip({
  icon: Icon,
  label,
  value,
  done,
}) {
  return (
    <div className="flex min-w-0 items-center gap-2.5 rounded-xl border border-[var(--tv-border)] bg-[var(--tv-surface-soft)] px-3 py-2">
      <span
        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
          done
            ? "bg-[var(--tv-accent-soft)] text-[var(--tv-accent)]"
            : "bg-[var(--tv-surface-strong)] text-[var(--tv-muted)]"
        }`}
      >
        <Icon size={14} />
      </span>

      <div className="min-w-0 flex-1">
        <p className="text-[10px] uppercase tracking-[0.12em] text-[var(--tv-muted)]">
          {label}
        </p>

        <p className="truncate text-xs font-semibold text-[var(--tv-text)]">
          {value}
        </p>
      </div>

      {done && (
        <Check
          size={14}
          className="shrink-0 text-[var(--tv-success)]"
        />
      )}
    </div>
  );
}

function InterviewTypeCard({
  title,
  code,
  description,
  selected,
  onClick,
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-xl border p-3 text-left transition ${
        selected
          ? "border-[var(--tv-accent)] bg-[var(--tv-accent-soft)] ring-2 ring-[var(--tv-focus)]"
          : "border-[var(--tv-border)] bg-[var(--tv-surface)] hover:border-[var(--tv-accent-border)]"
      }`}
    >
      <div className="flex items-center justify-between">
        <div
          className={`flex h-9 min-w-9 items-center justify-center rounded-lg px-2 text-[10px] font-bold ${
            selected
              ? "bg-[var(--tv-accent-solid)] text-white"
              : "bg-[var(--tv-surface-strong)] text-[var(--tv-muted)]"
          }`}
        >
          {code}
        </div>

        <span
          className={`h-4 w-4 rounded-full border-4 ${
            selected
              ? "border-[var(--tv-accent)] bg-[var(--tv-surface)]"
              : "border-[var(--tv-border)]"
          }`}
        ></span>
      </div>

      <h3 className="mt-2 text-sm font-bold text-[var(--tv-text)]">
        {title}
      </h3>

      <p className="mt-1 text-[11px] leading-4 text-[var(--tv-muted)]">
        {description}
      </p>
    </button>
  );
}

export default InterviewSetup;