# Skill: ciee-qa-ship-check

## Purpose
Run a pragmatic release check focused on functionality, UX integrity, and demo readiness.

## Trigger
Use this skill when:
- The user asks to review, validate, test, or finalize the app.
- A major implementation milestone is complete.

Do not use this skill when:
- Work is still in early scaffolding and core flows are incomplete.
- The user asks only for roadmap/strategy discussion.

## Inputs
- Required:
  - Current app files and expected user flows.
- Optional:
  - Browser/device matrix and QA checklist preferences.

## Output
- Primary output: prioritized findings (bugs/risks/gaps) with file references.
- Secondary output: ship/no-ship recommendation and test coverage notes.

## Workflow
1. Verify critical paths (match, fund, apply, parent approval, community join).
2. Test edge cases and state transitions.
3. Check responsiveness and accessibility basics.
4. Record findings with severity and repro steps.
5. Summarize residual risk and next fixes.

## Rules
- Findings first, summary second.
- Prioritize user-impacting and conversion-breaking issues.
- Be explicit about untested areas.
- Do not claim tests ran if they did not.

## Commands (optional)
```bash
rg --files
rg "TODO|FIXME|console\.log" .
```

## Notes
Use concrete scenarios: student-first session and parent-approval session.
