import { HttpClient, HttpResponse } from '@angular/common/http'

import { inject, Injectable } from '@angular/core'
import { map, Observable } from 'rxjs'

import { API_CONFIG } from '../../../core/config/api.config'
import { Product } from '../models/product.model'
import { ProductDto } from './product.dto'
import { toProduct, toProductDto } from './product.mapper'

/**
 * Servicio de acceso a la API REST de productos.
 *
 * Gestiona las operaciones de consulta, creación, actualización,
 * eliminación y verificación de productos.
 */
@Injectable({
  providedIn: 'root',
})
export class ProductApi {
  private readonly http = inject(HttpClient);
  private readonly config = inject(API_CONFIG);

  private readonly url = `${this.config.baseUrl}/bp/products`;

  /**
   * Obtiene todos los productos registrados.
   *
   * @returns Observable con la lista de productos convertida al modelo de la aplicación.
   * @throws Propaga el error HTTP producido por la solicitud.
   */
  getAll(): Observable<readonly Product[]> {
    return this.http.get<ProductDto[]>(this.url).pipe(map((products) => products.map(toProduct)));
  }

  /**
   * Obtiene un producto por su identificador.
   * @param id Identificador del producto que se desea obtener.
   * @returns Observable con el producto correspondiente o undefined si no se encuentra.
   */
  getById(id: string): Observable<Product | undefined> {
    return this.getAll().pipe(map((products) => products.find((product) => product.id === id)));
  }

  /**
   * Crea un nuevo producto.
   *
   * @param product Datos del producto que se enviarán a la API.
   * @returns Observable con el cuerpo de la respuesta o un error de validación.
   * @throws {@link ProductValidationError} Cuando la API responde con el estado HTTP 206.
   */
  create(product: Product): Observable<unknown> {
    return this.http
      .post<unknown>(this.url, toProductDto(product), {
        observe: 'response',
      })
      .pipe(map((response) => this.handleMutation(response)));
  }

  /**
   * Actualiza un producto existente.
   *
   * @param product Datos actualizados del producto.
   * @returns Observable con el cuerpo de la respuesta o un error de validación.
   * @throws {@link ProductValidationError} Cuando la API responde con el estado HTTP 206.
   */
  update(product: Product): Observable<unknown> {
    return this.http
      .put<unknown>(this.url, toProductDto(product), {
        observe: 'response',
      })
      .pipe(map((response) => this.handleMutation(response)));
  }

  /**
   * Elimina un producto mediante su identificador.
   *
   * @param id Identificador del producto que se eliminará.
   * @returns Observable con la respuesta textual emitida por la API.
   * @throws Propaga el error HTTP producido por la solicitud.
   */
  delete(id: string): Observable<string> {
    return this.http.delete(this.url, {
      params: { id },
      responseType: 'text',
    });
  }

  /**
   * Comprueba si existe un producto con el identificador indicado.
   *
   * @param id Identificador que se verificará.
   * @returns Observable que indica si el producto existe.
   * @throws Propaga el error HTTP producido por la solicitud.
   */
  exists(id: string): Observable<boolean> {
    return this.http.get<boolean>(`${this.url}/verification`, {
      params: { id },
    });
  }

  /**
   * Procesa la respuesta de las operaciones de creación y actualización.
   *
   * @param response Respuesta HTTP completa de la operación.
   * @returns Cuerpo de la respuesta cuando no existen errores de validación.
   * @throws {@link ProductValidationError} Cuando el estado HTTP es 206.
   */
  private handleMutation(response: HttpResponse<unknown>): unknown {
    if (response.status === 206) {
      throw new ProductValidationError(response.body);
    }

    return response.body;
  }
}

/**
 * Error lanzado cuando la API rechaza la creación o actualización de un producto
 * por errores de validación y responde con el estado HTTP 206.
 */
export class ProductValidationError extends Error {
  /**
   * Crea un error de validación de producto.
   *
   * @param details Detalles de validación devueltos en el cuerpo de la respuesta HTTP.
   */
  constructor(readonly details: unknown) {
    super('Product validation failed');
    this.name = 'ProductValidationError';
  }
}
