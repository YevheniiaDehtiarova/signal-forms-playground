import { Component, signal } from '@angular/core';
import { JsonPipe } from '@angular/common';
import {
  debounce,
  email,
  form,
  FormField,
  minLength,
  required,
  validate,
} from '@angular/forms/signals';

/**
 * STEP 1 — Signal Forms basics.
 *
 * 1. The model is a plain signal  ->  the single source of truth.
 * 2. form(model, schema)          ->  builds a FieldTree that mirrors the model.
 * 3. [formField]                  ->  two-way binding input <-> field.
 * 4. field()                      ->  calling a node returns its STATE (value, valid, errors...).
 */
interface LoginData {
  email: string;
  password: string;
  rememberMe: boolean;
}

@Component({
  selector: 'app-login-form',
  imports: [FormField, JsonPipe],
  templateUrl: './login-form.html',
})
export class LoginForm {
  protected readonly loginModel = signal<LoginData>({
    email: '',
    password: '',
    rememberMe: false,
  });

  protected readonly loginForm = form(this.loginModel, (path) => {
    // validation lives in the schema function, not in the template
    debounce(path.email, 300);
    required(path.email, { message: 'Email is required' });
    email(path.email, { message: 'Enter a valid email address' });

    required(path.password, { message: 'Password is required' });
    minLength(path.password, 8, { message: 'At least 8 characters' });

    // custom rule: return undefined when OK, an error object when not
    validate(path.password, ({ value }) =>
      /\d/.test(value()) ? undefined : { kind: 'digit', message: 'Must contain a digit' },
    );
  });

  protected readonly submitted = signal<LoginData | null>(null);

  protected fillDemo(): void {
    // updating a field also updates the model signal
    this.loginForm.email().value.set('alice@wonderland.com');
    this.loginForm.password().value.set('rabbit123');
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();
    if (this.loginForm().invalid()) {
      return;
    }
    this.submitted.set(this.loginModel());
  }
}
