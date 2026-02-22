export function renderAIBotModule(messages) {
  const rows = messages
    .map(
      (message) => `
      <li class="chat-message ${message.sender}">
        <span class="chat-label">${message.sender === "bot" ? "CiCi" : "You"}</span>
        <p>${message.text}</p>
      </li>
    `,
    )
    .join("");

  return `
    <section class="card section spotlight ai-bot-spotlight">
      <h2>CiCi</h2>
      <p class="small">Deterministic prototype logic with clean hooks for real LLM integration.</p>
      <div class="prompt-row">
        <button type="button" data-bot-prompt="How do I build my weekly study schedule?">Study Planner</button>
        <button type="button" data-bot-prompt="Which program should I pick?">Program Help</button>
        <button type="button" data-bot-prompt="How much more do I need to pay?">Payment Help</button>
        <button type="button" data-bot-prompt="What can parents control?">Parent Controls</button>
      </div>
      <ul class="chat-log">${rows}</ul>
      <form id="aiBotForm" class="chat-form">
        <input
          id="aiBotInput"
          type="text"
          placeholder="Ask CiCi (Your CIEE Companion)"
          maxlength="220"
          required
        />
        <button type="submit" class="primary">Send</button>
      </form>
    </section>
  `;
}

export function generateAdvisorReply(userText, state) {
  const text = userText.toLowerCase();

  if (text.includes("match") || text.includes("program")) {
    return "Start with the AI Match quiz. We rank top programs by goals, budget, and travel style, then explain each fit score.";
  }

  if (text.includes("pay") || text.includes("wallet") || text.includes("citizen pass")) {
    const shortfall = Math.max(state.wallet.tripCost - state.wallet.balance, 0);
    if (shortfall > 0) {
      return `Current funds raised are ${state.metrics.walletBalance}. You still need $${shortfall.toFixed(2)} before enrollment can be submitted for parent approval.`;
    }
    return `Current funds raised are ${state.metrics.walletBalance}. You are fully funded and can submit enrollment for parent approval.`;
  }

  if (text.includes("parent") || text.includes("approval") || text.includes("limit")) {
    return "Parent View controls daily spend limits, merchant blocks, and approval checkpoints for safer payment completion.";
  }

  if (text.includes("risk") || text.includes("drop") || text.includes("stalled")) {
    return `Current drop-off risk is ${state.metrics.risk}. If risk rises, n8n workflows trigger reminders and advisor outreach.`;
  }

  if (text.includes("community") || text.includes("cohort") || text.includes("alumni")) {
    return "Community spans pre-trip cohorts, in-trip family feed updates, and alumni referral loops after travel.";
  }

  if (
    text.includes("study") ||
    text.includes("planner") ||
    text.includes("commit") ||
    text.includes("schedule")
  ) {
    const commitmentSize = state.study.commitments.length;
    return `You currently have ${commitmentSize} study commitments. Commit key tasks, generate your weekly schedule, then adjust day-by-day as needed.`;
  }

  return "I can help with matching, payments, parent controls, community, or workflow status. Ask a specific question and I will guide next actions.";
}
