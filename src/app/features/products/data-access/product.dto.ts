/**
 * Representa los datos de un producto utilizados en la comunicación con la API.
 */
export interface ProductDto {
  /** Identificador único del producto. */
  readonly id: string;
  /** Nombre del producto. */
  readonly name: string;
  /** Descripción detallada del producto. */
  readonly description: string;
  /** URL o ruta del logotipo del producto. */
  readonly logo: string;
  /** Fecha de lanzamiento del producto en formato de texto. */
  readonly date_release: string;
  /** Fecha de revisión del producto en formato de texto. */
  readonly date_revision: string;
}
