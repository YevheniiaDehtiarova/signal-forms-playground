import { HttpClient, httpResource } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ContactData, SavedContact } from './contact.model';

const CONTACTS_URL = 'http://localhost:3000/contacts';

@Injectable({ providedIn: 'root' })
export class ContactService {
  private readonly http = inject(HttpClient);

  // GET is a read, so httpResource: eager, and exposes value/isLoading/error/reload as signals.
  // Lives in the root service so the form can call contacts.reload() after a submit (step 6.4).
  readonly contacts = httpResource<SavedContact[]>(() => CONTACTS_URL, { defaultValue: [] });

  // cold observable: the POST is sent only when somebody subscribes
  add(contact: ContactData): Observable<SavedContact> {
    return this.http.post<SavedContact>(CONTACTS_URL, contact);
  }

  remove(id: string): Observable<void> {
    return this.http.delete<void>(`${CONTACTS_URL}/${id}`);
  }
}
