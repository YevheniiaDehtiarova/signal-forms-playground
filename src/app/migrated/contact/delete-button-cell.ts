import { Component } from '@angular/core';
import { ICellRendererAngularComp } from 'ag-grid-angular';
import { ICellRendererParams } from 'ag-grid-community';
import { SavedContact } from './contact.model';

export type DeleteButtonCellParams = ICellRendererParams<SavedContact> & {
  onDelete: (contact: SavedContact) => void;
};

/** Grid cell with a button. It knows nothing about HTTP: it only reports the clicked row. */
@Component({
  selector: 'app-delete-button-cell',
  template: `
    <button type="button" [attr.aria-label]="'Delete ' + params.data?.name" (click)="onClick()">
      Delete
    </button>
  `,
})
export class DeleteButtonCell implements ICellRendererAngularComp {
  // set by the grid through agInit() before the first render
  protected params!: DeleteButtonCellParams;

  agInit(params: DeleteButtonCellParams): void {
    this.params = params;
  }

  // false: the grid creates a new cell instead of updating this one
  refresh(): boolean {
    return false;
  }

  protected onClick(): void {
    if (this.params.data) {
      this.params.onDelete(this.params.data);
    }
  }
}
