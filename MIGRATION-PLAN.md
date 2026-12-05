# Signal Forms migration plan

## Step 1 — basics (`/basics`)
Read `src/app/signal-basics/login-form.ts`. Play with it and watch the "Live state" panel.

## Step 2 — migrate the template-driven contact form (you first, then review)
Create `src/app/migrated/contact/contact.ts` + `.html`, add route `migrated/contact`.
- One `signal<ContactData>()` model instead of 7 separate signals
- Validators move from HTML attributes into the schema function
- `#ctrl="ngModel"` -> `contactForm.name().errors()`
- Phone required only for contact method "phone" -> `required(path.phone, { when: ... })`

## Step 3 — migrate the reactive profile form (together)
Create `src/app/migrated/profile/`, add route `migrated/profile`.
- FormBuilder -> model signal + `form()`
- passwordsMatch group validator -> `validate()` + `valueOf()`
- FormArray phones -> array in the model + `applyEach()`
- async "email taken" -> async validation in the schema
- `valueChanges` enable/disable -> `disabled()` rule
- `statusChanges` + `markForCheck()` -> delete, not needed

## Step 4 (bonus) — Vitest tests for both versions
