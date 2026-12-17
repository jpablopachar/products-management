/**
 * Modelo utilizado por el formulario de creación y edición de productos.
 */
export interface ProductFormModel {
  /** Identificador único del producto. */
  id: string;
  /** Nombre del producto. */
  name: string;
  /** Descripción detallada del producto. */
  description: string;
  /** URL o ruta del logo del producto. */
  logo: string;
  /** Fecha de lanzamiento del producto en formato de texto. */
  dateRelease: string;
}

/**
 * Crea un modelo de formulario de producto con todos sus campos vacíos.
 *
 * @returns Una instancia vacía de {@link ProductFormModel} lista para usar en el formulario.
 */
export function createEmptyProductForm(): ProductFormModel {
  return {
    id: '',
    name: '',
    description: '',
    logo: '',
    dateRelease: '',
  };
}
