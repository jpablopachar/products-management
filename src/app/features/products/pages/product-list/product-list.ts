import { Component, inject, OnInit } from '@angular/core'
import { RouterLink } from '@angular/router'
import { ProductTable } from '../../components/product-table/product-table'
import { PAGE_SIZES, PageSize, ProductStore } from '../../state/product.store'

/**
 * Componente encargado de mostrar y gestionar la lista de productos.
 * Permite cargar los productos y actualizar el tamaño de página utilizado por la tienda.
 */
@Component({
  imports: [ProductTable, RouterLink],
  providers: [ProductStore],
  selector: 'app-product-list',
  styleUrl: './product-list.scss',
  templateUrl: './product-list.html',
})
export class ProductList implements OnInit {
  /**
   * Almacén que gestiona el estado y las operaciones relacionadas con los productos.
   */
  protected readonly store = inject(ProductStore);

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
   * Comprueba si un número corresponde a uno de los tamaños de página admitidos.
   *
   * @param value Valor numérico que se desea validar.
   * @returns `true` si el valor es un tamaño de página válido; en caso contrario, `false`.
   */
  private isValidPageSize(value: number): value is PageSize {
    return this.pageSizes.some((size) => size === value);
  }
}
