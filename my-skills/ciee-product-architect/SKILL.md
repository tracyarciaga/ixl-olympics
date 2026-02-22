# Skill: ciee-product-architect

## Purpose
Define a clear, testable product architecture for the CIEE app that aligns with business goals: conversion, payment completion, community retention, and parent trust.

## Trigger
Use this skill when:
- The user asks for app/product architecture, feature prioritization, or workflow design.
- The task involves mapping Student and Parent journeys into concrete screens.

Do not use this skill when:
- The user only asks for visual polish with no feature or architecture decisions.
- The task is purely bug-fixing existing code.

## Inputs
- Required:
  - Business requirements and constraints.
  - Current deck/proposal context.
- Optional:
  - Existing app files, analytics assumptions, timeline constraints.

## Output
- Primary output: architecture blueprint and prioritized feature map.
- Secondary output: explicit MVP scope and measurable success criteria.

## Workflow
1. Extract hard requirements and non-negotiables.
2. Define user roles, core use cases, and lifecycle stages.
3. Map required capabilities to app modules/screens.
4. Prioritize MVP vs Phase 2+ features.
5. Define KPIs per module and handoff to implementation skills.

## Rules
- Tie each feature to a business outcome.
- Prefer simple architecture that can be demoed fast.
- Keep naming consistent across deck, code, and UI.
- Call out assumptions explicitly.

## Commands (optional)
```bash
rg --files
rg "TODO|FIXME|MVP|KPI" .
```

## Notes
Use lifecycle language consistently: Discover -> Explore -> Fund -> Apply -> Travel -> Alumni.
