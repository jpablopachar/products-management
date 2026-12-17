import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ConfirmDialog } from './confirm-dialog';

describe('ConfirmDialog', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [ConfirmDialog] });
  });

  async function createDialog() {
    const fixture = TestBed.createComponent(ConfirmDialog);
    fixture.componentRef.setInput('message', 'Delete this product?');
    await fixture.whenStable();

    const dialog = fixture.nativeElement.querySelector('dialog') as HTMLDialogElement;
    const showModal = vi.fn(() => {
      dialog.open = true;
    });
    const close = vi.fn(() => {
      dialog.open = false;
      dialog.dispatchEvent(new Event('close'));
    });

    Object.defineProperty(dialog, 'showModal', { configurable: true, value: showModal });
    Object.defineProperty(dialog, 'close', { configurable: true, value: close });

    return { close, dialog, fixture, showModal };
  }

  it('renders its message and configured button labels', async () => {
    const { fixture } = await createDialog();
    fixture.componentRef.setInput('confirmLabel', 'Remove');
    fixture.componentRef.setInput('cancelLabel', 'Keep');
    await fixture.whenStable();

    const buttons = Array.from(fixture.nativeElement.querySelectorAll('button')) as HTMLButtonElement[];

    expect(fixture.nativeElement.querySelector('.confirm-dialog__message').textContent).toContain(
      'Delete this product?',
    );
    expect(buttons.map((button) => button.textContent.trim())).toEqual(['Keep', 'Remove']);
  });

  it('opens once and emits closed when the open dialog closes', async () => {
    const { close, dialog, fixture, showModal } = await createDialog();
    const closed = vi.fn();
    fixture.componentInstance.closed.subscribe(closed);

    fixture.componentInstance.open();
    fixture.componentInstance.open();
    expect(showModal).toHaveBeenCalledOnce();
    expect(dialog.open).toBe(true);

    fixture.componentInstance.close();
    expect(close).toHaveBeenCalledOnce();
    expect(closed).toHaveBeenCalledOnce();
  });

  it('emits confirmation only when it is not loading', async () => {
    const { fixture } = await createDialog();
    const confirmed = vi.fn();
    fixture.componentInstance.confirmed.subscribe(confirmed);
    const confirmButton = fixture.nativeElement.querySelector(
      '.btn--primary',
    ) as HTMLButtonElement;

    confirmButton.click();
    await fixture.whenStable();
    expect(confirmed).toHaveBeenCalledOnce();

    fixture.componentRef.setInput('loading', true);
    await fixture.whenStable();
    confirmButton.click();

    expect(confirmButton.disabled).toBe(true);
    expect(confirmed).toHaveBeenCalledOnce();
  });

  it('shows loading and error feedback and prevents native cancellation while loading', async () => {
    const { dialog, fixture } = await createDialog();
    fixture.componentRef.setInput('loading', true);
    fixture.componentRef.setInput('error', 'Deletion failed');
    fixture.componentRef.setInput('loadingLabel', 'Removing...');
    await fixture.whenStable();

    const cancelEvent = new Event('cancel', { cancelable: true });
    dialog.dispatchEvent(cancelEvent);

    expect(dialog.getAttribute('aria-busy')).toBe('true');
    expect(fixture.nativeElement.querySelector('[role="alert"]').textContent).toContain(
      'Deletion failed',
    );
    expect(fixture.nativeElement.querySelector('[role="status"]').textContent).toContain(
      'Removing...',
    );
    expect(fixture.nativeElement.querySelector('.btn--primary').textContent).toContain(
      'Removing...',
    );
    expect(cancelEvent.defaultPrevented).toBe(true);
  });
});
