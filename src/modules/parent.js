export function renderParentModule(state) {
  if (state.role !== "parent") {
    return "";
  }

  const pre = state.parentProfile.roi.preDeparture;
  const post = state.parentProfile.roi.postReturn;
  const maxRoi = Math.max(pre, post, 100);
  const ambassadors = state.parentProfile.parentAmbassadors;

  return `
    <section class="section parent-trust-hub">
      <div class="section-head">
        <h2>Parental Trust and Control</h2>
      </div>

      <section class="parent-trust-grid">
        <article class="trust-glass safety-pulse-card">
          <h3>Safety Pulse</h3>
          <p class="small mb-1"><strong>Location:</strong> ${state.parentProfile.safety.city}</p>
          <p class="small mb-1"><strong>Coordinates:</strong> ${state.parentProfile.safety.coordinates}</p>
          <div class="safety-map">
            <div class="map-dot" aria-hidden="true"></div>
            <p class="small mb-0">Live location pulse active</p>
          </div>
          <p class="small mb-1"><strong>Status:</strong> ${state.parentProfile.safety.status}</p>
          <p class="small mb-1"><strong>Support:</strong> ${state.parentProfile.safety.supportContact}</p>
          <p class="small mb-2"><strong>Last updated:</strong> ${state.parentProfile.safety.lastUpdated}</p>
          <button id="sendCheckinPromptBtn">Send Check-In Prompt</button>
        </article>

        <article class="trust-glass">
          <h3>Global Citizen Pass</h3>
          <p class="small mb-1"><strong>Daily Spending Limit:</strong> $${state.wallet.dailyLimit}/day</p>
          <p class="small mb-2"><strong>Payment Status:</strong> ${state.wallet.paymentStatus}</p>
          <div class="form-grid">
            <label>
              Daily Limit
              <input id="limitInput" type="range" min="30" max="200" step="5" value="${state.wallet.dailyLimit}" />
            </label>
            <label class="inline-check">
              <input id="gamblingToggle" type="checkbox" ${state.wallet.gamblingBlocked ? "checked" : ""} />
              Block gambling merchants
            </label>
            <label class="inline-check">
              <input id="alertsToggle" type="checkbox" ${state.wallet.safetyAlerts ? "checked" : ""} />
              Enable safety alerts
            </label>
          </div>
          <div class="action-row">
            <button id="approveBtn" class="primary" ${state.wallet.pendingApproval ? "" : "disabled"}>Approve Pending Payment</button>
          </div>
        </article>

        <article class="trust-glass roi-card">
          <h3>ROI Tracker</h3>
          <p class="small mb-2">${state.parentProfile.roi.outcomeNote}</p>
          <div class="roi-bars" role="img" aria-label="Language gains pre-departure versus post-return">
            <div class="roi-bar-row">
              <span class="small">Pre-Departure</span>
              <div class="roi-bar"><span style="width:${Math.round((pre / maxRoi) * 100)}%"></span></div>
              <strong>${pre}</strong>
            </div>
            <div class="roi-bar-row">
              <span class="small">Post-Return</span>
              <div class="roi-bar"><span style="width:${Math.round((post / maxRoi) * 100)}%"></span></div>
              <strong>${post}</strong>
            </div>
          </div>
          <p class="small mt-2"><strong>Impact Prospectus:</strong> ${state.parentProfile.impactProspectus}</p>
          <p class="small"><strong>Weekly Snapshot:</strong> ${state.parentProfile.weeklySnapshotScheduled ? "Scheduled" : "Not scheduled"}</p>
        </article>

        <article class="trust-glass">
          <h3>Parent Trust Hub</h3>
          <p class="small mb-2">Connect with alumni parents in zip code ${state.parentProfile.zipCode}.</p>
          <ul class="planner-list">
            ${
              ambassadors.length === 0
                ? `<li class="planner-item"><p class="small mb-0">No ambassadors loaded yet. Triggered automatically after deposit.</p></li>`
                : ambassadors
                    .map(
                      (ambassador) => `
                        <li class="planner-item">
                          <div>
                            <strong>${ambassador.name}</strong>
                            <p class="small mb-0">${ambassador.neighborhood}</p>
                          </div>
                          <button data-connect-ambassador="${ambassador.id}">Connect</button>
                        </li>
                      `,
                    )
                    .join("")
            }
          </ul>
        </article>
      </section>

      <hr />
      <h3>Approval Queue</h3>
      <ul class="planner-list">
        ${
          state.wallet.pendingApproval
            ? `<li class="planner-item"><p class="small mb-0">Enrollment payment pending approval</p></li>`
            : ""
        }
        ${state.application.checklist
          .filter((item) => item.owner === "parent" && !item.completed)
          .map(
            (item) => `
              <li class="planner-item">
                <p class="small mb-0">${item.label}</p>
                <button data-application-toggle="${item.id}">Approve</button>
              </li>
            `,
          )
          .join("")}
      </ul>
    </section>
  `;
}
