function initials(name) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}

function feedBadge(type) {
  if (type === "member") return "New member";
  if (type === "milestone") return "Milestone";
  return "Student post";
}

function renderCohortHero(state) {
  const { cohort, joinedCohort } = state.community;
  const showJoinCohort = state.role === "student";
  const shownMembers = cohort.members.slice(0, 5);
  const extraMembers = Math.max(cohort.membersCount - shownMembers.length, 0);

  return `
    <section class="section community-hero">
      <div class="community-hero-main">
        <p class="kicker mb-1">Cohort Hub · Build 20260222b</p>
        <h2>${cohort.name}</h2>
        <p class="small mb-1">${cohort.membersCount} students</p>
        <p class="small mb-2">Departs in <strong>${cohort.departureDays} days</strong></p>
        ${
          showJoinCohort
            ? `<button id="cohortBtn" class="primary" ${joinedCohort ? "disabled" : ""}>
                 ${joinedCohort ? "Cohort Joined" : "Join Cohort"}
               </button>`
            : ""
        }
      </div>
      <div class="avatar-stack-wrap" aria-label="Cohort members">
        <div class="avatar-stack">
          ${shownMembers
            .map(
              (name) => `
                <span class="member-avatar" title="${name}" aria-label="${name}">
                  ${initials(name)}
                </span>
              `,
            )
            .join("")}
          ${extraMembers > 0 ? `<span class="member-avatar more">+${extraMembers}</span>` : ""}
        </div>
      </div>
    </section>
  `;
}

function renderLifecycleControls(state) {
  const modes = [
    { id: "pretrip", label: "Pre-Trip" },
    { id: "intrip", label: "In-Trip" },
    { id: "alumni", label: "Alumni" },
  ];

  return `
    <article class="section">
      <div class="section-head">
        <h2>Community Mode</h2>
      </div>
      <div class="action-row">
        ${modes
          .map(
            (mode) => `
              <button
                type="button"
                data-community-mode="${mode.id}"
                ${state.community.mode === mode.id ? "disabled" : ""}
              >
                ${mode.label}
              </button>
            `,
          )
          .join("")}
      </div>
      <div class="action-row mt-2">
        <button type="button" data-community-privacy="cohort" ${state.community.privacy === "cohort" ? "disabled" : ""}>Cohort-visible posts</button>
        <button type="button" data-community-privacy="private" ${state.community.privacy === "private" ? "disabled" : ""}>Private posts</button>
        <button type="button" id="sendTravelCheckinBtn" ${state.community.mode !== "intrip" ? "disabled" : ""}>Send Travel Check-In</button>
      </div>
    </article>
  `;
}

function renderActivityFeed(state) {
  const rows = state.community.feed
    .map(
      (item) => `
        <li class="feed-item">
          <div class="feed-item-head">
            <span class="feed-badge ${item.type}">${feedBadge(item.type)}</span>
            <span class="small">${item.time}</span>
          </div>
          <p>${item.text}</p>
        </li>
      `,
    )
    .join("");

  return `
    <article class="section community-feed">
      <div class="section-head">
        <h2>Activity Feed</h2>
      </div>
      <form id="communityPostForm" class="community-post-form">
        <input
          id="communityPostInput"
          type="text"
          maxlength="180"
          placeholder="Share an update with your cohort..."
          required
        />
        <button type="submit">Post Update</button>
      </form>
      <ul class="feed-list">${rows}</ul>
    </article>
  `;
}

function renderChannelList(state) {
  return `
    <article class="section community-channels">
      <div class="section-head">
        <h2>Channels</h2>
      </div>
      <ul class="channel-list">
        ${state.community.channels
          .map(
            (channel) => `
              <li>
                <button type="button" class="channel-chip"># ${channel}</button>
              </li>
            `,
          )
          .join("")}
      </ul>
    </article>
  `;
}

function renderAlumniPanel(state) {
  return `
    <article class="section alumni-panel">
      <div class="section-head">
        <h2>Alumni Mentors</h2>
      </div>
      <ul class="mentor-list">
        ${state.community.alumniMentors
          .map(
            (mentor) => `
              <li>
                <strong>${mentor.name}</strong>
                <p class="small mb-0">${mentor.focus}</p>
              </li>
            `,
          )
          .join("")}
      </ul>
      <button id="askAlumniBtn">Ask Alumni</button>
    </article>
  `;
}

function renderEventsPanel(state) {
  return `
    <article class="section events-panel">
      <div class="section-head">
        <h2>Upcoming Events</h2>
      </div>
      <ul class="event-list">
        ${state.community.events
          .map(
            (event) => `
              <li>
                <strong>${event.title}</strong>
                <p class="small mb-0">In ${event.daysAway} day${event.daysAway === 1 ? "" : "s"}</p>
              </li>
            `,
          )
          .join("")}
      </ul>
    </article>
  `;
}

function renderParentCommunityCard(state) {
  return `
    <article class="section parent-community-panel">
      <div class="section-head">
        <h2>Parent Community</h2>
      </div>
      <p class="small">A private family space for updates, Q&A, and support before departure.</p>
      <button id="joinParentCommunityBtn" ${state.community.joinedParentCommunity ? "disabled" : ""}>
        ${state.community.joinedParentCommunity ? "Parent Community Joined" : "Join Parent Community"}
      </button>
    </article>
  `;
}

function renderEmptyState(state) {
  const { cohort } = state.community;
  return `
    <section class="section community-empty">
      <h2>Find your people before takeoff</h2>
      <p class="small">${cohort.name} is waiting with ${cohort.membersCount} students and active planning channels.</p>
      <div class="action-row">
        <button id="cohortBtn" class="primary">Join Cohort</button>
      </div>
    </section>
  `;
}

export function renderCommunityModule(state) {
  if (!state.community.joinedCohort && state.role === "student") {
    return `
      <section class="community-module">
        ${renderCohortHero(state)}
        ${renderLifecycleControls(state)}
        ${renderEmptyState(state)}
        ${renderParentCommunityCard(state)}
      </section>
    `;
  }

  return `
    <section class="community-module">
      ${renderCohortHero(state)}
      <section class="community-layout">
        <div class="community-primary">
          ${renderLifecycleControls(state)}
          ${renderActivityFeed(state)}
          ${renderChannelList(state)}
        </div>
        <aside class="community-secondary">
          ${renderAlumniPanel(state)}
          ${renderEventsPanel(state)}
          ${renderParentCommunityCard(state)}
        </aside>
      </section>
    </section>
  `;
}
