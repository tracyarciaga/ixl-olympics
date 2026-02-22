# Skill: <skill-name>

## Purpose
Describe exactly what this skill does and when to use it.

## Trigger
Use this skill when:
- The user explicitly asks for `<skill-name>` (or `$<skill-name>`).
- The task matches: `<short description of matching tasks>`.

Do not use this skill when:
- `<boundary/exception 1>`
- `<boundary/exception 2>`

## Inputs
- Required:
  - `<input 1>`
  - `<input 2>`
- Optional:
  - `<optional input>`

## Output
- Primary output: `<what is produced>`
- Secondary output: `<logs, notes, artifacts>`

## Workflow
1. Confirm scope and assumptions from the request.
2. Gather only the minimum required files/context.
3. Execute the core task steps.
4. Validate results (tests/checks/lint as relevant).
5. Summarize changes, risks, and next actions.

## Rules
- Keep edits minimal and focused.
- Prefer deterministic commands.
- Do not alter unrelated files.
- If blocked (missing files/tools/permissions), state the blocker and continue with the best fallback.

## Commands (optional)
Use concrete command patterns here if this skill is command-driven.

```bash
# Example placeholders
rg --files
rg "TODO|FIXME" .
```

## References (optional)
- `path/to/reference.md`
- `path/to/template.file`

## Notes
Add implementation details that should be followed every time this skill is used.
