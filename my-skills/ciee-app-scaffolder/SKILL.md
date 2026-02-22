# Skill: ciee-app-scaffolder

## Purpose
Create or restructure a clean app foundation so features can be implemented quickly without rework.

## Trigger
Use this skill when:
- The app needs initial scaffolding or major file/module reorganization.
- The user asks to "create the app" or "set up the project".

Do not use this skill when:
- The app structure is already stable and only small feature edits are needed.
- The task is limited to content copy changes.

## Inputs
- Required:
  - Target stack (vanilla web, React, etc.).
  - Initial feature scope.
- Optional:
  - Naming preferences and coding conventions.

## Output
- Primary output: runnable scaffold with clear folder structure.
- Secondary output: starter components, data models, and route/state skeleton.

## Workflow
1. Inspect repository state and existing files.
2. Propose minimal, scalable folder/module structure.
3. Create files for shell layout, style tokens, and feature modules.
4. Add sample data and placeholders for major flows.
5. Validate boot/run behavior and summarize structure.

## Rules
- Keep dependencies minimal unless clearly needed.
- Prefer composable modules over monolithic files.
- Ensure mobile + desktop baseline responsiveness.
- Do not overwrite unrelated user files.

## Commands (optional)
```bash
rg --files
ls -la
```

## Notes
When uncertain, build a dependency-light prototype first, then layer framework complexity later.
