---
name: refer-doc
description: Read TILA's project brain and implementation reports, verify current progress against the checkout, and plan the next task without editing files.
---

# Refer Doc

Usage `refer-doc [task-slug] [next task]`. All paths are relative to the current TILA checkout, identified by `AGENTS.md`, `API/`, `Web/`, and `docs/`. Keep the workflow read-only, including when task history or reports are missing. Return a plan and leave implementation for a separate request.

Use a leading task slug to select a task, as in `refer-doc auth-login plan password reset`. Treat a plain-language request such as `refer-doc plan notebook creation` as a next task without a slug.

## Load the context

1. Read [AGENTS.md](../../../AGENTS.md), [the docs index](../../../docs/README.md), [the brain index](../../../docs/brain/README.md), `docs/brain/roadmap.md`, and `docs/brain/gaps.md`.
2. When the user supplies a task slug, use `docs/brain/task-history/<task-slug>.md` and the newest dated `docs/Implementations/<task-slug>_YYYY-MM-DD.md`. Match the exact slug and sort by the filename date. Follow relevant links to ADRs, older reports, story handoffs, and project docs. If a slug does not match either history or reports, say so and show relevant available slugs without silently substituting one.
3. With no slug, give a project-wide overview. Use the roadmap, gaps, and recent task-history entries and implementation reports to identify completed work, work in progress, and pending phases. If a next task is supplied, focus the additional reading on the components and decisions it touches.
4. If an older task has no implementation report or history, use the available docs and code and identify the missing record. Read the applicable module `AGENTS.md` and canonical technical docs for any area covered by the plan.

## Check current state

Check the branch, recent relevant commits, worktree status, and implementation paths or symbols cited by the docs. Verify only the areas needed for the summary or next task. Flag concrete drift, stale decisions, work present only in the current checkout, and claims you could not confirm. A historical difference is only drift when the current docs still present it as current. Treat Git and code as evidence for present behavior, and use prior decisions and corrections to preserve intent.

## Return the plan

- Summarize what is implemented, in progress, or pending, with links to the reports, brain entries, or code that support the summary.
- Call out the decisions and constraints that carry forward, plus any drift or verification gaps that affect the next task.
- Give ordered next steps, likely files or modules, and validation checks. Use the requested next task when provided. Otherwise, suggest the next step from the pertinent handoff or roadmap.
- Surface only open questions that materially affect the plan.
