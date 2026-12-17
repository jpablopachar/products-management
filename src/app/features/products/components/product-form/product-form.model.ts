import { Product } from "../../models/product.model"

/**
 * Modos disponibles para el formulario de productos.
 * - `create`: permite registrar un nuevo producto.
 * - `edit`: permite modificar un producto existente.
 */
export type ProductFormMode = 'create' | 'edit';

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

/**
 * Convierte un producto al modelo utilizado por el formulario de creación y edición.
 *
 * @param product Producto que contiene los datos que se mostrarán en el formulario.
 * @returns Una instancia de {@link ProductFormModel} con los datos del producto.
 */
export function toProductFormModel(
  product: Product,
): ProductFormModel {
  return {
    id: product.id,
    name: product.name,
    description: product.description,
    logo: product.logo,
    dateRelease: product.dateRelease.slice(0, 10),
  };
}
