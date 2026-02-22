const STUDY_DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const FLEX_BLOCK_MINUTES = 30;

function formatMinutes(minutes) {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hours === 0) return `${mins}m`;
  if (mins === 0) return `${hours}h`;
  return `${hours}h ${mins}m`;
}

function weekRangeLabel() {
  const now = new Date();
  const day = now.getDay();
  const mondayOffset = day === 0 ? -6 : 1 - day;
  const monday = new Date(now);
  monday.setDate(now.getDate() + mondayOffset);
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);

  const fmt = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" });
  return `${fmt.format(monday)} - ${fmt.format(sunday)}`;
}

function commitmentItems(state) {
  return state.study.library.filter((item) => state.study.commitments.includes(item.id));
}

function scheduledTaskMap(plan) {
  if (!plan.generated) return new Map();
  const map = new Map();
  plan.days.forEach((day) => {
    day.tasks.forEach((task) => {
      map.set(task.id, { day: day.day, timeLabel: task.timeLabel || "Scheduled" });
    });
  });
  return map;
}

function getWeeklyGoalMinutes(state) {
  return state.study.preferences.hoursPerDay * 7 * 60;
}

function getCommittedMinutes(items) {
  return items.reduce((sum, item) => sum + item.minutes, 0);
}

function getScheduledMinutes(plan) {
  if (!plan.generated) return 0;
  return plan.days.reduce(
    (total, day) => total + day.tasks.reduce((sum, task) => sum + task.minutes, 0),
    0,
  );
}

function getTaskReason(item) {
  if (item.urgency >= 5) return "Deadline approaching soon";
  if (item.urgency >= 4) return "Priority this week";
  if (item.payoff >= 5) return "High grade impact";
  if (item.payoff >= 4) return "Strong learning payoff";
  return "Builds steady momentum";
}

function getDaySuggestions(state, dayName, limit = 3) {
  const committed = commitmentItems(state);
  const scheduled = scheduledTaskMap(state.study.plan);
  const unscheduledCommitted = committed.filter((item) => !scheduled.has(item.id));
  if (unscheduledCommitted.length > 0) {
    return unscheduledCommitted
      .sort((a, b) => b.urgency + b.payoff - (a.urgency + a.payoff))
      .slice(0, limit);
  }

  return state.study.library
    .filter((item) => !state.study.commitments.includes(item.id))
    .sort((a, b) => b.urgency + b.payoff - (a.urgency + a.payoff))
    .slice(0, limit)
    .map((item) => ({ ...item, hintDay: dayName }));
}

export function generateStudyPlan(items, preferences) {
  const dayCapacity = preferences.hoursPerDay * 60;
  const schedule = STUDY_DAYS.map((day) => ({
    day,
    capacity: dayCapacity,
    available: dayCapacity,
    difficultyLoad: 0,
    flexBlock: false,
    tasks: [],
  }));

  // Keep one 30m flex block open for unexpected workload.
  const flexDay = schedule[5] || schedule[schedule.length - 1];
  if (flexDay && flexDay.available >= FLEX_BLOCK_MINUTES) {
    flexDay.available -= FLEX_BLOCK_MINUTES;
    flexDay.flexBlock = true;
  }

  const sortedItems = [...items].sort((a, b) => b.urgency + b.payoff - (a.urgency + a.payoff));
  const unscheduled = [];

  sortedItems.forEach((item) => {
    if (item.difficulty > preferences.difficultyCap) {
      unscheduled.push({ id: item.id, reason: "Above your current difficulty cap" });
      return;
    }

    let placed = false;
    for (const day of schedule) {
      const blockCost = item.minutes + preferences.breakMinutes;
      const nextDifficultyLoad = day.difficultyLoad + item.difficulty;
      // Assumption: difficulty cap/day is modeled as a cumulative load threshold.
      const maxDifficultyLoad = preferences.difficultyCap * 2;

      if (day.available < blockCost) continue;
      if (nextDifficultyLoad > maxDifficultyLoad) continue;

      day.tasks.push({
        id: item.id,
        title: item.title,
        subject: item.subject,
        minutes: item.minutes,
        difficulty: item.difficulty,
        urgency: item.urgency,
        payoff: item.payoff,
        timeLabel: preferences.preferredTime,
      });
      day.available -= blockCost;
      day.difficultyLoad = nextDifficultyLoad;
      placed = true;
      break;
    }

    if (!placed) {
      unscheduled.push({ id: item.id, reason: "Not enough time this week with current settings" });
    }
  });

  return {
    generated: true,
    days: schedule.map((day) => ({
      day: day.day,
      capacity: day.capacity,
      available: day.available,
      flexBlock: day.flexBlock,
      tasks: day.tasks,
    })),
    unscheduled,
    planB: "Plan B is reserved: one 30-minute flex block for catch-up.",
  };
}

export function renderStudyPlannerModule(state) {
  const items = commitmentItems(state);
  const committedMinutes = getCommittedMinutes(items);
  const weeklyGoalMinutes = getWeeklyGoalMinutes(state);
  const scheduledMinutes = getScheduledMinutes(state.study.plan);
  const remainingMinutes = Math.max(weeklyGoalMinutes - committedMinutes, 0);
  const committedPercent =
    weeklyGoalMinutes === 0 ? 0 : Math.min(100, Math.round((committedMinutes / weeklyGoalMinutes) * 100));
  const scheduleMap = scheduledTaskMap(state.study.plan);
  const nextUp =
    state.study.plan.generated &&
    state.study.plan.days.flatMap((day) => day.tasks.map((task) => ({ ...task, day: day.day }))).at(0);

  const commitmentsMarkup =
    items.length === 0
      ? `<div class="planner-empty">
          <p class="small">You haven’t committed to any study tasks yet. Start by choosing 1–2 tasks for this week.</p>
        </div>`
      : `<ul class="planner-list commitments-list">
          ${items
            .map((item) => {
              const schedule = scheduleMap.get(item.id);
              return `
                <li class="planner-item commitment-item">
                  <div>
                    <strong>${item.title}</strong>
                    <p class="small">${item.subject} · ${formatMinutes(item.minutes)} · Difficulty ${item.difficulty}/5</p>
                    <p class="small">${schedule ? `${schedule.day} · ${schedule.timeLabel}` : "Not scheduled yet"}</p>
                  </div>
                  <div class="commitment-actions">
                    <button data-remove-commitment="${item.id}">Remove</button>
                  </div>
                </li>
              `;
            })
            .join("")}
        </ul>`;

  const weeklyPlanMarkup = !state.study.plan.generated
    ? `<div class="planner-empty planner-plan-empty">
        <p class="small">No schedule yet. Commit to a few tasks and generate your weekly plan.</p>
      </div>`
    : `<div class="planner-week-grid">
        ${state.study.plan.days
          .map((day) => {
            const suggestions = getDaySuggestions(state, day.day);
            const availableLabel = formatMinutes(Math.max(day.available, 0));
            const taskMarkup =
              day.tasks.length === 0
                ? `
                  <div class="planner-day-empty">
                    <p class="small">You have <strong>${availableLabel}</strong> available.</p>
                    <p class="small">Recommended:</p>
                    <div class="day-suggestions">
                      ${suggestions
                        .map(
                          (item) => `
                            <button data-assign-day="${day.day}" data-assign-task-id="${item.id}">
                              Add ${formatMinutes(item.minutes)} ${item.subject}
                            </button>
                          `,
                        )
                        .join("")}
                    </div>
                  </div>
                `
                : `<ul class="day-task-list">
                    ${day.tasks
                      .map(
                        (task) => `
                          <li class="week-task">
                            <div>
                              <strong>${task.title}</strong>
                              <p class="small">${formatMinutes(task.minutes)} · ${task.subject} · ${task.timeLabel}</p>
                            </div>
                            <div class="task-actions">
                              <label class="small" for="move-${day.day}-${task.id}">Move to</label>
                              <select
                                id="move-${day.day}-${task.id}"
                                data-move-task-id="${task.id}"
                                data-current-day="${day.day}"
                              >
                                ${STUDY_DAYS.map(
                                  (targetDay) =>
                                    `<option value="${targetDay}" ${targetDay === day.day ? "selected" : ""}>${targetDay}</option>`,
                                ).join("")}
                              </select>
                            </div>
                          </li>
                        `,
                      )
                      .join("")}
                  </ul>`;

            return `
              <article class="planner-day-card">
                <header>
                  <strong>${day.day}</strong>
                  <span class="small">${availableLabel} open</span>
                </header>
                ${taskMarkup}
                ${day.flexBlock ? `<p class="small">30m flex block reserved.</p>` : ""}
              </article>
            `;
          })
          .join("")}
      </div>`;

  const libraryMarkup = state.study.library
    .map((item) => {
      const committed = state.study.commitments.includes(item.id);
      return `
        <li class="planner-item library-item">
          <div>
            <strong>${item.title}</strong>
            <p class="small planner-tags">
              <span>${item.subject}</span>
              <span>${formatMinutes(item.minutes)}</span>
              <span>Urgency ${item.urgency}/5</span>
              <span>Payoff ${item.payoff}/5</span>
              <span>Difficulty ${item.difficulty}/5</span>
            </p>
            <p class="small">Why recommended: ${getTaskReason(item)}</p>
          </div>
          <button data-commit-task="${item.id}" ${committed ? "disabled" : ""}>
            ${committed ? "Committed" : "Commit to Plan"}
          </button>
        </li>
      `;
    })
    .join("");

  return `
    <section class="section study-planner-module">
      ${state.study.ui.toast ? `<div class="planner-toast" role="status" aria-live="polite">${state.study.ui.toast}</div>` : ""}
      <div class="planner-layout">
        <div class="planner-primary">
          <article class="planner-weekly section">
            <div class="section-head">
              <h2>My Weekly Plan</h2>
              <p class="small mb-0">${weekRangeLabel()}</p>
            </div>
            <div class="planner-capacity">
              <div class="capacity-meta">
                <span class="small">Committed: ${formatMinutes(committedMinutes)} / Goal: ${formatMinutes(weeklyGoalMinutes)}</span>
                <strong>${formatMinutes(remainingMinutes)} remaining</strong>
              </div>
              <div class="progress" role="progressbar" aria-label="Committed study capacity" aria-valuenow="${committedPercent}" aria-valuemin="0" aria-valuemax="100">
                <div class="progress-bar" style="width:${committedPercent}%"></div>
              </div>
            </div>
            ${
              nextUp
                ? `<div class="next-up">
                    <span class="small">Next up</span>
                    <strong>${nextUp.title} (${formatMinutes(nextUp.minutes)})</strong>
                    <button type="button">Start Session</button>
                  </div>`
                : ""
            }
            ${weeklyPlanMarkup}
            <p class="small"><strong>${state.study.plan.planB || "Plan B: Keep one 30-minute flex block open for unexpected workload."}</strong></p>
          </article>

          <article class="planner-library section">
            <div class="section-head">
              <h2>Study Library</h2>
              <p class="small mb-0">Recommended tasks you can commit to this week.</p>
            </div>
            <ul class="planner-list">${libraryMarkup}</ul>
          </article>
        </div>

        <aside class="planner-secondary">
          <article class="section planner-commitments">
            <div class="section-head">
              <h2>My Commitments</h2>
            </div>
            <p class="small">Total committed: <strong>${formatMinutes(committedMinutes)}</strong></p>
            <p class="small">Scheduled this week: <strong>${formatMinutes(scheduledMinutes)}</strong></p>
            ${commitmentsMarkup}
            <div class="action-row">
              <button
                id="generateScheduleBtn"
                class="primary"
                ${items.length === 0 ? "disabled" : ""}
              >
                Generate My Schedule
              </button>
            </div>
          </article>

          <article class="section planner-preferences">
            <div class="section-head">
              <h2>Study Preferences</h2>
            </div>
            <form id="studyPreferencesForm" class="form-grid">
              <label>
                Hours Per Day
                <input
                  id="hoursPerDayInput"
                  name="hoursPerDay"
                  type="range"
                  min="1"
                  max="5"
                  step="1"
                  value="${state.study.preferences.hoursPerDay}"
                  data-pref-input="hoursPerDay"
                />
                <span class="small">${state.study.preferences.hoursPerDay}h/day</span>
              </label>
              <label>
                Preferred Time
                <select name="preferredTime" data-pref-input="preferredTime">
                  <option value="Morning" ${state.study.preferences.preferredTime === "Morning" ? "selected" : ""}>Morning</option>
                  <option value="Afternoon" ${state.study.preferences.preferredTime === "Afternoon" ? "selected" : ""}>Afternoon</option>
                  <option value="Evening" ${state.study.preferences.preferredTime === "Evening" ? "selected" : ""}>Evening</option>
                </select>
              </label>
              <label>
                Break Minutes
                <input
                  name="breakMinutes"
                  type="range"
                  min="5"
                  max="20"
                  step="5"
                  value="${state.study.preferences.breakMinutes}"
                  data-pref-input="breakMinutes"
                />
                <span class="small">${state.study.preferences.breakMinutes} minutes</span>
              </label>
              <label>
                Difficulty Cap / Day
                <input
                  name="difficultyCap"
                  type="range"
                  min="2"
                  max="5"
                  step="1"
                  value="${state.study.preferences.difficultyCap}"
                  data-pref-input="difficultyCap"
                />
                <span class="small">${state.study.preferences.difficultyCap}/5</span>
              </label>
            </form>
            <div class="capacity-hint">
              <p class="small">Weekly capacity based on preferences: <strong>${formatMinutes(weeklyGoalMinutes)}</strong></p>
            </div>
          </article>
        </aside>
      </div>
    </section>
  `;
}
