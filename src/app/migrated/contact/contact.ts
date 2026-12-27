import { Component, inject, signal } from '@angular/core';
import { JsonPipe } from '@angular/common';
import { email, form, FormField, FormRoot, minLength, required } from '@angular/forms/signals';

import { firstValueFrom } from 'rxjs';
import { ContactData, SavedContact } from './contact.model';
import { ContactService } from './contact.service';

// kept as a constant so the form can be reset to it after submit
const INITIAL_CONTACT: ContactData = {
  name: '',
  email: '',
  topic: '',
  contactMethod: 'email',
  phone: '',
  message: '',
  agree: false,
};

@Component({
  selector: 'app-contact',
  imports: [FormField, FormRoot, JsonPipe],
  templateUrl: './contact.html',
})
export class Contact {
  private readonly contactService = inject(ContactService);

  protected readonly topics = ['General question', 'Bug report', 'Job offer'];

  // single source of truth for all form data
  protected readonly contactModel = signal<ContactData>(INITIAL_CONTACT);
  protected readonly submitted = signal<SavedContact | null>(null);
  // not a form error: that would keep the form invalid and block a retry
  protected readonly serverError = signal<string | null>(null);

  protected readonly contactForm = form(this.contactModel, (path)=> {
    required(path.name, {message: 'Name is required'});
    minLength(path.name, 2, {message: 'At least 2 characters'});
    required(path.email, {message: 'Email is required'});
    email(path.email, {message: 'Enter a valid email'});
    required(path.topic, {message: 'Please choose a topic'});
    required(path.message, {message: 'Message is required'});
    minLength(path.message,20, { message: 'At least 20 characters'});
    required( path.agree, {message: 'You must agree'});
    required(path.phone, {
  message: 'Phone is required when contact method is phone',
  when: ({ valueOf }) => valueOf(path.contactMethod) === 'phone',
});
  }, {
    submission: {
      // runs only when the form is valid
      action: async (field) => {
        // the form stays in submitting() until this promise settles
        this.serverError.set(null);
        try {
          const saved = await firstValueFrom(this.contactService.add(field().value()));
          this.submitted.set(saved);
          // the grid reads the same resource from the root service, so it updates itself
          this.contactService.contacts.reload();
          // sets the initial value back and clears touched/dirty
          field().reset(INITIAL_CONTACT);
        } catch {
          // no reset here, so the typed data stays
          this.serverError.set('Could not send the message. Please try again.');
        }
      },
    },
  });
}
