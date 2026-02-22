import { appState, lifecycle } from "./state/app-state.js";
import { renderApp } from "./ui/render-shell.js";
import { generateAdvisorReply } from "./modules/ai-bot.js";
import { rankPrograms } from "./modules/match-engine.js";
import { generateStudyPlan } from "./modules/study-planner.js";

const root = document.getElementById("app");
let studyToastTimer = null;
let matchLoadingTimer = null;
const MATCH_SHORTLIST_KEY = "ciee_match_shortlist";
const LOADING_STAGES = [
  "Analyzing your goals...",
  "Checking budget fit...",
  "Finding best timeline match...",
  "Ranking programs...",
];

function syncRoleFromPath() {
  const path = window.location.pathname.toLowerCase();
  if (path.startsWith("/parent")) {
    appState.role = "parent";
    return;
  }
  appState.role = "student";
}

function ensureMenuForRole() {
  if (!appState.ui) {
    appState.ui = { mobileMenuOpen: false };
  }

  const validMenus =
    appState.role === "parent"
      ? ["student-journey", "family-controls", "family-community"]
      : ["dashboard", "study-planner", "journey", "citizen-pass", "community", "profile"];

  if (!validMenus.includes(appState.menu[appState.role])) {
    appState.menu[appState.role] = validMenus[0];
  }

  if (appState.role === "student") {
    const validJourneyTabs = ["match", "ai-bot", "status"];
    if (!validJourneyTabs.includes(appState.journeyTab)) {
      appState.journeyTab = "match";
    }
  }
}

function loadMatchShortlist() {
  try {
    const raw = window.localStorage.getItem(MATCH_SHORTLIST_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      appState.match.shortlistIds = parsed.filter((id) => typeof id === "string");
    }
  } catch {
    appState.match.shortlistIds = [];
  }
}

function persistMatchShortlist() {
  try {
    window.localStorage.setItem(MATCH_SHORTLIST_KEY, JSON.stringify(appState.match.shortlistIds));
  } catch {
    // Ignore storage failures in prototype mode.
  }
}

function formatMoney(value) {
  return `$${value.toFixed(2)}`;
}

function isValidExpiry(value) {
  const match = value.match(/^(\d{2})\/(\d{2})$/);
  if (!match) return false;
  const month = Number(match[1]);
  const year = Number(match[2]);
  if (month < 1 || month > 12) return false;

  const now = new Date();
  const currentYear = now.getFullYear() % 100;
  const currentMonth = now.getMonth() + 1;
  if (year < currentYear) return false;
  if (year === currentYear && month < currentMonth) return false;
  return true;
}

function runMatchLoadingSequence() {
  if (matchLoadingTimer) clearTimeout(matchLoadingTimer);

  appState.match.error = "";
  appState.match.loading.active = true;
  appState.match.loading.cancelled = false;
  appState.match.loading.stageIndex = 0;
  appState.match.hasStarted = true;
  mount();

  const runStage = (index) => {
    if (!appState.match.loading.active) return;

    appState.match.loading.stageIndex = index;
    mount();

    if (index < LOADING_STAGES.length - 1) {
      matchLoadingTimer = setTimeout(() => runStage(index + 1), 520);
      return;
    }

    matchLoadingTimer = setTimeout(() => {
      try {
        const { ranked, confidence } = rankPrograms(appState.profile);
        appState.match.results = ranked;
        appState.match.lastRun = true;
        appState.match.selectedIndex = ranked.length > 0 ? 0 : null;
        appState.match.loading.active = false;
        appState.match.loading.cancelled = false;
        appState.metrics.matchConfidence = `${confidence}%`;
        appState.workflow.docs = "Passport requested via automated workflow";
        appState.stageIndex = 1;
        appState.match.compareIds = appState.match.compareIds.filter((id) =>
          ranked.some((program) => program.id === id),
        );
      } catch {
        appState.match.loading.active = false;
        appState.match.error =
          "We could not generate recommendations right now. Please try again.";
      }
      mount();
    }, 560);
  };

  runStage(0);
}

function refreshDerivedState() {
  appState.metrics.walletBalance = formatMoney(appState.wallet.balance);
  if (appState.study.commitments.length === 0) {
    appState.metrics.studyReadiness = "0%";
  } else if (!appState.study.plan.generated) {
    appState.metrics.studyReadiness = "40%";
  } else {
    appState.metrics.studyReadiness = "85%";
  }
}

function updateRiskAndWorkflow() {
  if (!appState.match.lastRun) {
    appState.metrics.risk = "High";
    appState.workflow.nudge = "Quiz incomplete reminder queued";
    appState.workflow.advisor = "Advisor follow-up recommended";
    return;
  }

  if (!appState.study.plan.generated) {
    appState.metrics.risk = "Medium";
    appState.workflow.nudge = "Generate your weekly study schedule to improve readiness";
    appState.workflow.advisor = "Match completed; schedule not yet generated";
    return;
  }

  if (appState.wallet.pendingApproval) {
    appState.metrics.risk = "Medium";
    appState.workflow.nudge = "Parent approval reminder sent";
    appState.workflow.advisor = "Awaiting parent action";
    return;
  }

  if (appState.wallet.paymentStatus === "Completed") {
    appState.metrics.risk = "Low";
    appState.workflow.docs = "All required docs received";
    appState.workflow.nudge = "No outreach required";
    appState.workflow.advisor = "Enrollment healthy";
    return;
  }

  appState.metrics.risk = "Low";
  appState.workflow.nudge = "No outreach required";
  appState.workflow.advisor = "Healthy funnel progress";
}

function showStudyToast(message) {
  appState.study.ui.toast = message;
  if (studyToastTimer) {
    clearTimeout(studyToastTimer);
  }
  studyToastTimer = setTimeout(() => {
    appState.study.ui.toast = "";
    mount();
  }, 1800);
}

function clearTaskFromPlan(taskId) {
  if (!appState.study.plan.generated) return;

  appState.study.plan.days.forEach((day) => {
    const idx = day.tasks.findIndex((task) => task.id === taskId);
    if (idx === -1) return;

    const [task] = day.tasks.splice(idx, 1);
    day.available += task.minutes + appState.study.preferences.breakMinutes;
  });
}

function tryScheduleTaskToDay(taskId, targetDay) {
  if (!appState.study.plan.generated) return { ok: false, reason: "Generate your schedule first." };

  const item = appState.study.library.find((entry) => entry.id === taskId);
  if (!item) return { ok: false, reason: "Task not found." };

  if (!appState.study.commitments.includes(taskId)) {
    appState.study.commitments.push(taskId);
  }

  const day = appState.study.plan.days.find((entry) => entry.day === targetDay);
  if (!day) return { ok: false, reason: "Day not found." };

  const blockCost = item.minutes + appState.study.preferences.breakMinutes;
  if (day.available < blockCost) {
    return { ok: false, reason: `Not enough available time on ${targetDay}.` };
  }

  if (day.tasks.some((task) => task.id === taskId)) {
    return { ok: false, reason: "Task already scheduled on this day." };
  }

  clearTaskFromPlan(taskId);

  day.tasks.push({
    id: item.id,
    title: item.title,
    subject: item.subject,
    minutes: item.minutes,
    difficulty: item.difficulty,
    urgency: item.urgency,
    payoff: item.payoff,
    timeLabel: appState.study.preferences.preferredTime,
  });
  day.available -= blockCost;

  appState.study.plan.unscheduled = appState.study.plan.unscheduled.filter(
    (entry) => entry.id !== taskId,
  );
  return { ok: true };
}

function mount() {
  syncRoleFromPath();
  ensureMenuForRole();
  refreshDerivedState();
  updateRiskAndWorkflow();
  root.innerHTML = renderApp(appState);

  const nextStageButton = root.querySelector("#nextStageBtn");
  if (nextStageButton) {
    nextStageButton.addEventListener("click", () => {
      appState.stageIndex = (appState.stageIndex + 1) % lifecycle.length;
      mount();
    });
  }

  root.querySelectorAll("[data-menu]").forEach((button) => {
    button.addEventListener("click", () => {
      if (button.dataset.openJourneyTab || button.dataset.journeyTab) return;
      appState.menu[appState.role] = button.dataset.menu;
      appState.ui.mobileMenuOpen = false;
      mount();
    });
  });

  root.querySelectorAll("[data-open-journey-tab]").forEach((button) => {
    button.addEventListener("click", () => {
      appState.menu.student = "journey";
      appState.journeyTab = button.dataset.openJourneyTab;
      appState.ui.mobileMenuOpen = false;
      mount();
    });
  });

  root.querySelectorAll("[data-journey-tab]").forEach((button) => {
    button.addEventListener("click", () => {
      appState.journeyTab = button.dataset.journeyTab;
      appState.ui.mobileMenuOpen = false;
      mount();
    });
  });

  const mobileMenuButton = root.querySelector("#mobileMenuBtn");
  if (mobileMenuButton) {
    mobileMenuButton.addEventListener("click", () => {
      if (!appState.ui) appState.ui = { mobileMenuOpen: false };
      appState.ui.mobileMenuOpen = true;
      mount();
    });
  }

  const mobileMenuCloseButton = root.querySelector("#mobileMenuCloseBtn");
  if (mobileMenuCloseButton) {
    mobileMenuCloseButton.addEventListener("click", () => {
      if (!appState.ui) appState.ui = { mobileMenuOpen: false };
      appState.ui.mobileMenuOpen = false;
      mount();
    });
  }

  const mobileMenuOverlay = root.querySelector("#mobileMenuOverlay");
  if (mobileMenuOverlay) {
    mobileMenuOverlay.addEventListener("click", () => {
      if (!appState.ui) appState.ui = { mobileMenuOpen: false };
      appState.ui.mobileMenuOpen = false;
      mount();
    });
  }

  const floatingAdvisorToggleBtn = root.querySelector("#floatingAdvisorToggleBtn");
  if (floatingAdvisorToggleBtn) {
    floatingAdvisorToggleBtn.addEventListener("click", () => {
      appState.ui.floatingAdvisorOpen = true;
      mount();
    });
  }

  const floatingAdvisorCloseBtn = root.querySelector("#floatingAdvisorCloseBtn");
  if (floatingAdvisorCloseBtn) {
    floatingAdvisorCloseBtn.addEventListener("click", () => {
      appState.ui.floatingAdvisorOpen = false;
      mount();
    });
  }

  const floatingAdvisorForm = root.querySelector("#floatingAdvisorForm");
  const floatingAdvisorInput = root.querySelector("#floatingAdvisorInput");
  if (floatingAdvisorForm && floatingAdvisorInput) {
    floatingAdvisorForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const userText = floatingAdvisorInput.value.trim();
      if (!userText) return;

      appState.aiBot.messages.push({ sender: "user", text: userText });
      appState.aiBot.messages.push({
        sender: "bot",
        text: generateAdvisorReply(userText, appState),
      });
      floatingAdvisorInput.value = "";
      appState.ui.floatingAdvisorOpen = true;
      mount();
    });
  }

  root.querySelectorAll("[data-commit-task]").forEach((button) => {
    button.addEventListener("click", () => {
      const itemId = button.dataset.commitTask;
      if (!appState.study.commitments.includes(itemId)) {
        appState.study.commitments.push(itemId);
        showStudyToast("Added to My Commitments");
      }
      mount();
    });
  });

  root.querySelectorAll("[data-remove-commitment]").forEach((button) => {
    button.addEventListener("click", () => {
      const itemId = button.dataset.removeCommitment;
      appState.study.commitments = appState.study.commitments.filter((id) => id !== itemId);
      clearTaskFromPlan(itemId);
      appState.study.plan.unscheduled = appState.study.plan.unscheduled.filter(
        (entry) => entry.id !== itemId,
      );
      showStudyToast("Removed from My Commitments");
      mount();
    });
  });

  root.querySelectorAll("[data-pref-input]").forEach((input) => {
    const handler = () => {
      const key = input.dataset.prefInput;
      if (!key) return;
      const value = input.value;
      appState.study.preferences[key] =
        key === "hoursPerDay" || key === "breakMinutes" || key === "difficultyCap"
          ? Number(value)
          : value;
      mount();
    };

    const eventName = input.tagName === "SELECT" ? "change" : "input";
    input.addEventListener(eventName, handler);
  });

  const generateScheduleButton = root.querySelector("#generateScheduleBtn");
  if (generateScheduleButton) {
    generateScheduleButton.addEventListener("click", () => {
      const committedItems = appState.study.library.filter((item) =>
        appState.study.commitments.includes(item.id),
      );
      if (committedItems.length === 0) {
        showStudyToast("Commit to at least one task first.");
        mount();
        return;
      }

      appState.study.plan = generateStudyPlan(committedItems, appState.study.preferences);
      appState.stageIndex = Math.max(appState.stageIndex, 1);
      appState.aiBot.messages.push({
        sender: "bot",
        text: "Weekly schedule generated. You can now move tasks across days and keep momentum.",
      });
      showStudyToast("My Weekly Plan is ready");
      mount();
    });
  }

  root.querySelectorAll("[data-assign-day][data-assign-task-id]").forEach((button) => {
    button.addEventListener("click", () => {
      const taskId = button.dataset.assignTaskId;
      const targetDay = button.dataset.assignDay;
      if (!taskId || !targetDay) return;

      const result = tryScheduleTaskToDay(taskId, targetDay);
      if (!result.ok) {
        showStudyToast(result.reason);
      } else {
        showStudyToast(`Added to ${targetDay}`);
      }
      mount();
    });
  });

  root.querySelectorAll("[data-move-task-id][data-current-day]").forEach((select) => {
    select.addEventListener("change", () => {
      const taskId = select.dataset.moveTaskId;
      const fromDay = select.dataset.currentDay;
      const targetDay = select.value;
      if (!taskId || !fromDay || !targetDay || fromDay === targetDay) return;

      const fromDayEntry = appState.study.plan.days.find((day) => day.day === fromDay);
      if (!fromDayEntry) return;
      const task = fromDayEntry.tasks.find((entry) => entry.id === taskId);
      if (!task) return;

      const targetDayEntry = appState.study.plan.days.find((day) => day.day === targetDay);
      if (!targetDayEntry) return;

      const blockCost = task.minutes + appState.study.preferences.breakMinutes;
      if (targetDayEntry.available < blockCost) {
        showStudyToast(`Not enough time on ${targetDay}.`);
        mount();
        return;
      }

      fromDayEntry.tasks = fromDayEntry.tasks.filter((entry) => entry.id !== taskId);
      fromDayEntry.available += blockCost;

      targetDayEntry.tasks.push({ ...task });
      targetDayEntry.available -= blockCost;

      showStudyToast(`Moved to ${targetDay}`);
      mount();
    });
  });

  root.querySelectorAll("[data-match-input]").forEach((input) => {
    const key = input.dataset.matchInput;
    if (!key) return;

    input.addEventListener("change", () => {
      appState.profile[key] = input.value;
    });
  });

  root.querySelectorAll("[data-match-step-nav]").forEach((button) => {
    button.addEventListener("click", () => {
      const direction = button.dataset.matchStepNav;
      if (direction === "next") {
        appState.match.step = Math.min(4, appState.match.step + 1);
      } else if (direction === "back") {
        appState.match.step = Math.max(1, appState.match.step - 1);
      }
      mount();
    });
  });

  const startMatchButton = root.querySelector("#startMatchBtn");
  if (startMatchButton) {
    startMatchButton.addEventListener("click", () => {
      appState.match.step = 1;
      mount();
    });
  }

  const runMatchButton = root.querySelector("#runMatchBtn");
  if (runMatchButton) {
    runMatchButton.addEventListener("click", () => {
      runMatchLoadingSequence();
    });
  }

  const rerunMatchButton = root.querySelector("#rerunMatchBtn");
  if (rerunMatchButton) {
    rerunMatchButton.addEventListener("click", () => {
      runMatchLoadingSequence();
    });
  }

  const cancelMatchButton = root.querySelector("#cancelMatchBtn");
  if (cancelMatchButton) {
    cancelMatchButton.addEventListener("click", () => {
      if (matchLoadingTimer) clearTimeout(matchLoadingTimer);
      appState.match.loading.active = false;
      appState.match.loading.cancelled = true;
      appState.match.error = "";
      mount();
    });
  }

  const retryMatchButton = root.querySelector("#retryMatchBtn");
  if (retryMatchButton) {
    retryMatchButton.addEventListener("click", () => {
      runMatchLoadingSequence();
    });
  }

  const topUpButton = root.querySelector("#topUpBtn");
  if (topUpButton) {
    topUpButton.addEventListener("click", () => {
      appState.wallet.balance += 200;
      appState.wallet.fundingSources.student += 200;
      mount();
    });
  }

  const referralButton = root.querySelector("#referralBtn");
  if (referralButton) {
    referralButton.addEventListener("click", () => {
      appState.wallet.balance += 70;
      appState.wallet.referralEarned += 70;
      appState.wallet.fundingSources.referral += 70;
      mount();
    });
  }

  const cpAddFundsButton = root.querySelector("#cpAddFundsBtn");
  if (cpAddFundsButton) {
    cpAddFundsButton.addEventListener("click", () => {
      appState.wallet.balance += 200;
      appState.wallet.fundingSources.student += 200;
      mount();
    });
  }

  const cpPaymentForm = root.querySelector("#cpPaymentForm");
  if (cpPaymentForm) {
    const cardNumberInput = cpPaymentForm.querySelector("#cpCardNumber");
    const cardExpInput = cpPaymentForm.querySelector("#cpCardExp");
    const cardCvcInput = cpPaymentForm.querySelector("#cpCardCvc");

    if (cardNumberInput) {
      cardNumberInput.addEventListener("input", () => {
        const digits = cardNumberInput.value.replace(/\D/g, "").slice(0, 16);
        cardNumberInput.value = digits.replace(/(\d{4})(?=\d)/g, "$1 ").trim();
      });
    }

    if (cardExpInput) {
      cardExpInput.addEventListener("input", () => {
        const digits = cardExpInput.value.replace(/\D/g, "").slice(0, 4);
        if (digits.length <= 2) {
          cardExpInput.value = digits;
        } else {
          cardExpInput.value = `${digits.slice(0, 2)}/${digits.slice(2)}`;
        }
      });
    }

    if (cardCvcInput) {
      cardCvcInput.addEventListener("input", () => {
        cardCvcInput.value = cardCvcInput.value.replace(/\D/g, "").slice(0, 4);
      });
    }

    cpPaymentForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const formData = new FormData(cpPaymentForm);
      const amount = Number(formData.get("amount"));
      const method = String(formData.get("method") || "stripe-card");
      const source = String(formData.get("source") || "student");
      const cardNumberRaw = String(formData.get("cardNumber") || "");
      const cardExp = String(formData.get("cardExp") || "");
      const cardCvc = String(formData.get("cardCvc") || "");
      const cardDigits = cardNumberRaw.replace(/\D/g, "");

      if (!Number.isFinite(amount) || amount < 25) {
        appState.aiBot.messages.push({
          sender: "bot",
          text: "Payment amount must be at least $25.",
        });
        mount();
        return;
      }

      if (appState.wallet.paymentStatus === "Completed") {
        appState.aiBot.messages.push({
          sender: "bot",
          text: "Enrollment is already completed. No further payment is required.",
        });
        mount();
        return;
      }

      if (method === "stripe-card") {
        if (cardDigits.length !== 16) {
          appState.aiBot.messages.push({
            sender: "bot",
            text: "Stripe mock payment failed: card number must be 16 digits.",
          });
          mount();
          return;
        }

        if (!isValidExpiry(cardExp)) {
          appState.aiBot.messages.push({
            sender: "bot",
            text: "Stripe mock payment failed: expiry date is invalid or expired.",
          });
          mount();
          return;
        }

        if (!/^\d{3,4}$/.test(cardCvc)) {
          appState.aiBot.messages.push({
            sender: "bot",
            text: "Stripe mock payment failed: CVC must be 3 or 4 digits.",
          });
          mount();
          return;
        }

        if (cardDigits === "4000000000009995") {
          appState.aiBot.messages.push({
            sender: "bot",
            text: "Stripe mock payment declined by issuer. Please use another test card.",
          });
          mount();
          return;
        }
      }

      appState.wallet.balance += amount;
      if (source === "parent") {
        appState.wallet.fundingSources.parent += amount;
      } else if (source === "scholarship") {
        appState.wallet.fundingSources.scholarship += amount;
      } else {
        appState.wallet.fundingSources.student += amount;
      }

      if (appState.wallet.paymentStatus === "Not Started") {
        appState.wallet.paymentStatus = "Funding In Progress";
      }

      appState.aiBot.messages.push({
        sender: "bot",
        text:
          method === "stripe-card"
            ? `Stripe mock payment of $${amount.toFixed(2)} approved (card ending ${cardDigits.slice(-4)}). Study Abroad Fund updated.`
            : `Payment of $${amount.toFixed(2)} received via ${method}. Study Abroad Fund updated.`,
      });
      mount();
    });
  }

  const cpInviteFriendsButton = root.querySelector("#cpInviteFriendsBtn");
  if (cpInviteFriendsButton) {
    cpInviteFriendsButton.addEventListener("click", () => {
      appState.wallet.balance += 70;
      appState.wallet.referralEarned += 70;
      appState.wallet.fundingSources.referral += 70;
      mount();
    });
  }

  const cpInviteFriendsAltButton = root.querySelector("#cpInviteFriendsBtnAlt");
  if (cpInviteFriendsAltButton) {
    cpInviteFriendsAltButton.addEventListener("click", () => {
      appState.wallet.balance += 70;
      appState.wallet.referralEarned += 70;
      appState.wallet.fundingSources.referral += 70;
      mount();
    });
  }

  const cpRequestParentSupportButton = root.querySelector("#cpRequestParentSupportBtn");
  if (cpRequestParentSupportButton) {
    cpRequestParentSupportButton.addEventListener("click", () => {
      appState.wallet.parentSupport.requested = true;
      appState.wallet.parentSupport.status = "Requested";
      appState.wallet.parentSupport.lastRequestedAt = new Date().toISOString();
      appState.aiBot.messages.push({
        sender: "bot",
        text: "Parent support request sent. You can now coordinate funding approvals together.",
      });
      mount();
    });
  }

  const cpRequestParentSupportAltButton = root.querySelector("#cpRequestParentSupportBtnAlt");
  if (cpRequestParentSupportAltButton) {
    cpRequestParentSupportAltButton.addEventListener("click", () => {
      appState.wallet.parentSupport.requested = true;
      appState.wallet.parentSupport.status = "Requested";
      appState.wallet.parentSupport.lastRequestedAt = new Date().toISOString();
      appState.aiBot.messages.push({
        sender: "bot",
        text: "Parent support request sent. You can now coordinate funding approvals together.",
      });
      mount();
    });
  }

  const cpViewPaymentPlanButton = root.querySelector("#cpViewPaymentPlanBtn");
  if (cpViewPaymentPlanButton) {
    cpViewPaymentPlanButton.addEventListener("click", () => {
      appState.aiBot.messages.push({
        sender: "bot",
        text: "Suggested payment plan: 6 weekly deposits of $677 plus referral credits.",
      });
      mount();
    });
  }

  const cpPrimaryActionButton = root.querySelector("#cpPrimaryActionBtn");
  if (cpPrimaryActionButton) {
    cpPrimaryActionButton.addEventListener("click", () => {
      const action = cpPrimaryActionButton.dataset.cpPrimaryAction;
      if (action === "complete-program-selection") {
        appState.menu.student = "journey";
        appState.journeyTab = "match";
        mount();
        return;
      }

      if (action === "continue-funding") {
        appState.wallet.balance += 200;
        appState.wallet.fundingSources.student += 200;
        mount();
        return;
      }

      if (action !== "complete-enrollment") return;

      if (appState.wallet.pendingApproval || appState.wallet.paymentStatus === "Completed") {
        appState.aiBot.messages.push({
          sender: "bot",
          text: "Enrollment is already submitted or completed.",
        });
        mount();
        return;
      }

      if (!appState.match.lastRun || appState.match.selectedIndex === null) {
        appState.aiBot.messages.push({
          sender: "bot",
          text: "Complete AI Match and pick a program before enrollment.",
        });
        mount();
        return;
      }

      if (appState.wallet.balance < appState.wallet.tripCost) {
        const shortfall = appState.wallet.tripCost - appState.wallet.balance;
        appState.aiBot.messages.push({
          sender: "bot",
          text: `You still need $${shortfall.toFixed(2)} in Citizen Pass before enrollment.`,
        });
        mount();
        return;
      }

      appState.wallet.paymentStatus = "Pending Parent Approval";
      appState.wallet.pendingApproval = true;
      appState.wallet.parentApproved = false;
      appState.stageIndex = 3;
      mount();
    });
  }

  const applyPayButton = root.querySelector("#applyPayBtn");
  if (applyPayButton) {
    applyPayButton.addEventListener("click", () => {
      if (!appState.match.lastRun) {
        appState.aiBot.messages.push({
          sender: "bot",
          text: "Run AI Match first so I can recommend the best-fit program before payment.",
        });
        mount();
        return;
      }

      if (appState.match.selectedIndex === null) {
        appState.aiBot.messages.push({
          sender: "bot",
          text: "Select a recommended program first, then continue to payment.",
        });
        mount();
        return;
      }

      if (appState.wallet.pendingApproval || appState.wallet.paymentStatus === "Completed") {
        appState.aiBot.messages.push({
          sender: "bot",
          text: "Payment is already in progress or completed.",
        });
        mount();
        return;
      }

      if (appState.wallet.balance < appState.wallet.tripCost) {
        const shortfall = appState.wallet.tripCost - appState.wallet.balance;
        appState.aiBot.messages.push({
          sender: "bot",
          text: `You still need $${shortfall.toFixed(2)} in Citizen Pass before applying.`,
        });
        mount();
        return;
      }

      appState.wallet.paymentStatus = "Pending Parent Approval";
      appState.wallet.pendingApproval = true;
      appState.wallet.parentApproved = false;
      appState.stageIndex = 3;
      mount();
    });
  }

  const shareParentButton = root.querySelector("#shareParentBtn");
  if (shareParentButton) {
    shareParentButton.addEventListener("click", () => {
      appState.parentBridge.invited = true;
      appState.parentBridge.lastSharedAt = new Date().toISOString();
      appState.aiBot.messages.push({
        sender: "bot",
        text: "Aspiration summary shared. Parent View now includes your study readiness and recommended pathway.",
      });
      mount();
    });
  }

  root.querySelectorAll("[data-select-program-id]").forEach((button) => {
    button.addEventListener("click", () => {
      const programId = button.dataset.selectProgramId;
      const targetIndex = appState.match.results.findIndex((program) => program.id === programId);
      if (targetIndex === -1) return;
      appState.match.selectedIndex = targetIndex;
      appState.stageIndex = Math.max(appState.stageIndex, 2);
      mount();
    });
  });

  root.querySelectorAll("[data-save-program-id]").forEach((button) => {
    button.addEventListener("click", () => {
      const programId = button.dataset.saveProgramId;
      if (!programId) return;

      if (appState.match.shortlistIds.includes(programId)) {
        appState.match.shortlistIds = appState.match.shortlistIds.filter((id) => id !== programId);
      } else {
        appState.match.shortlistIds = [...appState.match.shortlistIds, programId];
      }
      persistMatchShortlist();
      mount();
    });
  });

  root.querySelectorAll("[data-compare-program-id]").forEach((button) => {
    button.addEventListener("click", () => {
      const programId = button.dataset.compareProgramId;
      if (!programId) return;

      if (appState.match.compareIds.includes(programId)) {
        appState.match.compareIds = appState.match.compareIds.filter((id) => id !== programId);
      } else if (appState.match.compareIds.length < 3) {
        appState.match.compareIds = [...appState.match.compareIds, programId];
      }
      mount();
    });
  });

  const openCompareButton = root.querySelector("#openCompareBtn");
  if (openCompareButton) {
    openCompareButton.addEventListener("click", () => {
      if (appState.match.compareIds.length < 2) return;
      appState.match.compareOpen = !appState.match.compareOpen;
      mount();
    });
  }

  const clearCompareButton = root.querySelector("#clearCompareBtn");
  if (clearCompareButton) {
    clearCompareButton.addEventListener("click", () => {
      appState.match.compareIds = [];
      appState.match.compareOpen = false;
      mount();
    });
  }

  const aiBotForm = root.querySelector("#aiBotForm");
  const aiBotInput = root.querySelector("#aiBotInput");

  if (aiBotForm && aiBotInput) {
    aiBotForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const userText = aiBotInput.value.trim();
      if (!userText) return;

      appState.aiBot.messages.push({ sender: "user", text: userText });
      appState.aiBot.messages.push({
        sender: "bot",
        text: generateAdvisorReply(userText, appState),
      });

      aiBotInput.value = "";
      mount();
    });
  }

  root.querySelectorAll("[data-bot-prompt]").forEach((button) => {
    button.addEventListener("click", () => {
      const userText = button.dataset.botPrompt;
      appState.aiBot.messages.push({ sender: "user", text: userText });
      appState.aiBot.messages.push({
        sender: "bot",
        text: generateAdvisorReply(userText, appState),
      });
      mount();
    });
  });

  const cohortButton = root.querySelector("#cohortBtn");
  if (cohortButton) {
    cohortButton.addEventListener("click", () => {
      appState.community.joinedCohort = true;
      appState.stageIndex = Math.max(appState.stageIndex, 4);
      appState.community.feed = [
        {
          id: `fd-${Date.now()}`,
          type: "member",
          text: "John Doe joined the Barcelona Cohort.",
          time: "just now",
        },
        ...appState.community.feed,
      ];
      mount();
    });
  }

  const communityPostForm = root.querySelector("#communityPostForm");
  const communityPostInput = root.querySelector("#communityPostInput");
  if (communityPostForm && communityPostInput) {
    communityPostForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const text = communityPostInput.value.trim();
      if (!text) return;

      appState.community.feed = [
        {
          id: `fd-${Date.now()}`,
          type: "post",
          text: `John: ${text}`,
          time: "just now",
        },
        ...appState.community.feed,
      ];
      communityPostInput.value = "";
      mount();
    });
  }

  const joinParentCommunityButton = root.querySelector("#joinParentCommunityBtn");
  if (joinParentCommunityButton) {
    joinParentCommunityButton.addEventListener("click", () => {
      appState.community.joinedParentCommunity = true;
      appState.community.feed = [
        {
          id: `fd-${Date.now()}`,
          type: "milestone",
          text: "Parent community access enabled for your family.",
          time: "just now",
        },
        ...appState.community.feed,
      ];
      mount();
    });
  }

  const askAlumniButton = root.querySelector("#askAlumniBtn");
  if (askAlumniButton) {
    askAlumniButton.addEventListener("click", () => {
      appState.aiBot.messages.push({
        sender: "bot",
        text: "Alumni panel opened. Start with: housing tips, first-week checklist, or internship advice.",
      });
      mount();
    });
  }

  const approveButton = root.querySelector("#approveBtn");
  if (approveButton) {
    approveButton.addEventListener("click", () => {
      if (!appState.wallet.pendingApproval) return;

      appState.wallet.pendingApproval = false;
      appState.wallet.parentApproved = true;
      appState.wallet.parentSupport.approved = true;
      appState.wallet.parentSupport.status = "Approved";
      appState.wallet.paymentStatus = "Completed";
      appState.stageIndex = 4;
      mount();
    });
  }

  const limitInput = root.querySelector("#limitInput");
  if (limitInput) {
    limitInput.addEventListener("input", () => {
      appState.wallet.dailyLimit = Number(limitInput.value);
      mount();
    });
  }

  const gamblingToggle = root.querySelector("#gamblingToggle");
  if (gamblingToggle) {
    gamblingToggle.addEventListener("change", () => {
      appState.wallet.gamblingBlocked = gamblingToggle.checked;
      mount();
    });
  }

  const alertsToggle = root.querySelector("#alertsToggle");
  if (alertsToggle) {
    alertsToggle.addEventListener("change", () => {
      appState.wallet.safetyAlerts = alertsToggle.checked;
      mount();
    });
  }
}

loadMatchShortlist();
mount();
