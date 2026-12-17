import { computed, DestroyRef, inject, Injectable, signal } from '@angular/core'
import { takeUntilDestroyed } from '@angular/core/rxjs-interop'

import { firstValueFrom } from 'rxjs'
import { ProductApi } from '../data-access/product-api'
import { Product } from '../models/product.model'

/**
 * Cantidades de productos disponibles para mostrar por página.
 *
 * Estos valores se utilizan para limitar la cantidad de elementos visibles
 * en la lista de productos y como opciones válidas para el tamaño de página.
 */
export const PAGE_SIZES = [5, 10, 20] as const;

/**
 * Tamaño de página válido para la lista de productos.
 *
 * Solo permite utilizar los valores definidos en {@link PAGE_SIZES}.
 */
export type PageSize = (typeof PAGE_SIZES)[number];

/**
 * Estados posibles del proceso de carga de productos.
 *
 * - `idle`: la carga aún no se ha iniciado.
 * - `loading`: la carga está en progreso.
 * - `success`: los productos se cargaron correctamente.
 * - `error`: ocurrió un error durante la carga.
 */
type LoadStatus = 'idle' | 'loading' | 'success' | 'error';

/**
 * Almacén de estado para la gestión de productos financieros.
 *
 * Centraliza la carga de productos desde la API, el término de búsqueda,
 * el tamaño de página y el estado derivado utilizado por la interfaz.
 */
@Injectable()
export class ProductStore {
  private readonly api = inject(ProductApi);
  private readonly destroyRef = inject(DestroyRef);

  private readonly _products = signal<readonly Product[]>([]);
  private readonly _searchTerm = signal('');
  private readonly _pageSize = signal<PageSize>(5);
  private readonly _status = signal<LoadStatus>('idle');
  private readonly _error = signal<string | null>(null);
  private readonly _deleting = signal(false);
  private readonly _deleteError = signal<string | null>(null);

  /** Lista de productos disponible de solo lectura. */
  readonly products = this._products.asReadonly();

  /** Término de búsqueda actual de solo lectura. */
  readonly searchTerm = this._searchTerm.asReadonly();

  /** Cantidad de productos visibles por página de solo lectura. */
  readonly pageSize = this._pageSize.asReadonly();

  /** Estado actual del proceso de carga de solo lectura. */
  readonly status = this._status.asReadonly();

  /** Mensaje de error actual de la carga de productos. */
  readonly error = this._error.asReadonly();

  /**
   * Indica si existe una operación de carga de productos en progreso.
   */
  readonly isLoading = computed(() => this.status() === 'loading');

  /**
   * Indica si existe una operación de eliminación de producto en progreso.
   */
  readonly deleting = this._deleting.asReadonly();

  /**
   * Mensaje de error actual de la operación de eliminación de producto.
   */
  readonly deleteError = this._deleteError.asReadonly();

  /**
   * Lista los productos que coinciden con el término de búsqueda.
   *
   * La búsqueda no distingue mayúsculas y se aplica sobre el identificador,
   * el nombre y la descripción. Sin término, devuelve todos los productos.
   */
  readonly filteredProducts = computed(() => {
    const term = this.searchTerm().trim().toLowerCase();

    if (!term) {
      return this.products();
    }

    return this.products().filter((product) =>
      [product.id, product.name, product.description].some((value) =>
        value.toLowerCase().includes(term),
      ),
    );
  });

  /**
   * Productos visibles en la página actual según el tamaño de página.
   */
  readonly visibleProducts = computed(() => this.filteredProducts().slice(0, this.pageSize()));

  /**
   * Número total de productos que coinciden con la búsqueda actual.
   */
  readonly totalResults = computed(() => this.filteredProducts().length);

  /**
   * Número de productos incluidos actualmente en la página visible.
   */
  readonly visibleResults = computed(() => this.visibleProducts().length);

  /**
   * Carga los productos desde la API y actualiza el estado del almacén.
   *
   * Si ya existe una carga en progreso, no inicia una nueva solicitud.
   * También restablece el error previo antes de comenzar.
   */
  loadProducts(): void {
    if (this.isLoading()) {
      return;
    }

    this._status.set('loading');
    this._error.set(null);

    this.api
      .getAll()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (products) => {
          this._products.set(products);
          this._status.set('success');
        },
        error: () => {
          this._status.set('error');
          this._error.set('No se pudieron cargar los productos financieros. Inténtalo nuevamente.');
        },
      });
  }

  /**
   * Actualiza el término utilizado para filtrar los productos.
   *
   * @param value Texto de búsqueda que se aplicará a la lista.
   */
  setSearchTerm(value: string): void {
    this._searchTerm.set(value);
  }

  /**
   * Actualiza la cantidad de productos visibles por página.
   *
   * @param value Tamaño de página válido definido en {@link PAGE_SIZES}.
   */
  setPageSize(value: PageSize): void {
    this._pageSize.set(value);
  }

  /**
   * Elimina un producto y actualiza la lista almacenada.
   *
   * Si ya existe una eliminación en progreso, la operación se cancela y
   * devuelve `false`. También registra un mensaje de error si la API falla.
   *
   * @param id Identificador del producto que se eliminará.
   * @returns `true` cuando el producto se elimina correctamente; `false` si
   * otra eliminación está en curso o si ocurre un error.
   */
  async deleteProduct(id: string): Promise<boolean> {
    if (this._deleting()) {
      return false;
    }

    this._deleting.set(true);
    this._deleteError.set(null);

    try {
      await firstValueFrom(this.api.delete(id));

      this._products.update((products) => products.filter((product) => product.id !== id));

      return true;
    } catch {
      this._deleteError.set('No se pudo eliminar el producto. Inténtalo nuevamente.');

      return false;
    } finally {
      this._deleting.set(false);
    }
  }

  /**
   * Limpia el mensaje de error asociado a la eliminación de productos.
   */
  clearDeleteError(): void {
    this._deleteError.set(null);
  }
}
