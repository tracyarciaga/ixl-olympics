# CIEE App Architecture Blueprint (Step 1: Product Architect)

## 1) Objectives and Non-Negotiables

### Business Objectives
- Increase discovery-to-application conversion via AI matching.
- Increase payment completion with integrated Citizen Pass and parent approval controls.
- Increase retention via pre-trip, in-trip, and post-trip community loops.
- Reduce operational burden through workflow automation.

### Non-Negotiables
- One unified app ecosystem for Student and Parent experiences.
- AI support must be explainable to users (no black-box recommendations).
- Payment and parent controls must be first-class product surfaces.
- Community is lifecycle-wide, not just post-booking.
- Lifecycle framing remains: `Discover -> Explore -> Fund -> Apply -> Travel -> Alumni`.

## 2) Users and Core Jobs-to-be-Done

### Student User
- Find a right-fit program fast.
- Understand why a match is recommended.
- Fund and complete payment with minimal friction.
- Connect with peers before travel.
- Stay engaged with CIEE after program completion.

### Parent User
- Verify safety and program quality.
- Monitor and control spend with confidence.
- Approve key payment/application milestones.
- Receive trusted travel and check-in updates.

### CIEE Advisor/Ops User
- See at-risk applicants and intervene quickly.
- Reduce time spent chasing documents and manual reminders.
- Maintain compliance and auditable process records.

## 3) Product Modules (Capability Map)

### A. Identity and Profile Module
- Role-aware accounts: student, parent, advisor.
- Linked student-parent relationship.
- Consent/privacy permissions per channel and feed.
- Core profile data: goals, budget, destination preferences, timeline.

### B. AI Match Module
- Inputs: quiz responses + behavioral signals + catalog constraints.
- Output: top-3 recommendations with fit scores and reason codes.
- Explainability UI: "Why this match" (goal fit, budget fit, peer similarity).
- Nudge service: inactivity/re-engagement prompts.

### C. Program Discovery and Apply Module
- Program cards, detail pages, alumni proof points.
- One-tap apply funnel with progress checklist.
- Document requirement tracker.
- Application state model (draft, submitted, pending docs, approved).

### D. Citizen Pass (Wallet + Controls) Module
- Balance, funding sources, referral credit events.
- Parent approval checkpoints.
- Parent controls: daily limits, category blocks, alerts.
- Payment completion status integrated with application state.

### E. Community Module
- Pre-trip cohorts by destination/program.
- In-trip story feed with privacy controls.
- Post-trip alumni groups and referral loops.
- Safety and support channel integration.

### F. AI Ops and Workflow Module
- Orchestrated flows for reminders, doc requests, escalation.
- Advisor task queue for human handoff.
- Compliance/reporting state generation.
- Tool choice: `n8n` for workflow orchestration.

### G. Analytics and KPI Module
- Event tracking across lifecycle stages.
- Funnel conversion and drop-off dashboards.
- Payment and parent engagement metrics.
- Cohort retention and referral loop tracking.

## 4) App Information Architecture (Screens)

### Shared Shell
- Home
- Match
- Wallet
- Community
- Trips
- Profile

### Student Key Screens
- Onboarding quiz (90 seconds)
- Top-3 match results
- Program detail with explainability and social proof
- Application checklist + payment step
- Cohort channel + alumni path

### Parent Key Screens
- Parent dashboard summary
- Spend controls and approval queue
- Program safety/trust detail view
- Family feed and check-in status

### Advisor/Ops Screens (internal)
- Risk queue
- Workflow status board
- Escalation detail and resolution actions

## 5) Data Flow (High-Level)

1. Student submits onboarding profile/quiz.
2. Match service computes top-3 + confidence + reason codes.
3. App renders recommendations and tracks interaction events.
4. If user stalls, risk score increases and nudge workflow triggers.
5. Student starts application; doc requirements generated.
6. Wallet/approval events update payment state in real time.
7. Parent actions update controls and approval status.
8. Completion events feed analytics and lifecycle next-best actions.
9. Advisor escalation triggers when risk threshold is exceeded.

## 6) Tool Choices (Practical)

### AI and Application Layer
- Recommendation + risk logic: start deterministic scoring, evolve to trained model.
- Explainability: reason code mapping service.
- Optional LLM assistance for advisor copilot and content summarization.

### Workflow Layer
- `n8n` for automation orchestration:
  - document reminders
  - incomplete application nudges
  - parent notifications
  - advisor escalations

### Not Core for This Build
- OpenCLaw is not a core requirement for matching/wallet/community workflows.
- Only consider legal-specific tooling if legal-doc automation is explicitly in scope.

## 7) MVP Scope (Build First)

### In Scope (MVP)
- Role switcher (Student/Parent) with shared state.
- AI quiz + top-3 recommendations + reason codes.
- Wallet simulation with funding and parent controls.
- Apply flow status and parent approval checkpoint.
- Community basics (cohort join + family feed states).
- Workflow statuses representing n8n automations.

### Out of Scope (Phase 2+)
- Real payment processor integration.
- Production-grade identity/KYC stack.
- Full moderation and compliance engine.
- Multi-region localization and card issuing.

## 8) KPIs by Module

### AI Match
- Quiz completion rate
- Match-to-detail click-through
- Match-to-apply conversion

### Wallet and Payments
- Payment completion rate
- Time-to-payment completion
- Parent approval turnaround time

### Community
- Cohort join rate before departure
- Family feed engagement rate
- Alumni return/referral participation

### Ops Automation
- Document completion rate
- Average advisor handling time
- Recovered at-risk applications

## 9) Handoff to Next Skills

### For `ciee-app-scaffolder`
- Create module boundaries matching sections above.
- Define shared app state: role, lifecycle stage, match result, wallet, workflow status.

### For `ciee-frontend-builder`
- Build screens in this order:
  1. Onboarding + Top-3 Match
  2. Wallet + Parent controls
  3. Apply + Approval state
  4. Community + feed states

### For `ciee-ai-flow-integrator`
- Implement deterministic recommendation scoring and risk triggers.
- Wire workflow state changes to simulated n8n jobs.

## 10) Assumptions
- Prototype-first implementation is acceptable before production stack decisions.
- Demo must show end-to-end flow clarity over backend depth.
- Existing business assumptions from prior decks remain directional, not audited.
