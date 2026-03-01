import { appState } from "./state/app-state.js";
import { renderAdminApp } from "./ui/render-admin-shell.js";

const root = document.getElementById("app");

const adminState = {
  menu: "command-center",
  severityFilter: "all",
};

function snapshotFromState() {
  return {
    riskCases: appState.ops.queue,
    workflowRuns: appState.ops.workflowEvents,
    wallet: appState.wallet,
    application: appState.application,
    applicationChecklist: appState.application.checklist,
    travel: appState.travel,
    persona: appState.persona,
  };
}

function pushWorkflowEvent(job, state) {
  appState.ops.workflowEvents.push({
    id: `wf-admin-${Date.now()}`,
    job,
    state,
    at: new Date().toLocaleString(),
  });
}

function mount() {
  const snapshot = snapshotFromState();
  root.innerHTML = renderAdminApp(snapshot, adminState);

  root.querySelectorAll("[data-admin-menu]").forEach((button) => {
    button.addEventListener("click", () => {
      const target = button.dataset.adminMenu;
      if (!target) return;
      adminState.menu = target;
      mount();
    });
  });

  const severityFilter = root.querySelector("#adminSeverityFilter");
  if (severityFilter) {
    severityFilter.addEventListener("change", () => {
      adminState.severityFilter = severityFilter.value;
      mount();
    });
  }

  root.querySelectorAll("[data-admin-resolve]").forEach((button) => {
    button.addEventListener("click", () => {
      const caseId = button.dataset.adminResolve;
      const riskCase = appState.ops.queue.find((entry) => entry.id === caseId);
      if (!riskCase) return;
      riskCase.status = "resolved";
      pushWorkflowEvent("risk-case", "resolved");
      mount();
    });
  });

  root.querySelectorAll("[data-admin-escalate]").forEach((button) => {
    button.addEventListener("click", () => {
      const caseId = button.dataset.adminEscalate;
      const riskCase = appState.ops.queue.find((entry) => entry.id === caseId);
      if (!riskCase) return;
      riskCase.status = "escalated";
      pushWorkflowEvent("advisor-escalation", "queued");
      mount();
    });
  });

  root.querySelectorAll("[data-admin-retry-run]").forEach((button) => {
    button.addEventListener("click", () => {
      const runId = button.dataset.adminRetryRun;
      const run = appState.ops.workflowEvents.find((entry) => entry.id === runId);
      if (!run) return;
      pushWorkflowEvent(`${run.job}-retry`, "completed");
      mount();
    });
  });
}

mount();
