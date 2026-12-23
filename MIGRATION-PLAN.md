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
- [x] FormBuilder -> model signal + `form()`
- [x] passwordsMatch group validator -> `validate()` + `valueOf()`
- [x] FormArray phones -> array in the model + `applyEach()`
- [x] async "email taken" -> async validation in the schema (`validateAsync()` + `resource`)
- [x] `valueChanges` enable/disable -> `disabled()` rule
- [x] `statusChanges` + `markForCheck()` -> delete, not needed

## Step 4 (bonus) — Vitest tests for both versions

## Step 5 — save contact submissions to a fake API
Branch `feat/contact-api-grid`.
- [x] 5.1 Install `json-server`, add `db.json` with an empty `contacts` list and an `npm run api` script
- [x] 5.2 Add `provideHttpClient()` to `app.config.ts`
- [x] 5.3 Create `ContactService` with `add()` (POST)
- [x] 5.4 Call it from `submission.action`, disable the button while `submitting()`
- [x] 5.5 Show a server error in the form and keep the typed data if the POST fails

## Step 6 — show saved records in AG Grid
- [x] 6.1 Install `ag-grid-community` and `ag-grid-angular` (check Angular 22 support first)
- [x] 6.2 Load records with `httpResource` (GET), handle loading and error states
- [x] 6.3 Show them in the grid with sorting and filtering
- [x] 6.4 Refresh the grid after a successful submit
