export function renderOpsModule(state) {
  const openQueue = state.ops.queue.filter((item) => item.status === "open");
  const escalatedCount = state.ops.queue.filter((item) => item.status === "escalated").length;

  return `
    <section class="section">
      <h2>AI Ops Workflows (n8n)</h2>
      <div class="kpi">
        <div><span class="small">Application Stage</span><strong>${state.application.status}</strong></div>
        <div><span class="small">Nudge Engine</span><strong>${state.workflow.nudge}</strong></div>
        <div><span class="small">Advisor Escalation</span><strong>${state.workflow.advisor}</strong></div>
      </div>
      <p class="small">Current risk state: ${state.metrics.risk}</p>

      <article class="section mt-3">
        <div class="section-head">
          <h3>Advisor Queue</h3>
        </div>
        <div class="kpi">
          <div><span class="small">Open Cases</span><strong>${openQueue.length}</strong></div>
          <div><span class="small">Escalated</span><strong>${escalatedCount}</strong></div>
        </div>
        <ul class="planner-list">
          ${state.ops.queue
            .map(
              (item) => `
                <li class="planner-item">
                  <div>
                    <strong>${item.student}</strong>
                    <p class="small mb-0">${item.reason}</p>
                    <p class="small mb-0">Severity: ${item.severity} · SLA: ${item.slaMinutes}m · Status: ${item.status}</p>
                  </div>
                  <div class="action-row">
                    <button data-resolve-risk="${item.id}" ${item.status !== "open" ? "disabled" : ""}>Resolve</button>
                    <button data-escalate-risk="${item.id}" ${item.status !== "open" ? "disabled" : ""}>Escalate</button>
                  </div>
                </li>
              `,
            )
            .join("")}
        </ul>
      </article>

      <article class="section mt-3">
        <div class="section-head">
          <h3>Workflow Event Log</h3>
        </div>
        <ul class="planner-list">
          ${state.ops.workflowEvents
            .slice(-6)
            .reverse()
            .map(
              (event) => `
                <li class="planner-item">
                  <p class="small mb-0"><strong>${event.job}</strong> · ${event.state} · ${event.at}</p>
                </li>
              `,
            )
            .join("")}
        </ul>
      </article>

      <article class="section mt-3">
        <div class="section-head">
          <h3>KPI Event Tracker</h3>
        </div>
        <p class="small">Tracked prototype events: <strong>${state.analytics.events.length}</strong></p>
        <ul class="planner-list">
          ${state.analytics.events
            .slice(-5)
            .reverse()
            .map(
              (event) => `
                <li class="planner-item">
                  <p class="small mb-0"><strong>${event.type}</strong> · ${event.detail} · ${new Date(event.at).toLocaleString()}</p>
                </li>
              `,
            )
            .join("")}
        </ul>
      </article>
    </section>
  `;
}
