import { Component, inject, input } from '@angular/core'
import { rxResource } from '@angular/core/rxjs-interop'
import { Router, RouterLink } from '@angular/router'
import { firstValueFrom } from 'rxjs'
import { Skeleton } from '../../../../shared/ui/skeleton/skeleton'
import { ProductForm } from '../../components/product-form/product-form'
import { ProductApi } from '../../data-access/product-api'
import { Product } from '../../models/product.model'

/**
 * Página encargada de cargar y actualizar un producto existente.
 *
 * Obtiene el producto mediante su identificador de ruta y delega la edición
 * al componente compartido {@link ProductForm}.
 */
@Component({
  imports: [ProductForm, RouterLink, Skeleton],
  selector: 'app-product-edit',
  styleUrl: './product-edit.scss',
  templateUrl: './product-edit.html',
})
export class ProductEdit {
  private readonly api = inject(ProductApi);
  private readonly router = inject(Router);

  /** Identificador requerido del producto que se editará. */
  readonly id = input.required<string>();

  /**
   * Recurso reactivo que obtiene el producto correspondiente al identificador actual.
   *
   * Recarga automáticamente el producto cuando cambia el valor de {@link id}.
   */
  protected readonly productResource = rxResource({
    params: () => this.id(),
    stream: ({ params }) => this.api.getById(params),
  });

  /**
   * Actualiza el producto con los datos modificados y vuelve al listado.
   *
   * @param product Datos editados enviados al formulario.
   * @returns Promesa que se resuelve después de actualizar y navegar.
   * @throws Propaga los errores de la API o de la navegación.
   */
  protected readonly updateProduct = async (product: Product): Promise<void> => {
    await firstValueFrom(
      this.api.update({
        ...product,
        id: this.id(),
      }),
    );

    await this.router.navigate(['/products']);
  };
}
