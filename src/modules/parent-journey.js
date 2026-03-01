export function renderParentJourneyModule(state) {
  if (state.role !== "parent") {
    return "";
  }

  const selectedProgram =
    state.match.selectedIndex !== null
      ? state.match.results[state.match.selectedIndex]
      : null;

  const careerLabelMap = {
    ai: "AI & Technology",
    health: "Healthcare",
    sustainability: "Sustainability",
    language: "Language & Culture",
    culture: "Cultural Immersion",
  };
  const careerGoal = careerLabelMap[state.profile.career] || "Global Pathway";

  return `
    <section class="card section">
      <h2>Student Journey Snapshot</h2>
      <p class="small">Visibility into the student’s goals, readiness, and current application stage.</p>
      <div class="aspiration-card">
        <h3>Aspiration Summary</h3>
        ${
          state.parentBridge.invited
            ? `
            <p class="small"><strong>Goal:</strong> ${careerGoal}</p>
            <p class="small"><strong>Study Readiness:</strong> ${state.metrics.studyReadiness}</p>
            <p class="small"><strong>Match Confidence:</strong> ${state.metrics.matchConfidence}</p>
            <p class="small"><strong>Recommended Program:</strong> ${selectedProgram ? selectedProgram.title : "Pending selection"}</p>
            <p class="small"><strong>Why this fit:</strong> ${selectedProgram ? selectedProgram.reason : "Run AI Match to generate rationale."}</p>
            `
            : `<p class="small">No aspiration summary shared yet. Ask your student to tap "Share Aspiration with Parent."</p>`
        }
      </div>
      <div class="kpi">
        <div><span class="small">Application Stage</span><strong>${state.application.status}</strong></div>
        <div><span class="small">Payment Status</span><strong>${state.wallet.paymentStatus}</strong></div>
        <div><span class="small">Next Support Action</span><strong>${state.workflow.nudge}</strong></div>
      </div>
      <div class="kpi mt-2">
        <div><span class="small">Itinerary</span><strong>${state.travel.itineraryStatus}</strong></div>
        <div><span class="small">Last Check-In</span><strong>${state.travel.lastCheckInAt || "Not started"}</strong></div>
        <div><span class="small">Safety Level</span><strong>${state.travel.safetyLevel}</strong></div>
      </div>
    </section>
  `;
}
