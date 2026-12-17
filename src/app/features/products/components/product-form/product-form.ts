import { Component, computed, inject, input, linkedSignal, signal } from '@angular/core'
import { form, FormField, submit } from '@angular/forms/signals'
import { ProductApi } from '../../data-access/product-api'
import { Product } from '../../models/product.model'
import { addOneYear, getToday } from '../../utils/product-date.utils'
import { createEmptyProductForm, ProductFormMode, toProductFormModel } from './product-form.model'
import { configureProductFormSchema } from './product-form.schema'

/**
 * Componente reutilizable para crear o editar productos.
 *
 * Gestiona los valores iniciales, el estado del formulario, las validaciones
 * y la persistencia delegada mediante la entrada {@link save}.
 */
@Component({
  imports: [FormField],
  selector: 'app-product-form',
  styleUrl: './product-form.scss',
  templateUrl: './product-form.html',
})
export class ProductForm {
  private readonly api = inject(ProductApi);

  /** Modo de operación del formulario: creación o edición. */
  readonly mode = input<ProductFormMode>('create');

  /** Producto existente que se utilizará como valor inicial en modo edición. */
  readonly initialProduct = input<Product | null>(null);

  /**
   * Función requerida que persiste el producto entregado por el formulario.
   *
   * Debe resolver una promesa una vez que el producto se haya guardado.
   */
  readonly save = input.required<(product: Product) => Promise<void>>();

  /** Título mostrado según el modo de operación del formulario. */
  protected readonly title = computed(() =>
    this.mode() === 'create' ? 'Formulario de Registro' : 'Formulario de Edición',
  );

  /**
   * Valores iniciales derivados del producto recibido o del modelo vacío.
   */
  protected readonly initialValues = computed(() => {
    const product = this.initialProduct();

    return product ? toProductFormModel(product) : createEmptyProductForm();
  });

  /** Modelo vinculado al formulario y sincronizado con los valores iniciales. */
  protected readonly model = linkedSignal(() => ({ ...this.initialValues() }));

  /** Mensaje de error mostrado cuando falla el envío del formulario. */
  protected readonly submissionError = signal<string | null>(null);

  /** Fecha actual utilizada como referencia para la liberación del producto. */
  protected readonly today = getToday();

  /**
   * Fecha de revisión calculada a partir de la fecha de lanzamiento.
   *
   * Se obtiene sumando un año a la fecha indicada en el modelo.
   */
  protected readonly dateRevision = computed(() => addOneYear(this.model().dateRelease));

  /**
   * Formulario reactivo configurado con las validaciones del producto.
   */
  protected readonly productForm = form(this.model, (path) =>
    configureProductFormSchema(path, this.api, this.mode),
  );

  /**
   * Evita el envío predeterminado, valida el formulario y solicita su persistencia.
   *
   * @param event Evento de envío generado por el formulario HTML.
   */
  protected async onSubmit(event: Event): Promise<void> {
    event.preventDefault();

    if (this.productForm().submitting() || !this.productForm().valid()) {
      return;
    }

    this.submissionError.set(null);

    await submit(this.productForm, {
      action: async () => {
        const product: Product = {
          ...this.model(),
          id: this.initialProduct()?.id ?? this.model().id,
          dateRevision: this.dateRevision(),
        };

        try {
          await this.save()(product);
        } catch {
          this.submissionError.set('No se pudo guardar el producto. Inténtalo nuevamente.');
        }
      },
    });
  }

  /**
   * Restablece el formulario a sus valores iniciales y limpia errores previos.
   */
  protected reset(): void {
    this.productForm().reset({
      ...this.initialValues(),
    });

    this.submissionError.set(null);
  }
}
