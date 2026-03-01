function renderChecklist(state) {
  const requiredCount = state.application.checklist.filter((item) => item.required).length;
  const completedRequired = state.application.checklist.filter(
    (item) => item.required && item.completed,
  ).length;

  return `
    <article class="section">
      <div class="section-head">
        <h2>Application Checklist</h2>
        <p class="small mb-0">${completedRequired}/${requiredCount} required items complete</p>
      </div>
      <ul class="planner-list">
        ${state.application.checklist
          .map(
            (item) => `
              <li class="planner-item">
                <div>
                  <strong>${item.label}</strong>
                  <p class="small mb-0">${item.owner === "parent" ? "Parent action" : "Student action"}</p>
                </div>
                <button
                  type="button"
                  data-application-toggle="${item.id}"
                  ${state.role === "student" && item.owner === "parent" ? "disabled" : ""}
                >
                  ${item.completed ? "Mark Incomplete" : "Mark Complete"}
                </button>
              </li>
            `,
          )
          .join("")}
      </ul>
    </article>
  `;
}

function renderTimeline(state) {
  return `
    <article class="section">
      <div class="section-head">
        <h2>Timeline</h2>
      </div>
      <ul class="planner-list">
        ${state.application.timeline
          .map(
            (event) => `
              <li class="planner-item">
                <div>
                  <strong>${event.label}</strong>
                  <p class="small mb-0">${event.at}</p>
                </div>
                <span class="small">${event.status}</span>
              </li>
            `,
          )
          .join("")}
      </ul>
    </article>
  `;
}

function renderHistory(state) {
  return `
    <article class="section">
      <div class="section-head">
        <h2>Application Notes</h2>
      </div>
      <ul class="planner-list">
        ${state.application.history
          .slice(-5)
          .reverse()
          .map((entry) => `<li class="planner-item"><p class="small mb-0">${entry}</p></li>`)
          .join("")}
      </ul>
    </article>
  `;
}

export function renderApplicationModule(state) {
  return `
    <section class="application-module">
      <article class="section">
        <p class="kicker mb-1">Apply</p>
        <h2>${state.application.status}</h2>
        <p class="small mb-2"><strong>Next action:</strong> ${state.application.nextAction}</p>
        <div class="action-row">
          <button id="submitApplicationBtn" class="primary">Submit Application</button>
          <button id="advanceApplicationBtn" ${state.application.status === "Submitted" || state.application.status === "In Review" ? "" : "disabled"}>
            Advance Review
          </button>
        </div>
      </article>
      ${renderChecklist(state)}
      ${renderTimeline(state)}
      ${renderHistory(state)}
    </section>
  `;
}
