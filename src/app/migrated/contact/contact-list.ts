import { Component, inject } from '@angular/core';
import { AgGridAngular } from 'ag-grid-angular';
import { AllCommunityModule, ColDef, ModuleRegistry } from 'ag-grid-community';
import { SavedContact } from './contact.model';
import { ContactService } from './contact.service';

// since AG Grid 33 features are modules: register them once, otherwise the grid throws
ModuleRegistry.registerModules([AllCommunityModule]);

@Component({
  selector: 'app-contact-list',
  imports: [AgGridAngular],
  templateUrl: './contact-list.html',
})
export class ContactList {
  protected readonly contacts = inject(ContactService).contacts;

  protected readonly columnDefs: ColDef<SavedContact>[] = [
    { field: 'name' },
    { field: 'email' },
    { field: 'topic' },
    { field: 'contactMethod', headerName: 'Contact method' },
    { field: 'phone' },
    { field: 'message', flex: 2 },
    { field: 'agree' },
  ];

  // applied to every column: click a header to sort, use the filter menu to filter
  protected readonly defaultColDef: ColDef<SavedContact> = {
    sortable: true,
    filter: true,
    flex: 1,
    minWidth: 120,
  };
}
