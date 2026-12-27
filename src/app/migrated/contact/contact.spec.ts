import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Contact } from './contact';

describe('Contact (Signal Forms)', () => {
  async function setup() {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const fixture = TestBed.createComponent(Contact);

    // ContactService loads the list right away: run effects so the GET is sent,
    // then answer it, otherwise whenStable() would wait for it forever
    TestBed.tick();
    TestBed.inject(HttpTestingController).expectOne('http://localhost:3000/contacts').flush([]);
    await fixture.whenStable();

    const element = fixture.nativeElement as HTMLElement;
    return { fixture, element };
  }

  it('shows the required error for an empty name only after blur', async () => {
    const { fixture, element } = await setup();
    const nameInput = element.querySelector<HTMLInputElement>('#name')!;
    const nameField = nameInput.closest('.field')!;

    // untouched field: invalid, but the error is hidden
    expect(nameField.querySelector('.error')).toBeNull();

    nameInput.dispatchEvent(new Event('blur'));
    await fixture.whenStable();

    expect(nameField.querySelector('.error')?.textContent).toContain('Name is required');
  });
});
