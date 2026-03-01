function formatPercent(value) {
  return `${Math.round(value)}%`;
}

function renderCommandCenter(snapshot) {
  const openCases = snapshot.riskCases.filter((item) => item.status === "open").length;
  const escalatedCases = snapshot.riskCases.filter((item) => item.status === "escalated").length;
  const pendingApprovals = snapshot.wallet.pendingApproval ? 1 : 0;
  const trustBuilderFailures = snapshot.workflowRuns.filter(
    (run) => run.job.includes("trust") && run.state === "failed",
  ).length;
  const parentChecklistPending = snapshot.applicationChecklist.filter(
    (item) => item.owner === "parent" && !item.completed,
  ).length;
  const safetyMissed = snapshot.travel.missedCheckIns;

  return `
    <section class="section">
      <div class="section-head">
        <h2>Command Center</h2>
      </div>
      <div class="kpi admin-kpi-grid">
        <div><span class="small">Open Risk Cases</span><strong>${openCases}</strong></div>
        <div><span class="small">Escalated Cases</span><strong>${escalatedCases}</strong></div>
        <div><span class="small">Pending Parent Approvals</span><strong>${pendingApprovals}</strong></div>
        <div><span class="small">Parent Checklist Pending</span><strong>${parentChecklistPending}</strong></div>
        <div><span class="small">Missed Check-ins</span><strong>${safetyMissed}</strong></div>
        <div><span class="small">Trust Builder Failures</span><strong>${trustBuilderFailures}</strong></div>
      </div>
    </section>
    <section class="section">
      <div class="section-head">
        <h2>Top KPIs</h2>
      </div>
      <div class="kpi admin-kpi-grid">
        <div><span class="small">Application Status</span><strong>${snapshot.application.status}</strong></div>
        <div><span class="small">Payment Completion</span><strong>${snapshot.wallet.paymentStatus}</strong></div>
        <div><span class="small">Readiness (Maya)</span><strong>${formatPercent(snapshot.persona.maya.travelReadinessScore || 0)}</strong></div>
        <div><span class="small">Alumni Access (Leo)</span><strong>${snapshot.persona.leo.networkAccess}</strong></div>
      </div>
    </section>
  `;
}

function renderRiskQueue(snapshot, adminState) {
  const rows = snapshot.riskCases
    .filter((item) => (adminState.severityFilter === "all" ? true : item.severity === adminState.severityFilter))
    .map(
      (item) => `
        <tr>
          <td>${item.id}</td>
          <td>${item.student}</td>
          <td>${item.severity}</td>
          <td>${item.reason}</td>
          <td>${item.slaMinutes}m</td>
          <td>${item.status}</td>
          <td>
            <div class="action-row">
              <button data-admin-resolve="${item.id}" ${item.status !== "open" ? "disabled" : ""}>Resolve</button>
              <button data-admin-escalate="${item.id}" ${item.status !== "open" ? "disabled" : ""}>Escalate</button>
            </div>
          </td>
        </tr>
      `,
    )
    .join("");

  return `
    <section class="section">
      <div class="section-head">
        <h2>Risk Queue</h2>
        <label class="small">
          Severity
          <select id="adminSeverityFilter">
            <option value="all" ${adminState.severityFilter === "all" ? "selected" : ""}>All</option>
            <option value="high" ${adminState.severityFilter === "high" ? "selected" : ""}>High</option>
            <option value="medium" ${adminState.severityFilter === "medium" ? "selected" : ""}>Medium</option>
            <option value="low" ${adminState.severityFilter === "low" ? "selected" : ""}>Low</option>
          </select>
        </label>
      </div>
      <div class="admin-table-wrap">
        <table class="admin-table">
          <thead>
            <tr>
              <th>Case</th>
              <th>Student</th>
              <th>Severity</th>
              <th>Reason</th>
              <th>SLA</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>${rows || `<tr><td colspan="7">No risk cases for this filter.</td></tr>`}</tbody>
        </table>
      </div>
    </section>
  `;
}

function renderWorkflowRuns(snapshot) {
  const rows = snapshot.workflowRuns
    .slice()
    .reverse()
    .map(
      (run) => `
        <tr>
          <td>${run.job}</td>
          <td>${run.state}</td>
          <td>${run.at}</td>
          <td><button data-admin-retry-run="${run.id}">Retry</button></td>
        </tr>
      `,
    )
    .join("");

  return `
    <section class="section">
      <div class="section-head">
        <h2>Workflow Control</h2>
      </div>
      <div class="admin-table-wrap">
        <table class="admin-table">
          <thead>
            <tr>
              <th>Workflow</th>
              <th>Status</th>
              <th>Timestamp</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
    </section>
  `;
}

export function renderAdminApp(snapshot, adminState) {
  const menu = [
    { id: "command-center", label: "Command Center" },
    { id: "risk-queue", label: "Risk Queue" },
    { id: "workflows", label: "Workflow Control" },
  ];

  const nav = menu
    .map(
      (item) => `
        <button class="side-menu-link ${adminState.menu === item.id ? "active" : ""}" data-admin-menu="${item.id}">
          <span>${item.label}</span>
        </button>
      `,
    )
    .join("");

  const content =
    adminState.menu === "risk-queue"
      ? renderRiskQueue(snapshot, adminState)
      : adminState.menu === "workflows"
        ? renderWorkflowRuns(snapshot)
        : renderCommandCenter(snapshot);

  return `
    <div class="app-shell container-xxl py-3">
      <div class="dashboard-frame row g-3 align-items-start">
        <aside class="col-12 col-lg-3">
          <div class="side-panel admin-side-panel">
            <div class="side-panel-head">
              <div class="brand-mark">
                <h1 class="mb-0">ciee</h1>
                <p class="mb-0">Admin Console</p>
              </div>
            </div>
            <div class="side-menu">${nav}</div>
          </div>
        </aside>
        <main class="col-12 col-lg-9 content">
          <section class="top-utility section p-3">
            <div class="workspace-head">
              <h2 class="mb-0">Operations Console</h2>
              <p class="small mb-0">Lifecycle operations across Student, Parent, and Alumni journeys.</p>
            </div>
          </section>
          ${content}
        </main>
      </div>
    </div>
  `;
}
