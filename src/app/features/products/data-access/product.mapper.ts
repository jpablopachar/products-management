import { Product } from '../models/product.model'
import { ProductDto } from './product.dto'

/**
 * Convierte un objeto de transferencia de datos (DTO) en un producto del dominio.
 *
 * @param dto - Datos del producto recibidos desde la API.
 * @returns Producto convertido con las fechas normalizadas al formato `YYYY-MM-DD`.
 */
export function toProduct(dto: ProductDto): Product {
  return {
    id: dto.id,
    name: dto.name,
    description: dto.description,
    logo: dto.logo,
    dateRelease: dto.date_release.slice(0, 10),
    dateRevision: dto.date_revision.slice(0, 10),
  };
}

/**
 * Convierte un producto del dominio en un objeto de transferencia de datos (DTO).
 *
 * @param product - Producto que se enviará a la API.
 * @returns DTO construido con los datos y nombres de fecha requeridos por la API.
 */
export function toProductDto(product: Product): ProductDto {
  return {
    id: product.id,
    name: product.name,
    description: product.description,
    logo: product.logo,
    date_release: product.dateRelease,
    date_revision: product.dateRevision,
  };
}
