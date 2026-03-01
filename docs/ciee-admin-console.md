# CIEE Admin Console Specification

## 1. Objective
Build an internal admin console for CIEE teams to operate the full student-parent lifecycle in one system:

`Discover -> Explore -> Fund -> Apply -> Travel -> Alumni`

The console must support operational execution (queues, cases, workflows), leadership visibility (KPIs/SLAs), and auditable controls.

## 2. Users and Role Permissions

### 2.1 Roles
- Advisor: triage risk, contact students, resolve cases.
- Admissions: review applications/documents and move status.
- Finance Ops: payment verification, approval lag management, reconciliation.
- Parent Success: trust workflows, ambassador matching, parent escalations.
- Community Ops: cohort health, moderation, alumni mentor assignment.
- Safety Ops: check-in monitoring and incident escalation.
- Leadership: read-only cross-domain dashboards.
- Admin: configuration, permissions, automation templates.

### 2.2 RBAC Matrix (MVP)
- `advisor`: read/write `risk_cases`, read `student_360`, write `notes`.
- `admissions`: write `application_status`, `doc_decisions`, `admissions_notes`.
- `finance_ops`: write `payment_state`, `approval_flags`, `finance_notes`.
- `parent_success`: write `trust_workflows`, `ambassador_links`.
- `community_ops`: write `community_flags`, `mentor_assignments`.
- `safety_ops`: write `safety_incidents`, `travel_alerts`.
- `leadership`: read all analytics and aggregate operational views.
- `admin`: write all + manage users/roles and automation settings.

## 3. Information Architecture

### 3.1 Navigation
- Command Center
- Risk Queue
- Applicant 360
- Application Ops
- Finance Ops
- Trust Hub Ops
- Safety Ops
- Community Ops
- Workflow Control
- Analytics Studio
- Admin Settings

### 3.2 Core Routes
- `/admin/command-center`
- `/admin/risk-queue`
- `/admin/applicants/:studentId`
- `/admin/applications`
- `/admin/finance`
- `/admin/trust-hub`
- `/admin/safety`
- `/admin/community`
- `/admin/workflows`
- `/admin/analytics`
- `/admin/settings/users`
- `/admin/settings/roles`
- `/admin/settings/automations`

## 4. Screen Specifications

### 4.1 Command Center
Purpose: fast operational posture across teams.

Widgets:
- Open risk cases by severity.
- SLA breach count (last 24h).
- Pending parent approvals.
- Applications stuck >72h.
- Missed check-ins.
- Trust Builder workflow failures.

Actions:
- Drill to filtered queue.
- Assign owner.
- Trigger workflow retry.

### 4.2 Risk Queue
Columns:
- Case ID, Student, Persona, Program, Severity, Reason, Owner, SLA Due, Status.

Filters:
- Severity, Persona (Maya/Leo/David-family), Program, Owner, Status, SLA breach.

Bulk actions:
- Assign owner.
- Escalate to Safety/Finance/Admissions.
- Resolve with reason code.

### 4.3 Applicant 360
Tabs:
- Timeline (events + status transitions).
- Application (checklist, docs, status history).
- Finance (wallet/deposit/payments/approval lag).
- Parent Trust (ambassadors, prospectus, weekly snapshots).
- Safety (check-ins, support interactions, incidents).
- Community (cohort mode, engagement, mentor links).

### 4.4 Application Ops
Queue with document-level actions:
- Approve/reject doc item.
- Request re-upload.
- Advance status (`Draft -> Submitted -> In Review -> Accepted`).
- Log reason and audit entry.

### 4.5 Finance Ops
Views:
- Payment pipeline (Not Started, In Progress, Pending Parent Approval, Completed, Exception).
- Deposit trigger monitor (for Trust Builder).
- Reconciliation exceptions.

Actions:
- Mark verified.
- Flag dispute.
- Retry payment webhook sync.

### 4.6 Trust Hub Ops (David Journey)
Views:
- Parent profile and skepticism risk score.
- Ambassador match panel by zip code.
- Prospectus delivery status.
- Weekly snapshot scheduler state.

Actions:
- Refresh ambassador list.
- Re-send impact prospectus.
- Pause/resume weekly snapshots.

### 4.7 Safety Ops
Views:
- Safety pulse list by student/program.
- Missed check-ins and overdue timers.
- Active incidents with priority and owner.

Actions:
- Trigger outreach.
- Escalate incident.
- Close with postmortem note.

### 4.8 Community Ops
Views:
- Cohort engagement health.
- Moderation queue.
- Alumni mentor coverage.

Actions:
- Assign mentor.
- Pin announcements.
- Resolve moderation issues.

### 4.9 Workflow Control (n8n)
Views:
- Workflow runs by type (`Intent Engine`, `Trust Builder`, reminders, snapshots).
- Run status, duration, last error, retry count.

Actions:
- Retry run.
- Cancel stuck run.
- Open runbook link.

### 4.10 Analytics Studio
Dashboards:
- Funnel conversion by lifecycle stage.
- Parent approval turnaround.
- Payment completion and lag.
- Safety metrics.
- Community retention and alumni activation.
- Persona-level outcomes (Maya vs Leo vs parent-led cohorts).

## 5. Data Model (Core Entities)

### 5.1 `students`
- `id`, `name`, `persona_type`, `program_id`, `application_status`, `risk_level`, `owner_id`, `created_at`.

### 5.2 `applications`
- `id`, `student_id`, `status`, `submitted_at`, `reviewed_at`, `decision_at`, `decision`.

### 5.3 `application_checklist_items`
- `id`, `application_id`, `key`, `owner_type`, `required`, `completed`, `completed_at`.

### 5.4 `payments`
- `id`, `student_id`, `amount`, `source`, `status`, `processor_ref`, `created_at`.

### 5.5 `parent_profiles`
- `id`, `student_id`, `name`, `email`, `zip_code`, `trust_state`.

### 5.6 `parent_ambassador_matches`
- `id`, `parent_profile_id`, `ambassador_id`, `status`, `matched_at`.

### 5.7 `workflow_runs`
- `id`, `workflow_type`, `entity_id`, `entity_type`, `status`, `started_at`, `ended_at`, `error`.

### 5.8 `safety_checkins`
- `id`, `student_id`, `status`, `location`, `created_at`, `source`.

### 5.9 `risk_cases`
- `id`, `student_id`, `severity`, `reason_code`, `owner_id`, `status`, `sla_due_at`, `resolved_at`.

### 5.10 `audit_logs`
- `id`, `actor_id`, `entity_type`, `entity_id`, `action`, `before_json`, `after_json`, `created_at`.

## 6. API Contracts (MVP)

### 6.1 Queue APIs
- `GET /api/admin/risk-cases?severity=&owner=&status=&sla=`
- `PATCH /api/admin/risk-cases/:id` body: `{ status, ownerId, reasonCode }`

### 6.2 Applicant 360 APIs
- `GET /api/admin/students/:id/360`
- `POST /api/admin/students/:id/notes`

### 6.3 Application APIs
- `PATCH /api/admin/applications/:id/status` body: `{ status, reason }`
- `PATCH /api/admin/checklist-items/:id` body: `{ completed }`

### 6.4 Finance APIs
- `GET /api/admin/payments?status=&program=`
- `POST /api/admin/payments/:id/reconcile`

### 6.5 Trust Hub APIs
- `POST /api/admin/trust-builder/:studentId/run`
- `GET /api/admin/parents/:id/ambassadors`
- `POST /api/admin/parents/:id/prospectus/resend`
- `POST /api/admin/parents/:id/snapshots/schedule`

### 6.6 Safety APIs
- `GET /api/admin/safety/checkins?status=`
- `POST /api/admin/safety/incidents`
- `PATCH /api/admin/safety/incidents/:id`

### 6.7 Workflow APIs
- `GET /api/admin/workflows/runs?type=&status=`
- `POST /api/admin/workflows/runs/:id/retry`

## 7. Eventing and Automation Design

### 7.1 Event Bus Topics
- `application.submitted`
- `payment.deposit_received`
- `payment.parent_approved`
- `checkin.missed`
- `workflow.failed`

### 7.2 Workflow Triggers
- `payment.deposit_received` -> trigger Trust Builder workflow:
  1. match 3 local parent ambassadors
  2. send impact prospectus
  3. schedule weekly progress snapshot

- `application.submitted` -> create admissions review case
- `checkin.missed` -> create safety risk case + immediate alert

## 8. KPI Definitions (Admin)
- Match-to-application conversion rate.
- Application completion rate.
- Median time to parent approval.
- Payment completion rate.
- Risk case SLA compliance rate.
- Safety missed-check-in rate.
- Parent trust workflow completion rate.
- Alumni mentor activation rate.

## 9. Non-Functional Requirements
- Auditability: all mutations recorded with actor + before/after payload.
- Latency: queue/filter interactions <500ms p95.
- Availability: 99.9% monthly for console APIs.
- Security: SSO + RBAC + least privilege + PII masking by role.
- Compliance: retention policy and export tooling for audits.

## 10. MVP Delivery Plan

### Phase 1 (4-6 weeks)
- Command Center
- Risk Queue
- Applicant 360 (core tabs)
- Application Ops
- Workflow Control (read + retry)

### Phase 2 (3-4 weeks)
- Trust Hub Ops (David workflows)
- Finance Ops reconciliation board
- Safety Ops incident pipeline

### Phase 3 (3-4 weeks)
- Community Ops
- Analytics Studio deep-dive and cohort drilldowns
- Admin settings and automation templates

## 11. Implementation Notes for Current Prototype
- Keep existing student/parent prototype state as source fixtures.
- Add a separate `admin/` entry route and isolated admin shell.
- Reuse existing workflow event patterns (`ops.workflowEvents`) as initial mock backend schema.
- Build with table-first components and optimistic updates for queue actions.

