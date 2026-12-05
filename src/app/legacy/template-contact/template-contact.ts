import { Component, signal } from '@angular/core';
import { JsonPipe } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';

/**
 * LEGACY — Template-driven contact form. TARGET FOR MIGRATION.
 *
 * Validation rules live in the TEMPLATE as HTML attributes (required, minlength, email...).
 * Things to migrate:
 *  [ ] separate signals + [(ngModel)]   -> one model signal + form()
 *  [ ] required / email / minlength     -> schema validators
 *     attributes in the template
 *  [ ] #ctrl="ngModel" for errors       -> field().errors()
 *  [ ] radio group                      -> same [formField] on every radio
 *  [ ] "phone required only when        -> conditional required({ when: ... })
 *      contact method is phone"
 */
type ContactMethod = 'email' | 'phone';

@Component({
  selector: 'app-template-contact',
  imports: [FormsModule, JsonPipe],
  templateUrl: './template-contact.html',
})
export class TemplateContact {
  protected readonly topics = ['General question', 'Bug report', 'Job offer'];

  protected readonly name = signal('');
  protected readonly email = signal('');
  protected readonly topic = signal('');
  protected readonly contactMethod = signal<ContactMethod>('email');
  protected readonly phone = signal('');
  protected readonly message = signal('');
  protected readonly agree = signal(false);

  protected readonly submitted = signal<unknown>(null);

  protected onSubmit(f: NgForm): void {
    if (f.invalid) {
      f.control.markAllAsTouched();
      return;
    }
    this.submitted.set(f.value);
    f.resetForm({ contactMethod: 'email', agree: false });
  }
}
