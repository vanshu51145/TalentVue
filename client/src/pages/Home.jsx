import { Link } from "react-router-dom";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";

function Home() {
  const steps = [
    {
      number: "01",
      symbol: "CV",
      title: "Upload Resume",
      description:
        "Add your resume and project details to create your personalised interview profile.",
    },
    {
      number: "02",
      symbol: "GO",
      title: "Choose Your Goal",
      description:
        "Select your target role, interview type, difficulty level, and duration.",
    },
    {
      number: "03",
      symbol: "MIC",
      title: "Attend Interview",
      description:
        "Answer technical, HR, project-based, and adaptive follow-up questions.",
    },
    {
      number: "04",
      symbol: "UP",
      title: "Improve",
      description:
        "Review scores, weak areas, feedback, and personalised recommendations.",
    },
  ];

  const features = [
    {
      symbol: "CV",
      title: "Resume-Based Interview",
      description:
        "Generate questions from the skills, projects, internships, and technologies mentioned in your resume.",
    },
    {
      symbol: "DEV",
      title: "Project Defence",
      description:
        "Practise explaining project architecture, technical decisions, limitations, and your personal contribution.",
    },
    {
      symbol: "MIC",
      title: "Voice Interview",
      description:
        "Answer questions naturally with your microphone in a realistic interview environment.",
    },
    {
      symbol: "AI",
      title: "Adaptive Follow-Ups",
      description:
        "The next question changes depending on the depth and quality of your previous response.",
    },
    {
      symbol: "✓",
      title: "Evidence Based",
      description:
        "Connect your resume claims with project evidence instead of practising only generic questions.",
    },
    {
      symbol: "↻",
      title: "Recovery Training",
      description:
        "Learn to handle difficult questions, corrections, uncertainty, interruptions, and interview pressure.",
    },
  ];

  return (
    <div className="min-h-screen bg-[var(--tv-bg,#f8fafc)] text-slate-900">
      <Navbar />

      <main>

        {/* HERO SECTION */}
        <section
          id="home"
          className="scroll-mt-20 border-b border-[var(--tv-border,#e2e8f0)] bg-[var(--tv-surface,#ffffff)]"
        >
          <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-2 lg:gap-12 lg:px-8 lg:py-16">

            {/* HERO LEFT */}
            <div>
              <div className="inline-flex items-center rounded-full border border-[var(--tv-accent-border)] bg-[var(--tv-accent-soft)] px-3 py-1.5 text-xs font-semibold uppercase tracking-wide text-[var(--tv-accent)] sm:text-sm">
                AI-Powered Interview Preparation
              </div>

              <h1 className="mt-5 text-4xl font-bold leading-[1.12] tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
                Don't just say you
                <span className="text-indigo-700"> have skills.</span>
                <br />
                Prove them.
              </h1>

              <p className="mt-4 max-w-xl text-base leading-7 text-slate-600">
                TalentVue AI prepares you for real interviews using your
                resume, projects, technical knowledge, project evidence, and
                personalised follow-up questions.
              </p>

              <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
                <Link
                  to="/register"
                  className="inline-flex items-center justify-center rounded-xl bg-indigo-700 px-5 py-3 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-800"
                >
                  Start Free Interview
                  <span className="ml-2">→</span>
                </Link>

                <Link
                  to="/how-it-works"
                  className="inline-flex items-center justify-center rounded-xl border border-[var(--tv-border,#e2e8f0)] bg-[var(--tv-surface,#ffffff)] px-5 py-3 text-sm font-semibold text-slate-700 shadow-xs transition hover:text-indigo-700"
                >
                  How It Works
                </Link>
              </div>

              <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-600">
                <div className="flex items-center gap-2">
                  <span className="text-emerald-600">✓</span>
                  Resume Based
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-emerald-600">✓</span>
                  Project Focused
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-emerald-600">✓</span>
                  AI Feedback
                </div>
              </div>
            </div>

            {/* HERO RIGHT */}
            <div className="mx-auto w-full max-w-xl">
              <div className="rounded-xl border border-[var(--tv-border,#e2e8f0)] bg-[var(--tv-surface,#ffffff)] p-4 shadow-xs sm:p-5">

                {/* Interview Card Header */}
                <div className="flex items-center justify-between border-b border-[var(--tv-border,#e2e8f0)] pb-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-700 text-xs font-bold text-white shadow-xs">
                      AI
                    </div>

                    <div>
                      <h3 className="text-sm font-semibold text-slate-900 sm:text-base">
                        Technical Interview
                      </h3>

                      <p className="mt-0.5 text-xs text-slate-500">
                        Full Stack Developer
                      </p>
                    </div>
                  </div>

                  <div className="rounded-full border border-[var(--tv-border)] bg-[var(--tv-success-soft)] px-2.5 py-1 text-xs font-semibold text-[var(--tv-success)]">
                    ● Live
                  </div>
                </div>

                {/* Question */}
                <div className="py-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Question 4 of 10
                    </span>

                    <span className="rounded-lg border border-[var(--tv-border,#e2e8f0)] bg-[var(--tv-surface-soft,#f8fafc)] px-2.5 py-1 text-xs text-slate-600">
                      01:24
                    </span>
                  </div>

                  <div className="mt-4 rounded-xl border border-[var(--tv-border,#e2e8f0)] bg-[var(--tv-surface-soft,#f8fafc)] p-4">
                    <p className="text-sm leading-6 text-slate-700 sm:text-base">
                      You mentioned using Local Storage in your project. Why did
                      you choose it, and what limitations would you face if the
                      application scaled to thousands of users?
                    </p>
                  </div>

                  {/* Recording */}
                  <div className="mt-4 rounded-xl border border-[var(--tv-border,#e2e8f0)] bg-[var(--tv-surface-soft,#f8fafc)] p-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-700 text-[10px] font-bold text-white shadow-xs">
                        MIC
                      </div>

                      <div>
                        <p className="text-sm font-medium text-indigo-700">
                          Recording your answer
                        </p>

                        <p className="text-xs text-slate-500">
                          Speak clearly and naturally
                        </p>
                      </div>
                    </div>

                    {/* Waveform */}
                    <div className="mt-5 flex h-12 items-center justify-center gap-1.5">
                      {[
                        22, 42, 30, 60, 36, 70, 28, 54, 38, 66, 32, 50, 26,
                        58, 40, 68, 30, 48,
                      ].map((height, index) => (
                        <span
                          key={index}
                          className="w-1 rounded-full bg-indigo-500/70"
                          style={{
                            height: `${height}%`,
                          }}
                        ></span>
                      ))}
                    </div>
                  </div>

                  {/* Scores */}
                  <div className="mt-4 grid grid-cols-3 gap-2">
                    <div className="rounded-xl border border-[var(--tv-border,#e2e8f0)] bg-[var(--tv-surface-soft,#f8fafc)] p-3">
                      <p className="text-[10px] text-slate-500 sm:text-xs">
                        Technical
                      </p>

                      <p className="mt-1 text-lg font-bold text-slate-900">
                        84%
                      </p>
                    </div>

                    <div className="rounded-xl border border-[var(--tv-border,#e2e8f0)] bg-[var(--tv-surface-soft,#f8fafc)] p-3">
                      <p className="text-[10px] text-slate-500 sm:text-xs">
                        Delivery
                      </p>

                      <p className="mt-1 text-lg font-bold text-slate-900">
                        76%
                      </p>
                    </div>

                    <div className="rounded-xl border border-[var(--tv-border,#e2e8f0)] bg-[var(--tv-surface-soft,#f8fafc)] p-3">
                      <p className="text-[10px] text-slate-500 sm:text-xs">
                        Evidence
                      </p>

                      <p className="mt-1 text-lg font-bold text-slate-900">
                        91%
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* STATS */}
        <section className="border-y border-[var(--tv-border,#e2e8f0)] bg-[var(--tv-surface,#ffffff)]">
          <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 py-8 text-center sm:px-6 lg:grid-cols-4 lg:px-8">
            <div>
              <h3 className="text-2xl font-bold text-slate-900 sm:text-3xl">
                4+
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Interview Modes
              </p>
            </div>

            <div>
              <h3 className="text-2xl font-bold text-slate-900 sm:text-3xl">
                360°
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Performance Feedback
              </p>
            </div>

            <div>
              <h3 className="text-2xl font-bold text-slate-900 sm:text-3xl">
                AI
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Adaptive Questions
              </p>
            </div>

            <div>
              <h3 className="text-2xl font-bold text-slate-900 sm:text-3xl">
                24/7
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Interview Practice
              </p>
            </div>
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section
          id="how-it-works"
          className="scroll-mt-20 py-12 sm:py-16"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

            <div className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-indigo-700">
                How It Works
              </p>

              <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                Your personalised interview journey
              </h2>

              <p className="mt-3 text-sm leading-6 text-slate-600 sm:text-base">
                Start with your own resume and build a realistic interview
                around your skills, projects, and target role.
              </p>
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {steps.map((step) => (
                <div
                  key={step.number}
                  className="group rounded-xl border border-[var(--tv-border,#e2e8f0)] bg-[var(--tv-surface,#ffffff)] p-5 shadow-xs transition duration-200 hover:border-[var(--tv-accent-border)]"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex h-10 min-w-10 items-center justify-center rounded-xl bg-[var(--tv-accent-soft)] px-2 text-xs font-bold text-[var(--tv-accent)] transition group-hover:bg-[var(--tv-accent-solid)] group-hover:text-white">
                      {step.symbol}
                    </div>

                    <span className="text-sm font-bold text-slate-400">
                      {step.number}
                    </span>
                  </div>

                  <h3 className="mt-4 text-base font-bold text-slate-900 sm:text-lg">
                    {step.title}
                  </h3>

                  <p className="mt-2 text-sm leading-6 text-slate-600">
                    {step.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FEATURES */}
        <section
          id="features"
          className="scroll-mt-20 border-y border-[var(--tv-border,#e2e8f0)] bg-[var(--tv-surface,#ffffff)] py-12 sm:py-16"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-indigo-700">
                Core Features
              </p>

              <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                More than a normal mock interview
              </h2>

              <p className="mt-3 text-sm leading-6 text-slate-600 sm:text-base">
                TalentVue is designed to improve how you explain, defend, and
                demonstrate the skills mentioned in your resume.
              </p>
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {features.map((feature) => (
                <div
                  key={feature.title}
                  className="group rounded-xl border border-[var(--tv-border,#e2e8f0)] bg-[var(--tv-surface-soft,#f8fafc)] p-5 shadow-xs transition duration-200 hover:border-[var(--tv-accent-border)]"
                >
                  <div className="flex h-10 min-w-10 w-fit items-center justify-center rounded-xl bg-[var(--tv-accent-soft)] px-3 text-xs font-bold text-[var(--tv-accent)]">
                    {feature.symbol}
                  </div>

                  <h3 className="mt-4 text-base font-bold text-slate-900 sm:text-lg">
                    {feature.title}
                  </h3>

                  <p className="mt-2 text-sm leading-6 text-slate-600">
                    {feature.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* DIFFERENCE SECTION */}
        <section
          id="difference"
          className="scroll-mt-20 py-12 sm:py-16"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid items-center gap-8 rounded-xl border border-[var(--tv-border,#e2e8f0)] bg-[var(--tv-surface,#ffffff)] p-5 shadow-xs sm:p-6 lg:grid-cols-2 lg:gap-12 lg:p-8">

              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-indigo-700">
                  What Makes TalentVue Different
                </p>

                <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                  Your project becomes part of the interview.
                </h2>

                <p className="mt-4 text-sm leading-6 text-slate-600 sm:text-base">
                  Instead of asking only generic interview questions,
                  TalentVue focuses on your project decisions, technologies,
                  contributions, challenges, and limitations.
                </p>

                <div className="mt-6 space-y-2">
                  <div className="flex gap-2.5">
                    <span className="font-bold text-emerald-600">✓</span>
                    <p className="text-sm text-slate-600">
                      Resume claim-based questions
                    </p>
                  </div>

                  <div className="flex gap-2.5">
                    <span className="font-bold text-emerald-600">✓</span>
                    <p className="text-sm text-slate-600">
                      Project contribution defence
                    </p>
                  </div>

                  <div className="flex gap-2.5">
                    <span className="font-bold text-emerald-600">✓</span>
                    <p className="text-sm text-slate-600">
                      Adaptive technical follow-ups
                    </p>
                  </div>

                  <div className="flex gap-2.5">
                    <span className="font-bold text-emerald-600">✓</span>
                    <p className="text-sm text-slate-600">
                      Weak-topic improvement suggestions
                    </p>
                  </div>
                </div>
              </div>

              {/* Example */}
              <div className="rounded-xl border border-[var(--tv-border,#e2e8f0)] bg-[var(--tv-surface-soft,#f8fafc)] p-5">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold uppercase tracking-[0.15em] text-slate-400">
                    Project Defence
                  </p>

                  <span className="rounded-full border border-[var(--tv-border)] bg-[var(--tv-success-soft)] px-2.5 py-1 text-xs font-semibold text-[var(--tv-success)]">
                    Evidence Based
                  </span>
                </div>

                <div className="mt-4 rounded-xl border border-[var(--tv-border,#e2e8f0)] bg-[var(--tv-surface,#ffffff)] p-4">
                  <p className="text-sm leading-6 text-slate-700 sm:text-base">
                    You mentioned MongoDB in your project. Why did you choose a
                    document database instead of SQL, and what would change if
                    your application required complex relationships?
                  </p>
                </div>

                <div className="mt-4 rounded-xl border border-[var(--tv-border,#e2e8f0)] bg-[var(--tv-surface,#ffffff)] p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-indigo-700">
                    Interview Focus
                  </p>

                  <p className="mt-2 text-sm text-indigo-900">
                    Technology choice • Database design • Scalability • Project
                    understanding
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section
          id="start"
          className="scroll-mt-20 pb-12 sm:pb-16"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="rounded-xl border border-[var(--tv-border,#e2e8f0)] bg-[var(--tv-surface,#ffffff)] px-5 py-10 text-center shadow-xs sm:px-8">

              <div className="mx-auto max-w-2xl">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-indigo-700">
                  Start Preparing
                </p>

                <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                  Ready to test your interview skills?
                </h2>

                <p className="mt-3 text-sm leading-6 text-slate-600 sm:text-base">
                  Practise your projects, improve your answers, and prepare for
                  challenging interview questions before the real interview.
                </p>

                <Link
                  to="/register"
                  className="mt-6 inline-flex items-center justify-center rounded-xl bg-indigo-700 px-6 py-3 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-800"
                >
                  Create Free Account →
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

export default Home;
