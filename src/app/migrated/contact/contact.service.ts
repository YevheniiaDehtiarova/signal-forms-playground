import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ContactData, SavedContact } from './contact.model';

const CONTACTS_URL = 'http://localhost:3000/contacts';

@Injectable({ providedIn: 'root' })
export class ContactService {
  private readonly http = inject(HttpClient);

  // cold observable: the POST is sent only when somebody subscribes
  add(contact: ContactData): Observable<SavedContact> {
    return this.http.post<SavedContact>(CONTACTS_URL, contact);
  }
}
