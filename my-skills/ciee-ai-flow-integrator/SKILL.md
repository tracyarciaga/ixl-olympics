# Skill: ciee-ai-flow-integrator

## Purpose
Implement AI-related product behavior and workflow orchestration logic in a practical, demoable way.

## Trigger
Use this skill when:
- The task requires AI matching logic, explainability, risk scoring, or nudge behavior.
- The task involves wiring workflow states that represent n8n-style automation.

Do not use this skill when:
- The task is static UI only with no behavior logic.
- The user asks for legal tooling unrelated to app workflows.

## Inputs
- Required:
  - Matching dimensions (interests, budget, duration, style).
  - Workflow requirements (doc collection, reminders, escalation).
- Optional:
  - Real API endpoints, model outputs, analytics events.

## Output
- Primary output: AI behavior layer and orchestration-friendly state updates.
- Secondary output: explainability text, risk labels, and trigger conditions.

## Workflow
1. Define deterministic scoring baseline for recommendations.
2. Add explainability for each recommendation.
3. Implement engagement risk detection rules.
4. Connect risk/state changes to workflow statuses.
5. Surface advisor escalation and audit-friendly states.

## Rules
- Start with deterministic logic, then abstract for real model integration.
- Always show "why" for AI decisions.
- Keep workflow transitions explicit and testable.
- Avoid black-box behavior in demos.

## Commands (optional)
```bash
rg "match|risk|nudge|workflow|advisor" .
```

## Notes
n8n is the orchestration layer; AI services should remain modular and replaceable.
