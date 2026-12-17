import { Component, computed, inject, OnInit, signal, viewChild } from '@angular/core'
import { RouterLink } from '@angular/router'
import { ConfirmDialog } from '../../../../shared/ui/confirm-dialog/confirm-dialog'
import { ProductTable } from '../../components/product-table/product-table'
import { Product } from '../../models/product.model'
import { PAGE_SIZES, PageSize, ProductStore } from '../../state/product.store'

/**
 * Componente encargado de mostrar y gestionar la lista de productos.
 * Permite cargar los productos y actualizar el tamaño de página utilizado por la tienda.
 */
@Component({
  imports: [ProductTable, RouterLink, ConfirmDialog],
  providers: [ProductStore],
  selector: 'app-product-list',
  styleUrl: './product-list.scss',
  templateUrl: './product-list.html',
})
export class ProductList implements OnInit {
  private readonly deleteDialog = viewChild.required(ConfirmDialog);

  /**
   * Almacén que gestiona el estado y las operaciones relacionadas con los productos.
   */
  protected readonly store = inject(ProductStore);

  /**
   * Producto seleccionado por el usuario para iniciar el proceso de eliminación.
   * Su valor es `null` cuando no hay ningún producto seleccionado.
   */
  protected readonly selectedProduct = signal<Product | null>(null);

  /**
   * Mensaje de confirmación generado a partir del producto seleccionado.
   * Devuelve una cadena vacía cuando no hay ningún producto seleccionado.
   *
   * @returns Mensaje de confirmación para la eliminación del producto.
   */
  protected readonly deleteMessage = computed(() => {
    const product = this.selectedProduct();

    return product ? `¿Estás seguro de eliminar el producto ${product.name}?` : '';
  });

  /**
   * Opciones disponibles para el tamaño de página.
   */
  protected readonly pageSizes = PAGE_SIZES;

  ngOnInit(): void {
    this.store.loadProducts();
  }

  /**
   * Actualiza el tamaño de página seleccionado por el usuario.
   *
   * @param value Tamaño de página recibido como texto.
   */
  protected onPageSizeChange(value: string): void {
    const pageSize = Number(value);

    if (this.isValidPageSize(pageSize)) {
      this.store.setPageSize(pageSize);
    }
  }

  /**
   * Abre el diálogo de confirmación para eliminar un producto.
   *
   * Limpia cualquier error previo de eliminación y guarda el producto
   * seleccionado antes de mostrar el diálogo.
   *
   * @param product Producto que el usuario desea eliminar.
   */
  protected openDeleteDialog(product: Product): void {
    this.store.clearDeleteError();

    this.selectedProduct.set(product);
    this.deleteDialog().open();
  }

  /**
   * Confirma y ejecuta la eliminación del producto seleccionado.
   *
   * Si no hay un producto seleccionado o ya existe una eliminación en curso,
   * la operación no se ejecuta. Cuando la eliminación finaliza correctamente,
   * se cierra el diálogo de confirmación.
   *
   * @returns Una promesa que se resuelve al finalizar el proceso de eliminación.
   */
  protected async confirmDelete(): Promise<void> {
    const product = this.selectedProduct();

    if (!product || this.store.deleting()) {
      return;
    }

    const deleted = await this.store.deleteProduct(product.id);

    if (deleted) {
      this.deleteDialog().close();
    }
  }

  /**
   * Gestiona el cierre del diálogo de eliminación.
   *
   * Desmarca el producto seleccionado y elimina cualquier error de eliminación
   * que pudiera haberse producido durante el proceso.
   */
  protected onDeleteDialogClosed(): void {
    this.selectedProduct.set(null);
    this.store.clearDeleteError();
  }

  /**
   * Comprueba si un número corresponde a uno de los tamaños de página admitidos.
   *
   * @param value Valor numérico que se desea validar.
   * @returns `true` si el valor es un tamaño de página válido; en caso contrario, `false`.
   */
  private isValidPageSize(value: number): value is PageSize {
    return this.pageSizes.some((size) => size === value);
  }
}
