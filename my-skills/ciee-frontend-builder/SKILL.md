# Skill: ciee-frontend-builder

## Purpose
Implement high-impact frontend screens and interactions for Student and Parent experiences.

## Trigger
Use this skill when:
- The task is to build or refine UI for matching, wallet, community, or parent controls.
- The user asks for concrete app screens and interactions.

Do not use this skill when:
- The task is backend-only or data-pipeline-only.
- The user requests architecture docs without implementation.

## Inputs
- Required:
  - Screen list and acceptance criteria.
  - Existing design tokens and layout constraints.
- Optional:
  - Brand guidelines and content copy.

## Output
- Primary output: implemented UI screens/components with interactions.
- Secondary output: updated styles, reusable component patterns.

## Workflow
1. Implement shared layout and visual tokens.
2. Build role-based navigation (Student/Parent).
3. Implement priority feature screens and CTA flows.
4. Add interaction states (loading, success, warning, empty).
5. Verify responsiveness and usability.

## Rules
- Keep CTA hierarchy obvious on each screen.
- Avoid generic visual defaults; make UI intentional.
- Keep accessibility baseline (contrast, labels, keyboard focus).
- Use concise, realistic product copy.

## Commands (optional)
```bash
rg --files
rg "class=|id=|TODO" index.html styles.css app.js
```

## Notes
Preserve consistent wording for core pillars: AI Match, Citizen Pass, Community, AI Ops.
