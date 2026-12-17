import { DatePipe } from '@angular/common'
import { Component, input, output } from '@angular/core'
import { RouterLink } from '@angular/router'
import { Skeleton } from '../../../../shared/ui/skeleton/skeleton'
import { Product } from '../../models/product.model'

@Component({
  imports: [DatePipe, Skeleton, RouterLink],
  selector: 'app-product-table',
  styleUrl: './product-table.scss',
  templateUrl: './product-table.html',
})
export class ProductTable {
  /** Lista de productos que se muestran en la tabla. */
  readonly products = input.required<readonly Product[]>();

  /** Indica si la tabla se encuentra cargando información. */
  readonly loading = input(false);

  /** Evento emitido cuando se solicita eliminar un producto. */
  readonly deleteRequested = output<Product>();

  /** Número de filas de esqueleto que se muestran durante la carga. */
  protected readonly skeletonRows = [1, 2, 3, 4, 5];

  /**
   * Solicita la eliminación de un producto y emite el evento correspondiente.
   * @param product Producto que se solicita eliminar.
   * @param menu Elemento del menú que contiene la opción de eliminación.
   */
  protected requestDelete(product: Product, menu: HTMLElement): void {
    menu.hidePopover();

    this.deleteRequested.emit(product);
  }
}
