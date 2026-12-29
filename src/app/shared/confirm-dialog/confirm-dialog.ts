import {
  afterNextRender,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  input,
  output,
  viewChild,
} from '@angular/core';

/**
 * A modal yes/no question. It only asks and reports the answer:
 * the parent renders it with @if and does the actual work.
 */
@Component({
  selector: 'app-confirm-dialog',
  templateUrl: './confirm-dialog.html',
  styleUrl: './confirm-dialog.scss',
  // while busy, buttons are disabled and focus leaves the dialog, so listen on the document
  host: { '(document:keydown.escape)': 'onEscape($event)' },
})
export class ConfirmDialog {
  readonly title = input.required<string>();
  readonly message = input.required<string>();
  readonly confirmLabel = input('Delete');
  readonly busyLabel = input('Deleting…');
  readonly busy = input(false);
  readonly error = input<string | null>(null);

  readonly confirmed = output<void>();
  readonly cancelled = output<void>();

  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  constructor() {
    let opener: HTMLElement | null = null;

    // showModal() needs the element to be in the DOM
    afterNextRender(() => {
      // remember it first: showModal() moves focus into the dialog
      opener = document.activeElement as HTMLElement | null;
      this.dialog().nativeElement.showModal();
    });

    // removing a dialog from the DOM does not give focus back, so do it here
    inject(DestroyRef).onDestroy(() => {
      // while the modal is open, everything outside it cannot be focused
      this.dialog().nativeElement.close();
      opener?.focus();
    });
  }

  protected onEscape(event: Event): void {
    if (this.busy()) {
      event.preventDefault();
    }
  }

  // "cancel" is fired by Esc: keep the dialog open and let the parent remove it
  protected onCancel(event?: Event): void {
    event?.preventDefault();
    if (!this.busy()) {
      this.cancelled.emit();
    }
  }
}
