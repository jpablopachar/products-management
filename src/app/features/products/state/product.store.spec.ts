import { TestBed } from '@angular/core/testing';
import { of, Subject, throwError } from 'rxjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ProductApi } from '../data-access/product-api';
import { Product } from '../models/product.model';
import { ProductStore } from './product.store';

describe('ProductStore', () => {
  const products: readonly Product[] = [
    {
      id: 'card-001',
      name: 'Travel card',
      description: 'Payment account',
      logo: 'logo-1',
      dateRelease: '2025-01-01',
      dateRevision: '2026-01-01',
    },
    {
      id: 'card-002',
      name: 'Saving account',
      description: 'Reusable savings',
      logo: 'logo-2',
      dateRelease: '2025-02-01',
      dateRevision: '2026-02-01',
    },
    {
      id: 'card-003',
      name: 'Travel insurance',
      description: 'Coverage for trips',
      logo: 'logo-3',
      dateRelease: '2025-03-01',
      dateRevision: '2026-03-01',
    },
    {
      id: 'card-004',
      name: 'Credit line',
      description: 'Flexible credit',
      logo: 'logo-4',
      dateRelease: '2025-04-01',
      dateRevision: '2026-04-01',
    },
    {
      id: 'card-005',
      name: 'Debit card',
      description: 'Everyday payments',
      logo: 'logo-5',
      dateRelease: '2025-05-01',
      dateRevision: '2026-05-01',
    },
    {
      id: 'card-006',
      name: 'Investment account',
      description: 'Long-term savings',
      logo: 'logo-6',
      dateRelease: '2025-06-01',
      dateRevision: '2026-06-01',
    },
  ];

  let store: ProductStore;
  let api: Pick<ProductApi, 'getAll' | 'delete'>;

  beforeEach(() => {
    api = {
      getAll: vi.fn<ProductApi['getAll']>(),
      delete: vi.fn<ProductApi['delete']>(),
    };

    TestBed.configureTestingModule({
      providers: [ProductStore, { provide: ProductApi, useValue: api }],
    });

    store = TestBed.inject(ProductStore);
  });

  it('starts with the initial state and default page size', () => {
    expect(store.products()).toEqual([]);
    expect(store.status()).toBe('idle');
    expect(store.isLoading()).toBe(false);
    expect(store.pageSize()).toBe(5);
    expect(store.error()).toBeNull();
  });

  it('loads products and ignores another load while the first is pending', () => {
    const response = new Subject<readonly Product[]>();
    api.getAll = vi.fn<ProductApi['getAll']>(() => response.asObservable());

    store.loadProducts();

    expect(store.status()).toBe('loading');
    expect(store.isLoading()).toBe(true);

    store.loadProducts();
    expect(api.getAll).toHaveBeenCalledTimes(1);

    response.next(products);
    response.complete();

    expect(store.products()).toEqual(products);
    expect(store.status()).toBe('success');
    expect(store.isLoading()).toBe(false);
  });

  it('sets an error state when loading products fails', () => {
    api.getAll = vi.fn<ProductApi['getAll']>(() =>
      throwError(() => new Error('Network error')),
    );

    store.loadProducts();

    expect(store.status()).toBe('error');
    expect(store.error()).toBe(
      'No se pudieron cargar los productos financieros. Inténtalo nuevamente.',
    );
    expect(store.isLoading()).toBe(false);
  });

  it('clears the previous load error when retrying', () => {
    const response = new Subject<readonly Product[]>();
    api.getAll = vi
      .fn<ProductApi['getAll']>()
      .mockReturnValueOnce(throwError(() => new Error('Network error')))
      .mockReturnValueOnce(response.asObservable());

    store.loadProducts();
    expect(store.error()).not.toBeNull();

    store.loadProducts();

    expect(store.status()).toBe('loading');
    expect(store.error()).toBeNull();

    response.next(products);
    response.complete();
    expect(store.status()).toBe('success');
  });

  it('filters by trimmed, case-insensitive ID, name, or description and paginates results', () => {
    api.getAll = vi.fn<ProductApi['getAll']>(() => of(products));
    store.loadProducts();

    expect(store.visibleProducts()).toHaveLength(5);
    expect(store.totalResults()).toBe(6);
    expect(store.visibleResults()).toBe(5);

    store.setSearchTerm('  SAVING  ');

    expect(store.filteredProducts()).toEqual([products[1], products[5]]);
    expect(store.totalResults()).toBe(2);

    store.setSearchTerm('reusable');
    expect(store.filteredProducts()).toEqual([products[1]]);

    store.setSearchTerm('card-003');
    expect(store.filteredProducts()).toEqual([products[2]]);

    store.setSearchTerm('');
    store.setPageSize(10);
    expect(store.visibleProducts()).toEqual(products);
    expect(store.visibleResults()).toBe(6);
  });

  it('deletes a product and clears the deleting state after success', async () => {
    api.getAll = vi.fn<ProductApi['getAll']>(() => of(products));
    api.delete = vi.fn<ProductApi['delete']>(() => of(undefined));
    store.loadProducts();

    await expect(store.deleteProduct(products[0].id)).resolves.toBe(true);

    expect(api.delete).toHaveBeenCalledWith(products[0].id);
    expect(store.products()).toEqual(products.slice(1));
    expect(store.deleting()).toBe(false);
    expect(store.deleteError()).toBeNull();
  });

  it('keeps the product and exposes an error when deletion fails', async () => {
    api.getAll = vi.fn<ProductApi['getAll']>(() => of(products));
    api.delete = vi.fn<ProductApi['delete']>(() =>
      throwError(() => new Error('Network error')),
    );
    store.loadProducts();

    await expect(store.deleteProduct(products[0].id)).resolves.toBe(false);

    expect(store.products()).toEqual(products);
    expect(store.deleteError()).toBe(
      'No se pudo eliminar el producto. Inténtalo nuevamente.',
    );
    expect(store.deleting()).toBe(false);

    store.clearDeleteError();
    expect(store.deleteError()).toBeNull();
  });

  it('does not start a second deletion while one is pending', async () => {
    const response = new Subject<void>();
    api.delete = vi.fn<ProductApi['delete']>(() => response.asObservable());

    const deletion = store.deleteProduct(products[0].id);

    expect(store.deleting()).toBe(true);
    await expect(store.deleteProduct(products[1].id)).resolves.toBe(false);
    expect(api.delete).toHaveBeenCalledTimes(1);

    response.next();
    response.complete();

    await expect(deletion).resolves.toBe(true);
    expect(store.deleting()).toBe(false);
  });
});
