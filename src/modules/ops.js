export function renderOpsModule(state) {
  return `
    <section class="card section">
      <h2>AI Ops Workflows (n8n)</h2>
      <div class="kpi">
        <div><span class="small">Document Collection</span><strong>${state.workflow.docs}</strong></div>
        <div><span class="small">Nudge Engine</span><strong>${state.workflow.nudge}</strong></div>
        <div><span class="small">Advisor Escalation</span><strong>${state.workflow.advisor}</strong></div>
      </div>
      <p class="small">Current risk state: ${state.metrics.risk}</p>
    </section>
  `;
}
