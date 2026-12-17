import { describe, expect, it } from 'vitest';
import { Product } from '../models/product.model';
import { ProductDto } from './product.dto';
import { toProduct, toProductDto } from './product.mapper';

describe('product.mapper', () => {
  const productDto: ProductDto = {
    id: 'card-001',
    name: 'Card product',
    description: 'A product description',
    logo: 'https://example.com/logo.png',
    date_release: '2025-06-15T00:00:00.000Z',
    date_revision: '2026-06-15T00:00:00.000Z',
  };

  const product: Product = {
    id: 'card-001',
    name: 'Card product',
    description: 'A product description',
    logo: 'https://example.com/logo.png',
    dateRelease: '2025-06-15',
    dateRevision: '2026-06-15',
  };

  it('converts an API DTO to a domain product and normalizes its dates', () => {
    expect(toProduct(productDto)).toEqual(product);
  });

  it('converts a domain product to the API DTO shape', () => {
    expect(toProductDto(product)).toEqual({
      id: 'card-001',
      name: 'Card product',
      description: 'A product description',
      logo: 'https://example.com/logo.png',
      date_release: '2025-06-15',
      date_revision: '2026-06-15',
    });
  });
});
