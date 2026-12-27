import { Component, resource, signal } from '@angular/core';
import { JsonPipe } from '@angular/common';
import {
  applyEach,
  disabled,
  email,
  form,
  FormField,
  FormRoot,
  minLength,
  pattern,
  required,
  validate,
  validateAsync,
} from '@angular/forms/signals';

interface ProfileData {
  fullName: string;
  email: string;
  country: string;
  // kept nested, exactly like the legacy FormGroup, so the template paths stay familiar
  passwords: {
    password: string;
    confirmPassword: string;
  };
  // FormArray -> a plain string[]; every item becomes its own field
  phones: string[];
  newsletter: boolean;
  frequency: string;
}

const TAKEN_EMAILS = ['admin@test.com', 'taken@test.com'];
const PHONE_PATTERN = /^\+?[0-9 ]{7,15}$/;

/** Fake backend call: "is this email already registered?" */
function isEmailTaken(value: string, signal: AbortSignal): Promise<boolean> {
  return new Promise((resolve, reject) => {
    const id = setTimeout(() => resolve(TAKEN_EMAILS.includes(value)), 600);
    // when the user keeps typing, the old request is cancelled
    signal.addEventListener('abort', () => {
      clearTimeout(id);
      reject(signal.reason);
    });
  });
}

@Component({
  selector: 'app-profile',
  imports: [FormField, FormRoot, JsonPipe],
  templateUrl: './profile.html',
})
export class Profile {
  protected readonly countries = [
    { code: 'at', name: 'Austria' },
    { code: 'sk', name: 'Slovakia' },
    { code: 'ua', name: 'Ukraine' },
  ];

  // single source of truth: replaces the whole FormBuilder tree
  protected readonly profileModel = signal<ProfileData>({
    fullName: '',
    email: '',
    country: '',
    passwords: { password: '', confirmPassword: '' },
    phones: [''],
    newsletter: false,
    frequency: 'weekly',
  });

  protected readonly submitted = signal<ProfileData | null>(null);

  protected readonly profileForm = form(
    this.profileModel,
    (path) => {
      required(path.fullName, { message: 'Name is required' });
      minLength(path.fullName, 2, { message: 'At least 2 characters' });

      required(path.email, { message: 'Email is required' });
      email(path.email, { message: 'Enter a valid email' });
      // async rule: the form is "pending" until the resource resolves
      validateAsync(path.email, {
        params: ({ value }) => value() || undefined,
        factory: (params) =>
          resource({
            params,
            loader: ({ params: value, abortSignal }) => isEmailTaken(value, abortSignal),
          }),
        onSuccess: (taken) =>
          taken ? { kind: 'emailTaken', message: 'This email is already registered' } : undefined,
        onError: () => ({ kind: 'emailCheck', message: 'Could not check the email' }),
      });

      required(path.country, { message: 'Country is required' });

      required(path.passwords.password, { message: 'Password is required' });
      minLength(path.passwords.password, 8, { message: 'At least 8 characters' });
      required(path.passwords.confirmPassword, { message: 'Please repeat the password' });
      // cross-field rule: valueOf() reads another field and tracks it as a dependency
      validate(path.passwords.confirmPassword, ({ value, valueOf }) =>
        value() && value() !== valueOf(path.passwords.password)
          ? { kind: 'passwordsMismatch', message: 'Passwords do not match' }
          : undefined,
      );

      // runs once for every item in the array, including items added later
      applyEach(path.phones, (phone) => {
        required(phone, { message: 'Phone is required' });
        pattern(phone, PHONE_PATTERN, { message: 'Enter a valid phone number' });
      });

      // replaces valueChanges + enable()/disable()
      disabled(path.frequency, { when: ({ valueOf }) => !valueOf(path.newsletter) });
    },
    {
      submission: {
        // runs only when every validator has passed
        action: async (field) => {
          this.submitted.set(field().value());
        },
        // by default a pending async check does not block submit; 'none' makes it block
        ignoreValidators: 'none',
      },
    },
  );

  protected addPhone(): void {
    this.profileModel.update((m) => ({ ...m, phones: [...m.phones, ''] }));
  }

  protected removePhone(index: number): void {
    this.profileModel.update((m) => ({ ...m, phones: m.phones.filter((_, i) => i !== index) }));
  }
}
