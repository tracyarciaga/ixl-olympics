import { lifecycle } from "../state/app-state.js";
import { renderMatchModule } from "../modules/match.js";
import * as walletModule from "../modules/wallet.js";
import { renderCommunityModule } from "../modules/community.js";
import { renderOpsModule } from "../modules/ops.js";
import { renderAIBotModule } from "../modules/ai-bot.js";
import { renderParentModule } from "../modules/parent.js";
import { renderStudyPlannerModule } from "../modules/study-planner.js";
import { renderParentJourneyModule } from "../modules/parent-journey.js";

const renderWalletModule = walletModule.renderWalletModule || (() => "");
const renderCitizenPassSummaryCard =
  walletModule.renderCitizenPassSummaryCard || (() => "");

function getMenuConfig(role) {
  if (role === "parent") {
    return [
      { id: "student-journey", label: "Student Journey" },
      { id: "family-controls", label: "Family Controls" },
      { id: "family-community", label: "Family Community" },
    ];
  }

  return [
    { id: "dashboard", label: "Dashboard" },
    { id: "study-planner", label: "My Study Plan" },
    { id: "journey", label: "My Program" },
    { id: "citizen-pass", label: "Citizen Pass" },
    { id: "community", label: "Community" },
    { id: "profile", label: "Profile" },
  ];
}

function getNextAction(state) {
  if (!state.study.plan.generated) {
    return {
      title: "Generate your study plan",
      detail: "Set study preferences and build your weekly schedule.",
      action: "Go to Study Planner",
      menu: "study-planner",
    };
  }

  if (!state.match.lastRun) {
    return {
      title: "Run AI Match",
      detail: "Get top-fit recommendations before funding and application.",
      action: "Open AI Match",
      menu: "journey",
      journeyTab: "match",
    };
  }

  if (state.wallet.balance < state.wallet.tripCost) {
    return {
      title: "Fund your Citizen Pass",
      detail: "Add funds and prepare for parent approval to avoid application delay.",
      action: "Open Citizen Pass",
      menu: "citizen-pass",
    };
  }

  if (!state.community.joinedCohort) {
    return {
      title: "Join your cohort community",
      detail: "Unlock support and engagement before travel.",
      action: "Open Community",
      menu: "community",
    };
  }

  return {
    title: "Ask CiCi for your next step",
    detail: "Use AI guidance for payment timing, docs, and journey progress.",
    action: "Open CiCi",
    menu: "journey",
    journeyTab: "ai-bot",
  };
}

function getReadinessPercent(state) {
  let score = 40;
  if (state.study.plan.generated) score += 15;
  if (state.match.lastRun) score += 15;
  if (state.match.selectedIndex !== null) score += 15;
  if (state.wallet.paymentStatus === "Completed") score += 15;
  return Math.max(0, Math.min(100, score));
}

function getRoadmapStepIndex(state) {
  const ratio = state.stageIndex / (lifecycle.length - 1);
  return Math.max(0, Math.min(4, Math.round(ratio * 4)));
}

function getRecommendedTasks(state) {
  const tasks = [];

  if (!state.study.plan.generated) {
    tasks.push({
      title: "Finish your study plan",
      detail: "Set your weekly schedule to build a strong application.",
      cta: "Continue Plan",
      menu: "study-planner",
    });
  }

  if (state.match.selectedIndex === null) {
    tasks.push({
      title: "Review your program match",
      detail: "Pick a recommended program aligned with your goals and budget.",
      cta: "Review Programs",
      menu: "journey",
      journeyTab: "match",
    });
  }

  tasks.push({
    title: "Ask CiCi",
    detail: "Get instant guidance on deadlines, documents, and next steps.",
    cta: "Ask CiCi",
    menu: "journey",
    journeyTab: "ai-bot",
  });

  return tasks.slice(0, 3);
}

function renderAbroadJourneyStepper(state) {
  const journeySteps = ["Explore", "Plan", "Apply", "Prepare", "Go Abroad"];
  const activeStepIndex = getRoadmapStepIndex(state);

  return `
    <div class="workspace-journey">
      <h3>Your Abroad Journey</h3>
      <ol class="abroad-journey-stepper">
        ${journeySteps
          .map(
            (step, index) => `
              <li class="${index === activeStepIndex ? "active" : ""}">
                <span class="step-dot"></span>
                <span>${step}</span>
              </li>
            `,
          )
          .join("")}
      </ol>
    </div>
  `;
}

function renderStudentProfile(state) {
  return `
    <section class="section">
      <div class="section-head">
        <h2>Profile</h2>
      </div>
      <div class="profile-grid">
        <article class="profile-card">
          <h3>Student Snapshot</h3>
          <p class="small"><strong>Name:</strong> John Doe</p>
          <p class="small"><strong>Program interest:</strong> ${state.profile.career}</p>
          <p class="small"><strong>Budget range:</strong> ${state.profile.budget}</p>
          <p class="small"><strong>Travel style:</strong> ${state.profile.style}</p>
        </article>
        <article class="profile-card">
          <h3>Progress Summary</h3>
          <p class="small"><strong>Study readiness:</strong> ${state.metrics.studyReadiness}</p>
          <p class="small"><strong>Match confidence:</strong> ${state.metrics.matchConfidence}</p>
          <p class="small"><strong>Funds raised:</strong> ${state.metrics.walletBalance}</p>
        </article>
      </div>
    </section>
  `;
}

function renderStudentDashboard(state) {
  const commitmentCount = state.study.commitments.length;
  const shortfall = Math.max(state.wallet.tripCost - state.wallet.balance, 0).toFixed(2);
  const readinessPercent = getReadinessPercent(state);
  const tasks = getRecommendedTasks(state);
  const heroAction = getNextAction(state);
  const latestBotMessage = [...state.aiBot.messages].reverse().find((msg) => msg.sender === "bot");
  const selectedProgram =
    state.match.selectedIndex !== null
      ? state.match.results[state.match.selectedIndex]
      : null;

  const taskCards = tasks
    .map(
      (task) => `
        <article class="task-card">
          <h4>${task.title}</h4>
          <p class="small">${task.detail}</p>
          <button data-menu="${task.menu}" ${task.journeyTab ? `data-open-journey-tab="${task.journeyTab}"` : ""}>${task.cta}</button>
        </article>
      `,
    )
    .join("");

  return `
    <section class="student-hero section">
      <p class="kicker mb-1">Student Dashboard</p>
      <h2 class="hero-title">Welcome back, John. You're ${readinessPercent}% ready to study abroad.</h2>
      <p class="small mb-2">${heroAction.detail}</p>
      <div class="hero-progress">
        <div class="hero-progress-meta">
          <span>Readiness</span>
          <strong>${readinessPercent}%</strong>
        </div>
        <div class="progress" role="progressbar" aria-label="Readiness progress" aria-valuenow="${readinessPercent}" aria-valuemin="0" aria-valuemax="100">
          <div class="progress-bar" style="width:${readinessPercent}%"></div>
        </div>
      </div>
      <button class="primary hero-cta" data-menu="${heroAction.menu}" ${heroAction.journeyTab ? `data-open-journey-tab="${heroAction.journeyTab}"` : ""}>Continue My Study Plan</button>
    </section>

    <section class="section">
      <div class="section-head">
        <h2>Recommended Next Actions</h2>
      </div>
      <div class="task-grid">${taskCards}</div>
    </section>

    <section class="dashboard-three-col">
      <article class="section program-summary-card">
        <div class="section-head">
          <h2>My Program</h2>
        </div>
        <h3>${selectedProgram ? selectedProgram.title : "Barcelona Summer Innovation"}</h3>
        <p class="small"><strong>Location:</strong> ${selectedProgram ? selectedProgram.location : "Barcelona, Spain"}</p>
        <p class="small"><strong>Status:</strong> ${selectedProgram ? "Selected" : "Shortlisted"}</p>
        <p class="small"><strong>Budget remaining:</strong> $${shortfall}</p>
        <p class="small"><strong>Study commitments:</strong> ${commitmentCount}</p>
        <button data-menu="journey" data-open-journey-tab="match">View My Program</button>
      </article>

      ${renderCitizenPassSummaryCard(state)}

      <article class="section ai-inline-card">
        <div class="section-head">
          <h2>CiCi</h2>
        </div>
        <p class="small">Ask CiCi (Your CIEE Companion).</p>
        <p class="small">${latestBotMessage ? latestBotMessage.text : "I can help with deadlines, budget, and next steps."}</p>
        <form id="aiBotForm" class="chat-form">
          <input
            id="aiBotInput"
            type="text"
            placeholder="Ask CiCi (Your CIEE Companion)"
            maxlength="220"
            required
          />
          <button type="submit" class="primary">Ask</button>
        </form>
      </article>
    </section>
  `;
}

function renderStudentJourneyWorkspace(state) {
  const tabConfig = [
    { id: "match", label: "AI Match" },
    { id: "ai-bot", label: "CiCi" },
    { id: "status", label: "Application Status" },
  ];

  const tabs = tabConfig
    .map(
      (tab) =>
        `<button class="journey-tab ${state.journeyTab === tab.id ? "active" : ""}" data-journey-tab="${tab.id}">${tab.label}</button>`,
    )
    .join("");

  const contentMap = {
    match: renderMatchModule(state),
    "ai-bot": renderAIBotModule(state.aiBot.messages),
    status: renderOpsModule(state),
  };

  return `
    <section class="section">
      <div class="section-head">
        <h2>My Program Workspace</h2>
      </div>
      <div class="journey-tabs">${tabs}</div>
      <div class="journey-content">${contentMap[state.journeyTab] || contentMap.match}</div>
    </section>
  `;
}

function renderFloatingAdvisor(state) {
  if (state.role !== "student") return "";
  const open = state.ui?.floatingAdvisorOpen !== false;
  const latestBotMessage =
    [...state.aiBot.messages].reverse().find((entry) => entry.sender === "bot") || null;

  if (!open) {
    return `
      <button
        id="floatingAdvisorToggleBtn"
        class="floating-advisor-launch"
        type="button"
        aria-label="Open CiCi"
      >
        <span class="floating-student-icon" aria-hidden="true">🎓</span>
        <span>Ask CiCi</span>
      </button>
    `;
  }

  return `
    <section class="floating-advisor" aria-label="Floating CiCi assistant">
      <div class="floating-advisor-card">
        <div class="floating-advisor-head">
          <h3><span class="floating-student-icon" aria-hidden="true">🎓</span> CiCi</h3>
          <button
            id="floatingAdvisorCloseBtn"
            class="floating-advisor-close"
            type="button"
            aria-label="Minimize CiCi"
          >
            ×
          </button>
        </div>
        <p class="small">Ask CiCi (Your CIEE Companion).</p>
        <p class="small">${latestBotMessage ? latestBotMessage.text : "I can guide your next best step."}</p>
        <form id="floatingAdvisorForm" class="floating-advisor-form">
          <input
            id="floatingAdvisorInput"
            type="text"
            placeholder="Ask CiCi (Your CIEE Companion)"
            maxlength="220"
            required
          />
          <button type="submit" class="primary">Ask</button>
        </form>
      </div>
    </section>
  `;
}

export function renderApp(state) {
  const progressPercent = Math.round((state.stageIndex / (lifecycle.length - 1)) * 100);
  const menuConfig = getMenuConfig(state.role);
  const activeMenu = state.menu[state.role];
  const mobileMenuOpen = state.ui?.mobileMenuOpen || false;
  const menus = menuConfig
    .map(
      (menu) =>
        `<button class="side-menu-link ${activeMenu === menu.id ? "active" : ""}" data-menu="${menu.id}"><span>${menu.label}</span></button>`,
    )
    .join("");

  return `
    <div class="app-shell container-xxl py-3 ${mobileMenuOpen ? "mobile-menu-open" : ""}">
      <div class="dashboard-frame row g-3 align-items-start">
        <aside class="col-12 col-lg-3">
          <div class="side-panel">
            <div class="side-panel-head">
              <div class="brand-mark">
                <h1 class="mb-0">ciee</h1>
                <p class="mb-0">${state.role === "student" ? "Student Portal" : "Parent Portal"}</p>
              </div>
              <button
                id="mobileMenuCloseBtn"
                class="mobile-menu-close"
                type="button"
                aria-label="Close menu"
              >
                ×
              </button>
            </div>
            <div class="side-avatar-card">
              <div class="side-avatar">
                <span aria-hidden="true">🎓</span>
              </div>
            </div>
            <div class="side-menu">
              ${menus}
            </div>
          </div>
        </aside>
        <button
          id="mobileMenuOverlay"
          class="mobile-menu-overlay"
          type="button"
          aria-label="Close menu overlay"
        ></button>

        <main class="col-12 col-lg-9 content">
          <section class="top-utility section p-3">
            <div class="d-flex gap-2 flex-wrap align-items-center justify-content-between">
              <div class="workspace-head">
                <button
                  id="mobileMenuBtn"
                  class="mobile-menu-toggle"
                  type="button"
                  aria-label="Open menu"
                >
                  ☰
                </button>
                <h2 class="mb-0">${state.role === "student" ? "Student Workspace" : "Parent Workspace"}</h2>
                <p class="small mb-0">Current stage: ${lifecycle[state.stageIndex]} · Progress: ${progressPercent}%</p>
              </div>
              <div class="d-flex align-items-center gap-2">
                <div class="profile-pill">
                  <span class="avatar-dot"><span class="profile-user-icon" aria-hidden="true">👤</span></span>
                  <div>
                    <strong>John Doe</strong>
                    <p class="mb-0 small">${state.role === "student" ? "john.doe@ciee.org" : "parent.portal@ciee.org"}</p>
                  </div>
                </div>
              </div>
            </div>
            ${state.role === "student" ? renderAbroadJourneyStepper(state) : ""}
          </section>

          ${state.role === "student" && activeMenu === "dashboard" ? renderStudentDashboard(state) : ""}
          ${state.role === "student" && activeMenu === "study-planner" ? renderStudyPlannerModule(state) : ""}
          ${state.role === "student" && activeMenu === "journey" ? renderStudentJourneyWorkspace(state) : ""}
          ${state.role === "student" && activeMenu === "citizen-pass" ? renderWalletModule(state) : ""}
          ${state.role === "student" && activeMenu === "community" ? renderCommunityModule(state) : ""}
          ${state.role === "student" && activeMenu === "profile" ? renderStudentProfile(state) : ""}

          ${state.role === "parent" && activeMenu === "student-journey" ? `${renderParentJourneyModule(state)}${renderOpsModule(state)}` : ""}
          ${state.role === "parent" && activeMenu === "family-controls" ? renderParentModule(state) : ""}
          ${state.role === "parent" && activeMenu === "family-community" ? `${renderCommunityModule(state)}${renderAIBotModule(state.aiBot.messages)}` : ""}
        </main>
      </div>
      ${renderFloatingAdvisor(state)}
    </div>
  `;
}
