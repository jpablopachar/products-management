import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { of, throwError } from 'rxjs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { API_CONFIG } from '../../../../core/config/api.config';
import { ProductForm } from '../../components/product-form/product-form';
import { ProductApi } from '../../data-access/product-api';
import { Product } from '../../models/product.model';
import { ProductCreate } from './product-create';

@Component({ template: '' })
class ProductsLanding {}

describe('ProductCreate', () => {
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
        provideRouter([
          { path: 'products/create', component: ProductCreate },
          { path: 'products', component: ProductsLanding },
        ]),
      ],
    });

    api = TestBed.inject(ProductApi);
    vi.spyOn(api, 'create').mockReturnValue(of({ created: true }));
    vi.spyOn(api, 'exists').mockReturnValue(of(false));
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTesting.verify();
    vi.restoreAllMocks();
  });

  async function navigateToCreate() {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/products/create', ProductCreate);
    return harness;
  }

  function getSaveHandler(harness: RouterTestingHarness) {
    const form = harness.routeDebugElement?.query(By.directive(ProductForm))
      .componentInstance as ProductForm;
    return form.save();
  }

  it('creates a product and navigates to the product list', async () => {
    const harness = await navigateToCreate();

    await getSaveHandler(harness)(product);

    expect(api.create).toHaveBeenCalledWith(product);
    expect(TestBed.inject(Router).url).toBe('/products');
  });

  it('propagates API errors and stays on the create route', async () => {
    vi.mocked(api.create).mockReturnValue(throwError(() => new Error('Create failed')));
    const harness = await navigateToCreate();

    await expect(getSaveHandler(harness)(product)).rejects.toThrow('Create failed');

    expect(TestBed.inject(Router).url).toBe('/products/create');
  });
});
