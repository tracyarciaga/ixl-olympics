export function renderParentModule(state) {
  if (state.role !== "parent") {
    return "";
  }

  return `
    <section class="card section">
      <h2>Family Controls</h2>
      <p class="small">Spending controls, safety settings, and payment approval.</p>
      <div class="kpi">
        <div>
          <span class="small">Daily Limit</span>
          <strong>$${state.wallet.dailyLimit}/day</strong>
        </div>
        <div>
          <span class="small">Merchant Block</span>
          <strong>${state.wallet.gamblingBlocked ? "Enabled" : "Disabled"}</strong>
        </div>
        <div>
          <span class="small">Safety Alerts</span>
          <strong>${state.wallet.safetyAlerts ? "Enabled" : "Disabled"}</strong>
        </div>
      </div>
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
    </section>
  `;
}
