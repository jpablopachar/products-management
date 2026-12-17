import { Component, ElementRef, input, output, viewChild } from '@angular/core'

/**
 * Diálogo de confirmación reutilizable basado en el elemento nativo `dialog`.
 *
 * Permite mostrar un mensaje, confirmar o cancelar una acción y representar
 * estados de carga o error sin añadir dependencias externas.
 */
@Component({
  imports: [],
  selector: 'app-confirm-dialog',
  styleUrl: './confirm-dialog.scss',
  templateUrl: './confirm-dialog.html',
})
export class ConfirmDialog {
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  /** Mensaje principal que se mostrará al usuario dentro del diálogo. */
  readonly message = input.required<string>();

  /** Texto utilizado para el botón de confirmación. */
  readonly confirmLabel = input('Confirmar');

  /** Texto utilizado para el botón de cancelación. */
  readonly cancelLabel = input('Cancelar');

  /** Texto mostrado como indicador mientras se procesa la acción. */
  readonly loadingLabel = input('Procesando...');

  /** Indica si la acción de confirmación está en progreso. */
  readonly loading = input(false);

  /** Mensaje de error que se mostrará dentro del diálogo, si existe. */
  readonly error = input<string | null>(null);

  /** Emite el evento cuando el usuario confirma la acción. */
  readonly confirmed = output<void>();

  /** Emite el evento cuando se cierra el diálogo. */
  readonly closed = output<void>();

  /**
   * Abre el diálogo como una ventana modal si aún no está abierto.
   */
  open(): void {
    const element = this.dialog().nativeElement;

    if (!element.open) {
      element.showModal();
    }
  }

  /**
   * Cierra el diálogo si se encuentra abierto.
   */
  close(): void {
    const element = this.dialog().nativeElement;

    if (element.open) {
      element.close();
    }
  }

  /**
   * Confirma la acción y emite el evento correspondiente.
   *
   * La confirmación se bloquea mientras el diálogo está cargando.
   */
  protected confirm(): void {
    if (!this.loading()) {
      this.confirmed.emit();
    }
  }

  /**
   * Cancela la acción y cierra el diálogo cuando no está cargando.
   */
  protected cancel(): void {
    if (!this.loading()) {
      this.close();
    }
  }

  /**
   * Gestiona la cancelación nativa del diálogo.
   *
   * @param event Evento de cancelación generado por el elemento dialog.
   */
  protected onCancel(event: Event): void {
    if (this.loading()) {
      event.preventDefault();
    }
  }
}
