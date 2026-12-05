import { ChangeDetectorRef, Component, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { JsonPipe } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  AbstractControl,
  AsyncValidatorFn,
  FormArray,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { map, of, timer } from 'rxjs';

/**
 * LEGACY — Reactive Forms profile form. TARGET FOR MIGRATION.
 *
 * Things to migrate (each one has its own Signal Forms counterpart):
 *  [ ] FormBuilder group             -> signal model + form()
 *  [ ] Validators.*                  -> required / email / minLength / pattern in schema
 *  [ ] async validator (email taken) -> async validation in schema
 *  [ ] group validator (passwords)   -> cross-field validate() using valueOf()
 *  [ ] FormArray of phones           -> array in the model + applyEach()
 *  [ ] valueChanges -> enable/disable-> disabled() rule in schema
 *  [ ] statusChanges + markForCheck  -> not needed: state is already signals
 */

const TAKEN_EMAILS = ['admin@test.com', 'taken@test.com'];

/** Fake backend call: "is this email already registered?" */
const emailTakenValidator: AsyncValidatorFn = (control: AbstractControl) => {
  if (!control.value) {
    return of(null);
  }
  return timer(600).pipe(
    map(() => (TAKEN_EMAILS.includes(control.value) ? { emailTaken: true } : null)),
  );
};

const passwordsMatchValidator: ValidatorFn = (group: AbstractControl): ValidationErrors | null => {
  const password = group.get('password')?.value;
  const confirm = group.get('confirmPassword')?.value;
  return password && confirm && password !== confirm ? { passwordsMismatch: true } : null;
};

@Component({
  selector: 'app-reactive-profile',
  imports: [ReactiveFormsModule, JsonPipe],
  templateUrl: './reactive-profile.html',
})
export class ReactiveProfile implements OnInit {
  private readonly fb = inject(FormBuilder).nonNullable;
  private readonly destroyRef = inject(DestroyRef);
  private readonly cdr = inject(ChangeDetectorRef);

  protected readonly countries = [
    { code: 'at', name: 'Austria' },
    { code: 'sk', name: 'Slovakia' },
    { code: 'ua', name: 'Ukraine' },
  ];

  protected readonly profileForm = this.fb.group({
    fullName: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email], [emailTakenValidator]],
    country: ['', Validators.required],
    passwords: this.fb.group(
      {
        password: ['', [Validators.required, Validators.minLength(8)]],
        confirmPassword: ['', Validators.required],
      },
      { validators: passwordsMatchValidator },
    ),
    phones: this.fb.array([this.createPhone()]),
    newsletter: [false],
    frequency: [{ value: 'weekly', disabled: true }],
  });

  protected readonly submitted = signal<unknown>(null);

  get phones(): FormArray {
    return this.profileForm.controls.phones;
  }

  ngOnInit(): void {
    // classic imperative pattern: react to one control to enable/disable another
    this.profileForm.controls.newsletter.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((on) => {
        const frequency = this.profileForm.controls.frequency;
        on ? frequency.enable() : frequency.disable();
      });

    // OnPush is the default in v22: the async validator finishes "outside" any
    // template event, so we must tell Angular to re-render. Signal Forms don't need this.
    this.profileForm.statusChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.cdr.markForCheck());
  }

  protected addPhone(): void {
    this.phones.push(this.createPhone());
  }

  protected removePhone(index: number): void {
    this.phones.removeAt(index);
  }

  protected onSubmit(): void {
    if (this.profileForm.invalid) {
      this.profileForm.markAllAsTouched();
      return;
    }
    this.submitted.set(this.profileForm.getRawValue());
  }

  private createPhone() {
    return this.fb.control('', [Validators.required, Validators.pattern(/^\+?[0-9 ]{7,15}$/)]);
  }
}
