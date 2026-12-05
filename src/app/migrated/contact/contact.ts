import { Component, signal } from '@angular/core';
import { form, FormField, minLength, required } from '@angular/forms/signals';

type ContactMethod = 'email' | 'phone';

interface ContactData {
  name: string;
  email: string;
  topic: string;
  contactMethod: ContactMethod;
  phone: string;
  message: string;
  agree: boolean;
}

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
  imports: [FormField],
  templateUrl: './contact.html',
})
export class Contact {
  protected readonly topics = ['General question', 'Bug report', 'Job offer'];

  // single source of truth for all form data
  protected readonly contactModel = signal<ContactData>(INITIAL_CONTACT);
  protected readonly contactForm = form(this.contactModel, (path)=> {
    required(path.name, {message: 'name is required'});
    minLength(path.name, 3, {message: 'minimun 3 symbolss'});
    required(path.email, {message: 'Email is required ,enter valid email'});
    required(path.topic, {message: 'please choose a topic'});
    required(path.message, {message: 'message is required'});
    minLength(path.message,20, { message: ' at least 20 characters'});
    required( path.agree, {message: 'you must agree'});
    required(path.phone, {
  message: 'Phone is required',
  when: ({ valueOf }) => valueOf(path.contactMethod) === 'phone',
});
  });
}
