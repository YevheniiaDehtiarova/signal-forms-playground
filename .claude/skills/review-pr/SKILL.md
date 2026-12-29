---
name: review-pr
description: Use when asked to review a pull request or a feature branch of this project before merging it into master. Accepts a PR number, a PR URL or a branch name.
---

# Review a pull request

The goal is to find real problems before the merge. This is a read-only review:
do not edit files, commit, push or merge. Fix things only if the user asks
after reading the report.

## 1. Get the changes

`gh` is not installed, so use plain git.

- PR number or URL: `git fetch origin master pull/<number>/head`, then the head is `FETCH_HEAD`.
  Run `git rev-parse FETCH_HEAD` right away and use that hash afterwards.
- Branch name: `git fetch origin`, then the head is `origin/<branch>`.
- Commits: `git log origin/master..<head> --oneline`
- Diff: `git diff origin/master...<head>`

The PR title and description are not available through git. Ask for them only
if the purpose of the change is unclear from the commits and the code.

## 2. Read the code

Read every changed file in full, plus the code that calls it. A diff alone hides
missing cases. Read files at the reviewed commit (`git show <head>:<path>`) when
it is not checked out.

## 3. Check

**Correctness**
- Loading, error and empty states of every request
- Double clicks and repeated submits
- Actions that stay possible while a request is running

**Project rules** (`CLAUDE.md`)
- `@if` / `@for` / `@switch`, no `*ngIf` / `*ngFor`
- `signal`, `computed`, `input()`, `output()`, no `@Input()` / `@Output()`
- No NgModules
- Signal Forms validation lives in the schema function of `form()`
- Nothing changed in `src/app/legacy/`
- Code and comments in English

**Forms**: for a migrated form, also apply the checklist of the
`migrate-signal-forms` skill.

**Accessibility**: buttons have accessible names, dialogs manage focus and close
on Escape, errors are announced.

**Tests**: new behaviour is covered, including the failure path.

**Repository hygiene**: no local data (`db.json` records), secrets or personal
data in the diff.

## 4. Run tests and build

Only if the reviewed commit is checked out (`git rev-parse HEAD` matches it):
`npm test -- --watch=false` and `npm run build`. Run them from a path with an
uppercase drive letter (`C:\...`), otherwise Vitest fails to find the runner.
Uncommitted changes affect the result: mention them. If another commit is checked
out, do not switch branches; say that tests and build were not run.

## 5. Report

Write in Russian, address the user informally («ты»). The user is learning, so
explain why each finding matters.

1. Verdict in one line: ready to merge, or what blocks it.
2. Findings, most serious first, each marked **блокер**, **важно** or **мелочь**,
   with a file and line link, a concrete scenario that goes wrong, and a hint
   for the fix (not the finished code).
3. Test and build results, or why they were not run.
4. What was not checked, for example behaviour in the browser.

Report only problems you confirmed in the code. If there are none, say so; do not
invent findings to fill the list.
