import { Component, inject } from '@angular/core'
import { Router } from '@angular/router'
import { firstValueFrom } from 'rxjs'
import { ProductForm } from '../../components/product-form/product-form'
import { ProductApi } from '../../data-access/product-api'
import { Product } from '../../models/product.model'

/**
 * Página encargada de mostrar el formulario y crear un nuevo producto.
 *
 * Envía los datos capturados por el formulario a la API y redirige al listado
 * de productos después de completar la creación.
 */
@Component({
  imports: [ProductForm],
  selector: 'app-product-create',
  templateUrl: './product-create.html',
})
export class ProductCreate {
  private readonly api = inject(ProductApi);
  private readonly router = inject(Router);

  /**
   * Crea un producto en la API y navega nuevamente al listado.
   *
   * @param product Datos del producto que se enviarán para su creación.
   * @returns Promesa que se resuelve después de crear el producto y navegar.
   * @throws Propaga los errores de la API o de la navegación.
   */
  protected readonly createProduct = async (
    product: Product,
  ): Promise<void> => {
    await firstValueFrom(this.api.create(product));

    await this.router.navigate(['/products']);
  };
}
