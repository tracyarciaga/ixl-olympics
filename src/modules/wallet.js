function formatMoney(value) {
  return `$${value.toFixed(2)}`;
}

function getPrimaryCta(state, isFullyFunded, hasProgramSelection) {
  if (!state.match.lastRun || !hasProgramSelection) {
    return {
      key: "complete-program-selection",
      label: "Complete Program Selection",
      detail: "Finalize your AI Match to unlock enrollment steps.",
    };
  }

  if (!isFullyFunded) {
    return {
      key: "continue-funding",
      label: "Continue Funding",
      detail: "Keep adding contributions to reach your funding goal.",
    };
  }

  return {
    key: "complete-enrollment",
    label: "Complete Enrollment",
    detail: "You are fully funded. Submit for final parent approval.",
  };
}

function renderFundingProgressBar(raised, goal) {
  const progressPercent = goal > 0 ? Math.min(100, Math.round((raised / goal) * 100)) : 0;
  return `
    <div class="funding-progress">
      <div class="funding-meta">
        <span>${formatMoney(raised)} raised of ${formatMoney(goal)} goal</span>
        <strong>${progressPercent}% complete</strong>
      </div>
      <div class="progress" role="progressbar" aria-label="Funding progress" aria-valuenow="${progressPercent}" aria-valuemin="0" aria-valuemax="100">
        <div class="progress-bar" style="width:${progressPercent}%"></div>
      </div>
    </div>
  `;
}

function renderFundingSourcesList(wallet) {
  const sourceRows = [
    ["Student contributions", wallet.fundingSources.student],
    ["Parent contributions", wallet.fundingSources.parent],
    ["Referral credits", wallet.fundingSources.referral],
    ["Scholarships", wallet.fundingSources.scholarship],
  ];

  return `
    <article class="section funding-sources">
      <div class="section-head">
        <h2>Funding Sources</h2>
      </div>
      <ul class="source-list">
        ${sourceRows
          .map(
            ([label, amount]) => `
              <li>
                <span>${label}</span>
                <strong>${formatMoney(amount)}</strong>
              </li>
            `,
          )
          .join("")}
      </ul>
    </article>
  `;
}

function renderReferralPanel(wallet) {
  return `
    <article class="section referral-panel">
      <div class="section-head">
        <h2>Referral Boost</h2>
      </div>
      <p class="small mb-1"><strong>Total earned:</strong> ${formatMoney(wallet.referralEarned)}</p>
      <p class="small mb-2">Earn $70 per referral when friends start their study abroad journey.</p>
      <button id="cpInviteFriendsBtn">Invite Friends</button>
    </article>
  `;
}

function renderParentSupportPanel(wallet) {
  return `
    <article class="section parent-support-panel">
      <div class="section-head">
        <h2>Parent Support</h2>
      </div>
      <p class="small mb-1"><strong>Status:</strong> ${wallet.parentSupport.status}</p>
      <p class="small mb-2">Request support to review budget and funding milestones with your parent.</p>
      <button id="cpRequestParentSupportBtn" ${wallet.parentSupport.requested ? "disabled" : ""}>
        ${wallet.parentSupport.requested ? "Support Requested" : "Request Parent Support"}
      </button>
    </article>
  `;
}

function renderPaymentPanel(state, shortfall) {
  const maxAmount = Math.max(shortfall, 200);
  return `
    <article class="section payment-panel">
      <div class="section-head">
        <h2>Stripe Payment (Mock)</h2>
      </div>
      <p class="small mb-2">Use Stripe-style test card checkout to add funds securely.</p>
      <form id="cpPaymentForm" class="form-grid">
        <label for="cpPaymentAmount">
          Payment Amount (USD)
          <input
            id="cpPaymentAmount"
            name="amount"
            type="number"
            min="25"
            max="${Math.ceil(maxAmount)}"
            step="5"
            value="${Math.max(25, Math.min(Math.ceil(shortfall || 200), 500))}"
            required
          />
        </label>
        <label for="cpPaymentMethod">
          Payment Method
          <select id="cpPaymentMethod" name="method" required>
            <option value="stripe-card">Stripe Card (Mock)</option>
            <option value="bank">Bank Transfer</option>
            <option value="apple">Apple Pay</option>
            <option value="google">Google Pay</option>
          </select>
        </label>
        <div class="stripe-mock-fields" aria-label="Stripe mock card fields">
          <label for="cpCardNumber">
            Card Number
            <input
              id="cpCardNumber"
              name="cardNumber"
              type="text"
              inputmode="numeric"
              autocomplete="cc-number"
              placeholder="4242 4242 4242 4242"
              minlength="19"
              maxlength="19"
              required
            />
          </label>
          <label for="cpCardExp">
            Expiry (MM/YY)
            <input
              id="cpCardExp"
              name="cardExp"
              type="text"
              inputmode="numeric"
              autocomplete="cc-exp"
              placeholder="12/29"
              minlength="5"
              maxlength="5"
              required
            />
          </label>
          <label for="cpCardCvc">
            CVC
            <input
              id="cpCardCvc"
              name="cardCvc"
              type="text"
              inputmode="numeric"
              autocomplete="cc-csc"
              placeholder="123"
              minlength="3"
              maxlength="4"
              required
            />
          </label>
          <p class="small mb-0 stripe-mock-hint">
            Test cards: <strong>4242 4242 4242 4242</strong> (success), <strong>4000 0000 0000 9995</strong> (declined).
          </p>
        </div>
        <label for="cpPaymentSource">
          Contribution Source
          <select id="cpPaymentSource" name="source" required>
            <option value="student">Student</option>
            <option value="parent">Parent</option>
            <option value="scholarship">Scholarship</option>
          </select>
        </label>
        <div class="payment-submit-wrap">
          <button type="submit" class="primary">Pay Now</button>
          <p class="small mb-0">Remaining after this payment updates instantly.</p>
        </div>
      </form>
    </article>
  `;
}

export function renderWalletModule(state) {
  const raised = state.wallet.balance;
  const goal = state.wallet.tripCost;
  const shortfall = Math.max(goal - raised, 0);
  const isFullyFunded = shortfall <= 0;
  const hasProgramSelection = state.match.selectedIndex !== null;
  const primaryCta = getPrimaryCta(state, isFullyFunded, hasProgramSelection);
  const selectedProgram =
    hasProgramSelection ? state.match.results[state.match.selectedIndex] : null;
  const paymentNote =
    state.wallet.paymentStatus === "Completed"
      ? "Enrollment payment is complete."
      : state.wallet.pendingApproval
        ? "Enrollment submitted. Waiting for parent approval."
        : "Funding in progress.";

  return `
    <section class="citizen-pass-hub">
      <article class="section citizen-pass-hero">
        <p class="kicker mb-1">Citizen Pass</p>
        <h2>Study Abroad Fund</h2>
        <p class="small mb-2">Mission control for funding, referrals, and parent support.</p>
        ${renderFundingProgressBar(raised, goal)}
        <div class="kpi mt-3">
          <div><span class="small">Funds Raised</span><strong>${formatMoney(raised)}</strong></div>
          <div><span class="small">Funding Goal</span><strong>${formatMoney(goal)}</strong></div>
          <div><span class="small">Remaining</span><strong>${formatMoney(shortfall)}</strong></div>
          <div><span class="small">Payment Status</span><strong>${state.wallet.paymentStatus}</strong></div>
        </div>
        <div class="primary-cta-wrap">
          <button id="cpPrimaryActionBtn" class="primary" data-cp-primary-action="${primaryCta.key}">
            ${primaryCta.label}
          </button>
          <p class="small mb-0">${primaryCta.detail}</p>
        </div>
      </article>

      <section class="citizen-pass-grid">
        <article class="section quick-actions-panel">
          <div class="section-head">
            <h2>Quick Actions</h2>
          </div>
          <div class="action-row">
            <button id="cpAddFundsBtn">Add Funds</button>
            <button id="cpInviteFriendsBtnAlt">Invite Friends</button>
            <button id="cpRequestParentSupportBtnAlt" ${state.wallet.parentSupport.requested ? "disabled" : ""}>Request Parent Support</button>
            <button id="cpViewPaymentPlanBtn">View Payment Plan</button>
          </div>
        </article>

        ${renderPaymentPanel(state, shortfall)}
        ${renderReferralPanel(state.wallet)}
        ${renderParentSupportPanel(state.wallet)}
        ${renderFundingSourcesList(state.wallet)}

        <article class="section wallet-details-panel">
          <div class="section-head">
            <h2>Study Abroad Fund Details</h2>
          </div>
          <p class="small"><strong>Selected program:</strong> ${selectedProgram ? selectedProgram.title : "Not selected yet"}</p>
          <p class="small"><strong>Program location:</strong> ${selectedProgram ? selectedProgram.location : "Choose a program in AI Match"}</p>
          <p class="small"><strong>Parent approval:</strong> ${state.wallet.pendingApproval ? "Pending" : state.wallet.parentApproved ? "Approved" : "Not submitted"}</p>
          <p class="small"><strong>Current note:</strong> ${paymentNote}</p>
          ${
            state.role === "student"
              ? `<div class="action-row"><button id="shareParentBtn" ${selectedProgram && state.study.plan.generated && !state.parentBridge.invited ? "" : "disabled"}>${state.parentBridge.invited ? "Shared with Parent" : "Share Aspiration with Parent"}</button></div>`
              : ""
          }
        </article>
      </section>
    </section>
  `;
}

export function renderCitizenPassSummaryCard(state) {
  const raised = state.wallet.balance;
  const goal = state.wallet.tripCost;
  const progressPercent = goal > 0 ? Math.min(100, Math.round((raised / goal) * 100)) : 0;

  return `
    <article class="section citizen-pass-summary-card">
      <div class="section-head">
        <h2>Citizen Pass</h2>
      </div>
      <p class="small"><strong>${formatMoney(raised)}</strong> raised of <strong>${formatMoney(goal)}</strong></p>
      <div class="progress mb-2" role="progressbar" aria-label="Citizen Pass progress" aria-valuenow="${progressPercent}" aria-valuemin="0" aria-valuemax="100">
        <div class="progress-bar" style="width:${progressPercent}%"></div>
      </div>
      <p class="small mb-2">${progressPercent}% complete</p>
      <button data-menu="citizen-pass">View Citizen Pass</button>
    </article>
  `;
}
