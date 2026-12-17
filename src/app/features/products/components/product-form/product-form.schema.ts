import { rxResource } from '@angular/core/rxjs-interop'

import {
  debounce,
  disabled,
  maxLength,
  minLength,
  required,
  SchemaPathTree,
  validate,
  validateAsync,
} from '@angular/forms/signals'

import { Signal } from '@angular/core'
import { ProductApi } from '../../data-access/product-api'
import { getToday } from '../../utils/product-date.utils'
import { ProductFormMode, ProductFormModel } from './product-form.model'

/**
 * Configura las reglas de validación del formulario de productos.
 *
 * Incluye validaciones obligatorias y de longitud, así como la comprobación
 * asíncrona de que el identificador no esté registrado y la validación de la
 * fecha de liberación.
 *
 * @param path Árbol de rutas del esquema asociado al modelo del formulario.
 * @param api Servicio utilizado para verificar la existencia de un identificador.
 * @returns No retorna ningún valor.
 */
export function configureProductFormSchema(
  path: SchemaPathTree<ProductFormModel>,
  api: ProductApi,
  mode: Signal<ProductFormMode>
): void {
  // ID
  disabled(path.id, () => mode() === 'edit');
  required(path.id, {
    message: 'El ID es requerido',
  });
  minLength(path.id, 3, {
    message: 'El ID debe tener al menos 3 caracteres',
  });
  maxLength(path.id, 10, {
    message: 'El ID debe tener máximo 10 caracteres',
  });
  validate(path.id, ({ value }) =>
    value() !== value().trim()
      ? {
          kind: 'whitespace',
          message: 'El ID no debe tener espacios externos',
        }
      : null,
  );
  debounce(path.id, 400);
  validateAsync(path.id, {
    params: ({ value }) => value(),
    factory: (id) =>
      rxResource({
        params: () => id(),
        stream: ({ params }) => api.exists(params),
      }),
    onSuccess: (exists) =>
      exists
        ? {
            kind: 'duplicateId',
            message: 'El ID ya existe',
          }
        : null,
    onError: () => ({
      kind: 'verificationError',
      message: 'No se pudo verificar el ID',
    }),
  });

  // Name
  required(path.name, {
    message: 'El nombre es requerido',
  });
  minLength(path.name, 5, {
    message: 'El nombre debe tener al menos 5 caracteres',
  });
  maxLength(path.name, 100, {
    message: 'El nombre debe tener máximo 100 caracteres',
  });

  // Description
  required(path.description, {
    message: 'La descripción es requerida',
  });
  minLength(path.description, 10, {
    message: 'La descripción debe tener al menos 10 caracteres',
  });
  maxLength(path.description, 200, {
    message: 'La descripción debe tener máximo 200 caracteres',
  });

  // Logo
  required(path.logo, {
    message: 'El logo es requerido',
  });

  // Release date
  required(path.dateRelease, {
    message: 'La fecha de liberación es requerida',
  });

  validate(path.dateRelease, ({ value }) => {
    if (!value()) {
      return null;
    }

    return value() < getToday()
      ? {
          kind: 'invalidReleaseDate',
          message: 'La fecha debe ser igual o posterior a hoy',
        }
      : null;
  });
}
