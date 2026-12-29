import {
  afterNextRender,
  Component,
  ElementRef,
  inject,
  Injector,
  signal,
  viewChild,
} from '@angular/core';
import { AgGridAngular } from 'ag-grid-angular';
import { AllCommunityModule, ColDef, ModuleRegistry } from 'ag-grid-community';
import { ConfirmDialog } from '../../shared/confirm-dialog/confirm-dialog';
import { SavedContact } from './contact.model';
import { ContactService } from './contact.service';
import { DeleteButtonCell } from './delete-button-cell';

// since AG Grid 33 features are modules: register them once, otherwise the grid throws
ModuleRegistry.registerModules([AllCommunityModule]);

@Component({
  selector: 'app-contact-list',
  imports: [AgGridAngular, ConfirmDialog],
  templateUrl: './contact-list.html',
})
export class ContactList {
  private readonly contactService = inject(ContactService);
  protected readonly contacts = this.contactService.contacts;
  private readonly injector = inject(Injector);
  private readonly heading = viewChild.required<ElementRef<HTMLHeadingElement>>('heading');

  // the contact waiting for confirmation: null means the dialog is closed
  protected readonly pendingDelete = signal<SavedContact | null>(null);
  protected readonly deleting = signal(false);
  protected readonly deleteError = signal<string | null>(null);

  protected readonly columnDefs: ColDef<SavedContact>[] = [
    { field: 'name' },
    { field: 'email' },
    { field: 'topic' },
    { field: 'contactMethod', headerName: 'Contact method' },
    { field: 'phone' },
    { field: 'message', flex: 2 },
    { field: 'agree' },
    {
      headerName: 'Actions',
      // always visible, even when the other columns need horizontal scrolling
      pinned: 'right',
      flex: 0,
      width: 120,
      cellRenderer: DeleteButtonCell,
      // arrow function keeps `this` pointing to the component
      cellRendererParams: { onDelete: (contact: SavedContact) => this.askDelete(contact) },
      sortable: false,
      filter: false,
    },
  ];

  // applied to every column: click a header to sort, use the filter menu to filter
  protected readonly defaultColDef: ColDef<SavedContact> = {
    sortable: true,
    filter: true,
    flex: 1,
    minWidth: 120,
  };

  protected askDelete(contact: SavedContact): void {
    this.deleteError.set(null);
    this.pendingDelete.set(contact);
  }

  protected cancelDelete(): void {
    this.pendingDelete.set(null);
  }

  protected confirmDelete(): void {
    const contact = this.pendingDelete();
    // the disabled button appears only after re-rendering, so guard here too
    if (!contact || this.deleting()) {
      return;
    }
    this.deleting.set(true);
    this.deleteError.set(null);

    this.contactService.remove(contact.id).subscribe({
      next: () => {
        this.deleting.set(false);
        this.pendingDelete.set(null);
        this.contacts.reload();
        // the row and its button are going away: once the dialog is removed, focus the heading
        afterNextRender(() => this.heading().nativeElement.focus(), { injector: this.injector });
      },
      error: () => {
        this.deleting.set(false);
        this.deleteError.set('Could not delete the contact. Try again.');
      },
    });
  }
}
