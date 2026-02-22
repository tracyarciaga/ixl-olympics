export const LOADING_STAGES = [
  "Analyzing your goals...",
  "Checking budget fit...",
  "Finding best timeline match...",
  "Ranking programs...",
];

function fieldOption(label, value, current) {
  return `<option value="${value}" ${current === value ? "selected" : ""}>${label}</option>`;
}

function renderWizardStep(step, profile) {
  if (step === 1) {
    return `
      <label>
        What are you optimizing for?
        <select name="career" data-match-input="career">
          ${fieldOption("Career growth", "ai", profile.career)}
          ${fieldOption("Language learning", "language", profile.career)}
          ${fieldOption("Cultural immersion", "culture", profile.career)}
          ${fieldOption("Healthcare impact", "health", profile.career)}
          ${fieldOption("Sustainability action", "sustainability", profile.career)}
        </select>
      </label>
    `;
  }

  if (step === 2) {
    return `
      <label>
        Budget range
        <select name="budget" data-match-input="budget">
          ${fieldOption("Under $4,000", "low", profile.budget)}
          ${fieldOption("$4,000-$6,000", "mid", profile.budget)}
          ${fieldOption("$6,000+", "high", profile.budget)}
        </select>
      </label>
    `;
  }

  if (step === 3) {
    return `
      <label>
        Duration
        <select name="duration" data-match-input="duration">
          ${fieldOption("2-4 weeks", "short", profile.duration)}
          ${fieldOption("1-2 months", "medium", profile.duration)}
          ${fieldOption("Semester", "long", profile.duration)}
        </select>
      </label>
      <label>
        Travel style
        <select name="style" data-match-input="style">
          ${fieldOption("Cohort-focused", "cohort", profile.style)}
          ${fieldOption("Independent", "independent", profile.style)}
          ${fieldOption("Hybrid", "hybrid", profile.style)}
        </select>
      </label>
    `;
  }

  return `
    <label>
      Location preference (optional)
      <select name="location" data-match-input="location">
        ${fieldOption("Anywhere", "any", profile.location)}
        ${fieldOption("Europe", "europe", profile.location)}
        ${fieldOption("Asia", "asia", profile.location)}
        ${fieldOption("Americas", "americas", profile.location)}
      </select>
    </label>
  `;
}

function renderLoadingState(state) {
  const stages = LOADING_STAGES.map(
    (label, index) =>
      `<li class="${index <= state.match.loading.stageIndex ? "active" : ""}">${label}</li>`,
  ).join("");

  return `
    <article class="match-loading" role="status" aria-live="polite">
      <h3>Building your personalized recommendations</h3>
      <ol>${stages}</ol>
      <button type="button" id="cancelMatchBtn">Cancel</button>
    </article>
  `;
}

function renderTopMatch(program, state, isSelected, isSaved, isCompared) {
  const compareLimitReached = state.match.compareIds.length >= 3 && !isCompared;
  return `
    <article class="top-match-card">
      <span class="match-badge">Top match for you</span>
      <h3>${program.title}</h3>
      <p class="small">${program.location} · ${program.durationLabel} · ${program.estimatedCost}</p>
      <div class="match-confidence-row">
        <strong>${program.fit}% match</strong>
        <span class="confidence-pill">${program.confidence}</span>
      </div>
      <div class="reason-list">
        ${program.reasons.map((reason) => `<p class="small">• ${reason}</p>`).join("")}
      </div>
      <details>
        <summary>Why this recommendation?</summary>
        <ul class="small">
          <li>Travel style: ${program.styleLabel}</li>
          <li>Estimated cost: ${program.estimatedCost}</li>
          <li>Primary outcome: ${program.outcomes}</li>
        </ul>
      </details>
      <p class="small"><strong>Next:</strong> choose 1 program to continue to funding & application.</p>
      <div class="action-row">
        <button class="primary" data-select-program-id="${program.id}" ${isSelected ? "disabled" : ""}>
          ${isSelected ? "Chosen" : "Choose this program"}
        </button>
        <button data-compare-program-id="${program.id}" ${compareLimitReached ? "disabled" : ""}>${isCompared ? "Remove Compare" : "Compare"}</button>
        <button data-save-program-id="${program.id}">${isSaved ? "Saved" : "Save"}</button>
      </div>
    </article>
  `;
}

function renderOtherMatches(programs, state) {
  if (programs.length === 0) return "";

  return `
    <section class="other-matches">
      <h3>Other strong options</h3>
      <div class="match-cards">
        ${programs
          .map((program, index) => {
            const resultIndex = index + 1;
            const isSelected = state.match.results[state.match.selectedIndex]?.id === program.id;
            const isSaved = state.match.shortlistIds.includes(program.id);
            const isCompared = state.match.compareIds.includes(program.id);
            const compareLimitReached = state.match.compareIds.length >= 3 && !isCompared;
            return `
              <article class="match-card ${isSelected ? "is-selected" : ""}">
                <span class="match-role">${program.roleLabel}</span>
                <h4>${program.title}</h4>
                <p class="small">${program.location} · ${program.durationLabel} · ${program.styleLabel}</p>
                <div class="match-confidence-row">
                  <strong>${program.fit}% match</strong>
                  <span class="confidence-pill">${program.confidence}</span>
                </div>
                <p class="small">${program.reasons[0]}</p>
                <div class="action-row">
                  <button class="primary" data-select-program-id="${program.id}" ${isSelected ? "disabled" : ""}>
                    ${isSelected ? "Chosen" : "Choose this program"}
                  </button>
                  <button data-compare-program-id="${program.id}" ${compareLimitReached ? "disabled" : ""}>${isCompared ? "Remove Compare" : "Compare"}</button>
                  <button data-save-program-id="${program.id}">${isSaved ? "Saved" : "Save"}</button>
                </div>
              </article>
            `;
          })
          .join("")}
      </div>
    </section>
  `;
}

function renderComparePanel(state) {
  if (state.match.compareIds.length === 0) return "";

  const selected = state.match.results.filter((program) =>
    state.match.compareIds.includes(program.id),
  );

  return `
    <section class="compare-panel ${state.match.compareOpen ? "open" : ""}">
      <div class="section-head">
        <h3>Compare Programs (${state.match.compareIds.length})</h3>
        <div class="action-row">
          <button id="openCompareBtn" ${state.match.compareIds.length < 2 ? "disabled" : ""}>
            ${state.match.compareOpen ? "Hide Compare" : "Open Compare"}
          </button>
          <button id="clearCompareBtn">Clear</button>
        </div>
      </div>
      ${
        state.match.compareIds.length < 2
          ? `<p class="small">Select at least 2 programs to compare.</p>`
          : ""
      }
      ${
        state.match.compareOpen && selected.length >= 2
          ? `
            <div class="compare-grid">
              ${selected
                .map(
                  (program) => `
                    <article class="compare-card">
                      <h4>${program.title}</h4>
                      <p class="small">${program.location}</p>
                      <p class="small"><strong>Match:</strong> ${program.fit}% (${program.confidence})</p>
                      <p class="small"><strong>Cost:</strong> ${program.estimatedCost}</p>
                      <p class="small"><strong>Duration:</strong> ${program.durationLabel}</p>
                      <p class="small"><strong>Travel style:</strong> ${program.styleLabel}</p>
                      <p class="small"><strong>Outcome:</strong> ${program.outcomes}</p>
                      <p class="small"><strong>Why:</strong> ${program.reasons[0]}</p>
                    </article>
                  `,
                )
                .join("")}
            </div>
          `
          : ""
      }
    </section>
  `;
}

function renderShortlist(state) {
  if (state.match.shortlistIds.length === 0) {
    return `<p class="small">No saved programs yet. Save options to revisit later.</p>`;
  }

  const saved = state.match.shortlistIds
    .map((id) => {
      const fromResults = state.match.results.find((program) => program.id === id);
      if (fromResults) return fromResults;

      const fromLibrary = samplePrograms.find((program) => program.id === id);
      if (!fromLibrary) return null;

      return {
        id: fromLibrary.id,
        title: fromLibrary.title,
        location: fromLibrary.location,
        durationLabel: fromLibrary.durationLabel,
      };
    })
    .filter(Boolean);

  return `
    <ul class="shortlist">
      ${saved
        .map(
          (program) => `
            <li>
              <strong>${program.title}</strong>
              <span class="small">${program.location} · ${program.durationLabel}</span>
              <button data-save-program-id="${program.id}">Remove</button>
            </li>
          `,
        )
        .join("")}
    </ul>
  `;
}

function renderRefinePanel(state) {
  if (!state.match.lastRun) return "";

  return `
    <details class="refine-panel">
      <summary>Refine your preferences</summary>
      <div class="form-grid">
        <label>
          Budget range
          <select data-match-input="budget">
            ${fieldOption("Under $4,000", "low", state.profile.budget)}
            ${fieldOption("$4,000-$6,000", "mid", state.profile.budget)}
            ${fieldOption("$6,000+", "high", state.profile.budget)}
          </select>
        </label>
        <label>
          Duration
          <select data-match-input="duration">
            ${fieldOption("2-4 weeks", "short", state.profile.duration)}
            ${fieldOption("1-2 months", "medium", state.profile.duration)}
            ${fieldOption("Semester", "long", state.profile.duration)}
          </select>
        </label>
        <label>
          Travel style
          <select data-match-input="style">
            ${fieldOption("Cohort-focused", "cohort", state.profile.style)}
            ${fieldOption("Independent", "independent", state.profile.style)}
            ${fieldOption("Hybrid", "hybrid", state.profile.style)}
          </select>
        </label>
      </div>
      <div class="action-row">
        <button id="rerunMatchBtn" class="primary">Update Recommendations</button>
      </div>
    </details>
  `;
}

export function renderMatchModule(state) {
  const top = state.match.results[0];
  const others = state.match.results.slice(1);
  const currentStep = state.match.step;

  return `
    <section class="section match-advisor">
      <div class="section-head">
        <h2>AI Match Advisor</h2>
        <p class="small mb-0">We'll guide you to a confident program decision.</p>
      </div>

      <article class="match-wizard">
        <div class="wizard-header">
          <strong>Step ${currentStep} of 4</strong>
          <p class="small mb-0">${
            currentStep === 1
              ? "Tell us what you want to optimize."
              : currentStep === 2
                ? "Set your comfort budget."
                : currentStep === 3
                  ? "Define your timeline and travel style."
                  : "Add optional location preference."
          }</p>
        </div>
        <div class="form-grid">
          ${renderWizardStep(currentStep, state.profile)}
        </div>
        <div class="action-row">
          <button type="button" data-match-step-nav="back" ${currentStep === 1 ? "disabled" : ""}>Back</button>
          ${
            currentStep < 4
              ? `<button type="button" class="primary" data-match-step-nav="next">Next</button>`
              : `<button type="button" class="primary" id="runMatchBtn">Find My Best Programs</button>`
          }
        </div>
      </article>

      ${
        !state.match.hasStarted && !state.match.loading.active
          ? `<article class="match-empty">
              <p class="small">Start matching to see your top-fit programs with personalized reasons.</p>
              <button id="startMatchBtn" class="primary">Start matching</button>
            </article>`
          : ""
      }

      ${state.match.loading.active ? renderLoadingState(state) : ""}

      ${
        state.match.error
          ? `<article class="match-error">
              <p class="small">${state.match.error}</p>
              <button id="retryMatchBtn">Retry</button>
            </article>`
          : ""
      }

      ${
        state.match.lastRun && !state.match.loading.active
          ? `
            ${renderRefinePanel(state)}
            ${
              top
                ? renderTopMatch(top, state, state.match.results[state.match.selectedIndex]?.id === top.id, state.match.shortlistIds.includes(top.id), state.match.compareIds.includes(top.id))
                : `<article class="match-empty"><p class="small">No results found. Try widening budget or duration.</p></article>`
            }
            ${renderOtherMatches(others, state)}
            ${renderComparePanel(state)}
            <section class="shortlist-panel">
              <h3>Saved Programs</h3>
              ${renderShortlist(state)}
            </section>
          `
          : ""
      }
    </section>
  `;
}

import { samplePrograms } from "../data/programs.js";
