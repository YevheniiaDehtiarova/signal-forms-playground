---
name: migrate-signal-forms
description: Use when migrating a Reactive or Template-driven Angular form to Signal Forms, or when checking that a migrated form behaves like its legacy version.
---

# Migrate a form to Signal Forms

The goal is the same behaviour as the legacy form, written with Signal Forms.
Project rules in `CLAUDE.md` still apply: give hints and review the user's code,
and write the whole solution only when the user asks for it.

## Workflow

1. Read the legacy component and template. Do not edit files in `src/app/legacy/`.
2. List every field in an inventory table: initial value, validators with their
   parameters, exact error messages, when each error is visible, required and
   disabled conditions, subscriptions, and what gets submitted.
3. Show a short file plan and wait for approval.
4. Create the model interface and one `signal` with the initial values.
5. Move every validator from the template and `FormBuilder` into the schema
   function of `form()`.
6. Replace `ngModel` and `formControlName` with `[formField]`, and submit through
   `[formRoot]` with `submission.action`.
7. Add the route in `app.routes.ts` and the menu link in `app.html`.
8. Compare the result with the inventory table. Fix each difference or report it.
9. Add tests, then run the tests and the build.

## Mapping

| Legacy | Signal Forms |
|---|---|
| Several signals or a `FormGroup` | One model signal and `form()` |
| `Validators.*`, HTML attributes | `required`, `email`, `minLength`, `pattern` |
| `@if (e['required'])` per error | `@for` over `field().errors()` |
| Conditional `required` in the template | `required(path, { when })` |
| Group validator | `validate()` with `valueOf()` |
| `FormArray` | Array in the model and `applyEach()` |
| Async validator | `validateHttp()` for HTTP, `validateAsync()` otherwise |
| `valueChanges` with `enable()`/`disable()` | `disabled(path, { when })` |
| `statusChanges` with `markForCheck()` | Delete it: field state is signals |

## Checklist: mistakes already made in this project

- Validator parameters match (`minLength` 2 in legacy stays 2).
- Error messages are copied word for word, including capital letters.
- Cross-field conditions match, for example when one password is still empty.
- No new error appears that the legacy form did not show, unless reported.
- Forms with async rules set `ignoreValidators: 'none'` in `submission`, because
  submit does not wait for pending checks by default. Report this as a
  difference if the legacy form allowed it.
- Hidden fields: check what ends up in the submitted data.
- A failed request keeps the typed data: call `reset()` only after success.

## Verification

- Check an unfamiliar API with the angular-cli MCP `search_documentation` tool.
- Run tests from a path with an uppercase drive letter (`C:\...`). With `c:\`,
  Vitest fails with "failed to find the runner".
