import { Component, computed, inject, input, signal } from '@angular/core'
import { form, FormField, submit } from '@angular/forms/signals'
import { ProductApi } from '../../data-access/product-api'
import { Product } from '../../models/product.model'
import { addOneYear, getToday } from '../../utils/product-date.utils'
import { createEmptyProductForm, ProductFormModel } from './product-form.model'
import { configureProductFormSchema } from './product-form.schema'

/**
 * Componente encargado de crear o modificar los datos de un producto.
 *
 * Administra el modelo del formulario, valida la información, calcula la fecha
 * de revisión y delega el guardado a la función proporcionada por el componente padre.
 */
@Component({
  imports: [FormField],
  selector: 'app-product-form',
  styleUrl: './product-form.scss',
  templateUrl: './product-form.html',
})
export class ProductForm {
  private readonly api = inject(ProductApi);

  /**
   * Función requerida que persiste el producto entregado por el formulario.
   *
   * Debe resolver una promesa una vez que el producto se haya guardado.
   */
  readonly save = input.required<
    (product: Product) => Promise<void>
  >();

  /** Modelo reactivo con los valores actuales del formulario. */
  protected readonly model = signal<ProductFormModel>(
    createEmptyProductForm(),
  );

  /** Mensaje de error mostrado cuando falla el envío del formulario. */
  protected readonly submissionError = signal<string | null>(
    null,
  );

  /** Fecha actual utilizada como referencia para la liberación del producto. */
  protected readonly today = getToday();

  /**
   * Fecha de revisión calculada a partir de la fecha de lanzamiento.
   *
   * Se obtiene sumando un año a la fecha indicada en el modelo.
   */
  protected readonly dateRevision = computed(() =>
    addOneYear(this.model().dateRelease),
  );

  /**
   * Formulario reactivo basado en señales y configurado con el esquema de validación.
   */
  protected readonly productForm = form(
    this.model,
    (path) => configureProductFormSchema(path, this.api),
  );

  /**
   * Evita el envío predeterminado, valida el formulario y guarda el producto.
   *
   * @param event Evento de envío generado por el formulario HTML.
   */
  protected async onSubmit(event: Event): Promise<void> {
    event.preventDefault();

    if (this.productForm().submitting()) {
      return;
    }

    this.submissionError.set(null);

    await submit(this.productForm, {
      action: async () => {
        const product: Product = {
          ...this.model(),
          dateRevision: this.dateRevision(),
        };

        try {
          await this.save()(product);
        } catch {
          this.submissionError.set(
            'No se pudo guardar el producto. Verifica los datos e inténtalo nuevamente.',
          );
        }
      },
    });
  }

  /**
   * Restablece el modelo y las validaciones del formulario a sus valores iniciales.
   *
   * También limpia el mensaje de error de un envío anterior.
   */
  protected reset(): void {
    this.productForm().reset(createEmptyProductForm());
    this.submissionError.set(null);
  }
}
