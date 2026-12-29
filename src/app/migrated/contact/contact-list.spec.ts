import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ContactList } from './contact-list';
import { SavedContact } from './contact.model';

const URL = 'http://localhost:3000/contacts';

const ANNA: SavedContact = {
  id: 'a1',
  name: 'Anna',
  email: 'anna@example.com',
  topic: 'Question',
  contactMethod: 'email',
  phone: '',
  message: 'Hello there',
  agree: true,
};

describe('ContactList: delete', () => {
  beforeAll(() => {
    // jsdom does not implement modal dialogs
    HTMLDialogElement.prototype.showModal = function (this: HTMLDialogElement) {
      this.open = true;
    };
    HTMLDialogElement.prototype.close = function (this: HTMLDialogElement) {
      this.open = false;
    };
  });

  async function setup() {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const fixture = TestBed.createComponent(ContactList);
    const http = TestBed.inject(HttpTestingController);
    TestBed.tick();
    http.expectOne(URL).flush([ANNA]);
    await fixture.whenStable();

    const element = fixture.nativeElement as HTMLElement;
    const query = (selector: string) => element.querySelector<HTMLButtonElement>(selector);

    // the grid renders its cells asynchronously
    const rowButton = await vi.waitFor(() => {
      const button = query('app-delete-button-cell button');
      expect(button).not.toBeNull();
      return button!;
    });
    // a real click focuses the button, click() in jsdom does not
    rowButton.focus();
    rowButton.click();
    TestBed.tick();

    return { http, query, rowButton };
  }

  afterEach(() => TestBed.inject(HttpTestingController).verify());

  it('sends nothing when the user cancels', async () => {
    const { query } = await setup();

    query('dialog .secondary')!.click();
    TestBed.tick();

    expect(query('dialog')).toBeNull();
  });

  it('returns focus to the Delete button after cancelling', async () => {
    const { query, rowButton } = await setup();
    query('dialog .secondary')!.focus();

    query('dialog .secondary')!.click();
    TestBed.tick();

    expect(document.activeElement).toBe(rowButton);
  });

  it('moves focus to the heading after deleting', async () => {
    const { http, query } = await setup();

    query('dialog .confirm')!.click();
    http.expectOne(`${URL}/a1`).flush(null);
    TestBed.tick();
    http.expectOne(URL).flush([]);

    expect(document.activeElement).toBe(query('h2'));
  });

  it('deletes once, then reloads the list and closes the dialog', async () => {
    const { http, query } = await setup();

    const confirm = query('dialog .confirm')!;
    confirm.click();
    confirm.click(); // a double click before the button is re-rendered as disabled
    TestBed.tick();
    expect(confirm.disabled).toBe(true);
    expect(confirm.textContent).toContain('Deleting…');

    const request = http.expectOne(`${URL}/a1`);
    expect(request.request.method).toBe('DELETE');
    request.flush(null);
    TestBed.tick();

    http.expectOne(URL).flush([]);
    expect(query('dialog')).toBeNull();
  });

  it('keeps the dialog open with an error when the request fails', async () => {
    const { http, query } = await setup();

    query('dialog .confirm')!.click();
    http.expectOne(`${URL}/a1`).flush('', { status: 500, statusText: 'Server Error' });
    TestBed.tick();

    expect(query('dialog .error')?.textContent).toContain('Could not delete');
    expect(query('dialog .confirm')!.disabled).toBe(false);
  });
});
