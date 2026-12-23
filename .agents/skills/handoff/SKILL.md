---
name: handoff
description: Record a TILA task's implementation and update the project brain so another agent can continue. Use when asked to hand off completed or in-progress work.
---

# Handoff

Usage `handoff [task-slug]`. All paths are relative to the current TILA checkout, identified by `AGENTS.md`, `API/`, `Web/`, and `docs/`. Use the same checkout to read Git evidence and write the handoff.

## Identify the work

1. Use the requested task slug or infer it from the active task, existing task history, or a branch that clearly matches the task. Use the existing slug spelling, typically lowercase kebab case. Ask for the slug if the task is ambiguous.
2. Read [AGENTS.md](../../../AGENTS.md), the [TILA memory skill](../tila-memory/SKILL.md), the task history, and any associated plan, report, or story handoff. Review the relevant code, commits, and working tree changes. Include only changes attributable to the task, and mark their commit or uncommitted status when known.
3. Use code and Git for what exists, actual check results for what was verified, and the task discussion for intent and decisions. Label assumptions and record when a decision was revised and why.

## Write the implementation report

Create `docs/Implementations/<task-slug>_<YYYY-MM-DD>.md` using the current local date, for example `docs/Implementations/auth-login_2026-12-23.md`. Update the same file on a same-day rerun. Preserve still-valid details and note changes to earlier decisions. Keep prior dated reports for reference.

Include:

- **Scope and status** with a short explanation of what changed for the user or system, the branch and relevant commits, and links to the task history and related docs.
- **Technologies used** with each relevant framework, library, or tool and the role it plays in this task.
- **End-to-end flow** from the entry point to the result. Reference the real files and functions at each step. Use a short example for logic that is easier to understand with concrete input and output.
- **Decisions and rationale** with important tradeoffs, confirmed decisions, and assumptions that still need confirmation.
- **Files and verification** with key file links, commands and checks actually run, their results, including the `/TestCode` verdict if available, and any checks still pending.
- **Known gaps and next steps** with remaining work and blockers.

## Update the project brain

1. Append a dated entry to `docs/brain/task-history/<task-slug>.md`. If it is missing, initialize it from `docs/brain/task-history/_TEMPLATE.md` and then add the dated section. Earlier entries stay intact. A rerun with the same facts and report link needs no duplicate entry.
2. Add a relative link to the implementation report and record status, what changed, key decisions or user corrections, files, verification, and ordered next steps. Include pitfalls or setup details when the next agent will need them. Use the memory skill's rules for changes to `roadmap.md`, `gaps.md`, and ADRs.
3. For a large task, create or update `docs/stories/<task-slug>/HANDOFF.md` with any continuation details and link it from the task history.

Check both links and keep secrets out of the report and brain. This workflow writes documentation only. Report both paths, other brain files updated, and any pending checks or next steps.
