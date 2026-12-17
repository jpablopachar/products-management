import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter, Router, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { of, throwError } from 'rxjs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { API_CONFIG } from '../../../../core/config/api.config';
import { ProductForm } from '../../components/product-form/product-form';
import { ProductApi } from '../../data-access/product-api';
import { Product } from '../../models/product.model';
import { ProductEdit } from './product-edit';

@Component({ template: '' })
class ProductsLanding {}

describe('ProductEdit', () => {
  const product: Product = {
    id: 'card-001',
    name: 'Travel card',
    description: 'A useful product description',
    logo: 'https://example.com/logo.png',
    dateRelease: '2099-06-15',
    dateRevision: '2100-06-15',
  };
  let api: ProductApi;
  let httpTesting: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        {
          provide: API_CONFIG,
          useValue: { baseUrl: 'https://api.example.test', authorId: 'test-author' },
        },
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter(
          [
            { path: 'products/:id/edit', component: ProductEdit },
            { path: 'products', component: ProductsLanding },
          ],
          withComponentInputBinding(),
        ),
      ],
    });

    api = TestBed.inject(ProductApi);
    vi.spyOn(api, 'getById').mockReturnValue(of(product));
    vi.spyOn(api, 'update').mockReturnValue(of({ updated: true }));
    vi.spyOn(api, 'exists').mockReturnValue(of(false));
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTesting.verify();
    vi.restoreAllMocks();
  });

  async function navigateToEdit(id = product.id) {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl(`/products/${id}/edit`, ProductEdit);
    await harness.fixture.whenStable();
    return harness;
  }

  function getSaveHandler(harness: RouterTestingHarness) {
    const form = harness.routeDebugElement?.query(By.directive(ProductForm))
      .componentInstance as ProductForm;
    return form.save();
  }

  it('loads the product, updates it using the route ID, and returns to the list', async () => {
    const harness = await navigateToEdit();

    expect(api.getById).toHaveBeenCalledWith(product.id);
    await getSaveHandler(harness)({ ...product, id: 'different-id' });

    expect(api.update).toHaveBeenCalledWith(product);
    expect(TestBed.inject(Router).url).toBe('/products');
  });

  it('shows a not-found state when the requested product is unavailable', async () => {
    vi.mocked(api.getById).mockReturnValue(of(undefined));
    const harness = await navigateToEdit('missing');

    expect(harness.fixture.nativeElement.querySelector('h1').textContent).toContain(
      'Producto no encontrado',
    );
    expect(harness.fixture.nativeElement.querySelector('a').getAttribute('href')).toBe(
      '/products',
    );
  });

  it('shows an error and retries loading the product', async () => {
    vi.mocked(api.getById)
      .mockReturnValueOnce(throwError(() => new Error('Network error')))
      .mockReturnValueOnce(of(product));
    const harness = await navigateToEdit();

    expect(harness.fixture.nativeElement.querySelector('[role="alert"]').textContent).toContain(
      'No se pudo recuperar el producto financiero.',
    );

    (harness.fixture.nativeElement.querySelector('button') as HTMLButtonElement).click();
    await harness.fixture.whenStable();

    expect(api.getById).toHaveBeenCalledTimes(2);
    expect(harness.fixture.nativeElement.querySelector('app-product-form')).not.toBeNull();
  });

  it('propagates update failures and does not navigate away', async () => {
    vi.mocked(api.update).mockReturnValue(throwError(() => new Error('Update failed')));
    const harness = await navigateToEdit();

    await expect(getSaveHandler(harness)(product)).rejects.toThrow('Update failed');

    expect(TestBed.inject(Router).url).toBe('/products/card-001/edit');
  });
});
