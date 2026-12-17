/**
 * Representa un producto disponible en el sistema.
 */
export interface Product {
  /** Identificador único del producto. */
  readonly id: string;
  /** Nombre del producto. */
  readonly name: string;
  /** Descripción detallada del producto. */
  readonly description: string;
  /** URL o ruta del logotipo del producto. */
  readonly logo: string;
  /** Fecha de lanzamiento del producto en formato de texto. */
  readonly dateRelease: string;
  /** Fecha de revisión del producto en formato de texto. */
  readonly dateRevision: string;
}
