# Signal Forms Playground

## About
Pet project for learning Angular Signal Forms and practicing AI-assisted development
(Claude Code, Angular CLI MCP server, Angular agent skills).
Main exercise: migrate legacy Reactive and Template-driven forms to Signal Forms.

## Stack
- Angular 22: standalone components, zoneless, OnPush by default
- Signal Forms from `@angular/forms/signals`
- Vitest for unit tests, SCSS
- NgRx: NOT used yet (maybe later)

## Project structure
- `src/app/signal-basics/` – reference example of Signal Forms (login form)
- `src/app/legacy/` – OLD forms (Reactive, Template-driven). Do NOT modify, they are the "before" state
- `src/app/migrated/` – migrated Signal Forms versions go here
- `MIGRATION-PLAN.md` – migration steps and checklist

## Code rules
- Built-in control flow (`@if`, `@for`, `@switch`), never `*ngIf` / `*ngFor`
- Signals for state: `signal`, `computed`, `input()`, `output()`; no `@Input()` / `@Output()` decorators
- No NgModules
- Signal Forms validation goes in the schema function of `form()`, not in the template
- Before using a Signal Forms API you are unsure about, check it with the angular-cli MCP `search_documentation` tool

## How to work with me
- I am learning. Explain the idea first, then show code
- Communicate in Russian, address me informally («ты»). Code and comments in English
- For migration tasks: give hints and review MY code; do not write the whole solution unless I ask "напиши сам"
- Before editing more than one file, show a short plan and wait for my OK
- After changes, run the build via MCP and fix errors yourself

## Commands
- `npm start` – dev server on http://localhost:4200
- `npm test` – unit tests (Vitest)
- `npm run build` – production build