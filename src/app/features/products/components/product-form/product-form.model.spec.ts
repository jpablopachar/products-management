import { describe, expect, it } from 'vitest';
import { Product } from '../../models/product.model';
import {
  createEmptyProductForm,
  toProductFormModel,
} from './product-form.model';

describe('product-form.model', () => {
  it('creates an empty form model', () => {
    expect(createEmptyProductForm()).toEqual({
      id: '',
      name: '',
      description: '',
      logo: '',
      dateRelease: '',
    });
  });

  it('maps a product to the form model and normalizes its release date', () => {
    const product: Product = {
      id: 'card-001',
      name: 'Card product',
      description: 'A product description',
      logo: 'https://example.com/logo.png',
      dateRelease: '2025-06-15T00:00:00.000Z',
      dateRevision: '2026-06-15',
    };

    expect(toProductFormModel(product)).toEqual({
      id: 'card-001',
      name: 'Card product',
      description: 'A product description',
      logo: 'https://example.com/logo.png',
      dateRelease: '2025-06-15',
    });
  });
});
