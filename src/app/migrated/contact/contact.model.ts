export type ContactMethod = 'email' | 'phone';

export interface ContactData {
  name: string;
  email: string;
  topic: string;
  contactMethod: ContactMethod;
  phone: string;
  message: string;
  agree: boolean;
}

// a record returned by the API: json-server adds a string id
export interface SavedContact extends ContactData {
  id: string;
}
