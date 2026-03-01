import { lifecycle } from "../state/app-state.js";
import { renderMatchModule } from "../modules/match.js";
import * as walletModule from "../modules/wallet.js";
import { renderCommunityModule } from "../modules/community.js";
import { renderOpsModule } from "../modules/ops.js";
import { renderAIBotModule } from "../modules/ai-bot.js";
import { renderParentModule } from "../modules/parent.js";
import { renderStudyPlannerModule } from "../modules/study-planner.js";
import { renderParentJourneyModule } from "../modules/parent-journey.js";
import { renderApplicationModule } from "../modules/application.js";

const renderWalletModule = walletModule.renderWalletModule || (() => "");
const renderCitizenPassSummaryCard =
  walletModule.renderCitizenPassSummaryCard || (() => "");

function getActivePersona(state) {
  return state.persona[state.persona.active];
}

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
  if (state.persona.active === "leo" && state.persona.leo.networkAccess !== "Unlocked") {
    return {
      title: "Unlock Global Professional Network",
      detail: "Share an OB3 badge to activate alumni network access.",
      action: "Open Dashboard",
      menu: "dashboard",
    };
  }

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

  if (state.application.status === "Draft") {
    return {
      title: "Complete your application checklist",
      detail: "Finish required steps before final submission.",
      action: "Open Application",
      menu: "journey",
      journeyTab: "apply",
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
  if (state.persona.active === "leo") {
    return [
      {
        title: "Share your OB3 badge",
        detail: "Publish one badge to LinkedIn to strengthen resume currency.",
        cta: "Open Dashboard",
        menu: "dashboard",
      },
      {
        title: "Join alumni mentoring",
        detail: "Pick Student Mentor or Social Parent role in your network card.",
        cta: "Open Dashboard",
        menu: "dashboard",
      },
      {
        title: "Support current cohort",
        detail: "Post advice in the community and help pre-trip students.",
        cta: "Open Community",
        menu: "community",
      },
    ];
  }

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

  if (state.application.status === "Draft") {
    tasks.push({
      title: "Complete application checklist",
      detail: "Finish docs and submit once every required item is complete.",
      cta: "Open Application",
      menu: "journey",
      journeyTab: "apply",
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
  const persona = getActivePersona(state);
  return `
    <section class="section">
      <div class="section-head">
        <h2>Profile</h2>
      </div>
      <div class="profile-grid">
        <article class="profile-card">
          <h3>Student Snapshot</h3>
          <p class="small"><strong>Name:</strong> ${persona.name}</p>
          <p class="small"><strong>Persona:</strong> ${state.persona.active === "maya" ? "Maya (Early Planner)" : "Leo (Alumni)"}</p>
          <p class="small"><strong>Stage:</strong> ${persona.grade}</p>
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

function renderMayaDashboard(state, selectedProgram, taskCards, heroAction) {
  const maya = state.persona.maya;
  const prepProgress = Math.round((maya.prepModulesCompleted / maya.prepModulesTotal) * 100);
  const matchProgram = selectedProgram ? selectedProgram.title : maya.targetProgram;
  const matchFit = selectedProgram ? selectedProgram.fit : 93;

  return `
    <section class="student-hero section">
      <p class="kicker mb-1">Maya Dashboard</p>
      <h2 class="hero-title">Future confidence starts now. Build toward Toulouse over the next ${maya.decisionHorizonMonths} months.</h2>
      <p class="small mb-2">${heroAction.detail}</p>
    </section>

    <section class="section persona-bento-grid">
      <article class="bento-card future-self-card">
        <div class="section-head">
          <h2>Future Self</h2>
        </div>
        <p class="small mb-1">IXL prep modules: ${maya.prepModulesCompleted}/${maya.prepModulesTotal}</p>
        <div class="progress mb-2" role="progressbar" aria-label="Future Self progress" aria-valuenow="${prepProgress}" aria-valuemin="0" aria-valuemax="100">
          <div class="progress-bar" style="width:${prepProgress}%"></div>
        </div>
        <p class="small mb-2"><strong>Travel Readiness Score:</strong> ${maya.travelReadinessScore || "--"}</p>
        <button id="completePrepModuleBtn">Complete Prep Module</button>
      </article>

      <article class="bento-card neon-match-card">
        <p class="small mb-1">Top Match</p>
        <h3>${matchProgram}</h3>
        <p class="small mb-2">${matchFit}% fit · Neon match pulse active</p>
        <div class="action-row">
          <button class="primary" data-menu="journey" data-open-journey-tab="match">Open AI Match</button>
          <button id="runIntentEngineBtn">Run Intent Engine</button>
        </div>
      </article>

      <article class="bento-card diary-feed-card">
        <div class="section-head">
          <h2>Unfiltered Student Diaries</h2>
        </div>
        <div class="diary-scroll">
          ${maya.diaries
            .map(
              (entry) => `
                <div class="diary-item">
                  <strong>${entry.student}</strong>
                  <p class="small mb-0">${entry.text}</p>
                </div>
              `,
            )
            .join("")}
        </div>
      </article>
    </section>

    <section class="section">
      <div class="section-head">
        <h2>Intent Engine</h2>
      </div>
      <p class="small"><strong>Roadmap:</strong> ${maya.roadmap}</p>
      <p class="small"><strong>Latest push:</strong> ${maya.pushMessage}</p>
      <p class="small"><strong>Auto-enroll:</strong> ${state.community.channels.includes("Toulouse Prep") ? "Toulouse Prep joined" : "Pending"}</p>
      <button class="primary" data-menu="community">Open Toulouse Prep Community</button>
    </section>

    <section class="section">
      <div class="section-head">
        <h2>Recommended Next Actions</h2>
      </div>
      <div class="task-grid">${taskCards}</div>
    </section>
  `;
}

function renderLeoDashboard(state, taskCards, heroAction) {
  const leo = state.persona.leo;
  return `
    <section class="student-hero section">
      <p class="kicker mb-1">Leo Alumni Dashboard</p>
      <h2 class="hero-title">Keep the CIEE flywheel alive with internship momentum, badges, and mentoring.</h2>
      <p class="small mb-2">${heroAction.detail}</p>
    </section>

    <section class="section persona-bento-grid leo-grid">
      <article class="bento-card career-vault-card">
        <div class="section-head">
          <h2>Career Vault</h2>
        </div>
        <p class="small mb-2"><strong>Credit transfer:</strong> ${leo.creditTransferStatus}</p>
        <ul class="planner-list">
          ${leo.badges
            .map(
              (badge) => `
                <li class="planner-item">
                  <div>
                    <strong>${badge.title}</strong>
                    <p class="small mb-0">${badge.shared ? "Shared to LinkedIn" : "Ready to publish"}</p>
                  </div>
                  <button data-share-badge="${badge.id}" ${badge.shared ? "disabled" : ""}>Share to LinkedIn</button>
                </li>
              `,
            )
            .join("")}
        </ul>
      </article>

      <article class="bento-card network-card">
        <div class="section-head">
          <h2>Global Professional Network</h2>
        </div>
        <p class="small mb-1"><strong>Access:</strong> ${leo.networkAccess}</p>
        <p class="small mb-2"><strong>Internships tracked:</strong> ${leo.internshipsTracked}</p>
        <div class="action-row">
          <button data-network-action="student-mentor" ${leo.mentorRole === "Student Mentor" ? "disabled" : ""}>Become Student Mentor</button>
          <button data-network-action="social-parent" ${leo.mentorRole === "Social Parent" ? "disabled" : ""}>Become Social Parent</button>
        </div>
        <p class="small mt-2"><strong>Current role:</strong> ${leo.mentorRole}</p>
      </article>

      <article class="bento-card alumni-loop-card">
        <div class="section-head">
          <h2>Alumni Loop</h2>
        </div>
        <p class="small">Your badge activity keeps you in CIEE's lifelong funnel and boosts mentor visibility.</p>
        <button class="primary" data-menu="community">Open Alumni Community</button>
      </article>
    </section>

    <section class="section">
      <div class="section-head">
        <h2>Recommended Next Actions</h2>
      </div>
      <div class="task-grid">${taskCards}</div>
    </section>
  `;
}

function renderStudentDashboard(state) {
  const tasks = getRecommendedTasks(state);
  const heroAction = getNextAction(state);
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

  if (state.persona.active === "leo") {
    return renderLeoDashboard(state, taskCards, heroAction);
  }

  return renderMayaDashboard(state, selectedProgram, taskCards, heroAction);
}

function renderStudentJourneyWorkspace(state) {
  const tabConfig = [
    { id: "match", label: "AI Match" },
    { id: "apply", label: "Apply" },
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
    apply: renderApplicationModule(state),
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
                ${
                  state.role === "student"
                    ? `<div class="action-row mt-2">
                        <button data-persona-switch="maya" ${state.persona.active === "maya" ? "disabled" : ""}>Maya View</button>
                        <button data-persona-switch="leo" ${state.persona.active === "leo" ? "disabled" : ""}>Leo View</button>
                      </div>`
                    : ""
                }
              </div>
              <div class="d-flex align-items-center gap-2">
                <div class="profile-pill">
                  <span class="avatar-dot"><span class="profile-user-icon" aria-hidden="true">👤</span></span>
                  <div>
                    <strong>${state.role === "student" ? getActivePersona(state).name : state.parentProfile.name}</strong>
                    <p class="mb-0 small">${state.role === "student" ? getActivePersona(state).email : state.parentProfile.email}</p>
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
