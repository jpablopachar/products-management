import { provideHttpClient, withInterceptors } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { API_CONFIG } from '../../../core/config/api.config';
import { authorIdInterceptor } from '../../../core/interceptors/author-id.interceptor';
import { Product } from '../models/product.model';
import { ProductApi, ProductValidationError } from './product-api';
import { ProductDto } from './product.dto';

describe('ProductApi', () => {
  const baseUrl = 'https://api.example.test';
  const productsUrl = `${baseUrl}/bp/products`;
  const authorId = 'test-author';
  const product: Product = {
    id: 'card-001',
    name: 'Card product',
    description: 'A product description',
    logo: 'https://example.com/logo.png',
    dateRelease: '2025-06-15',
    dateRevision: '2026-06-15',
  };
  const productDto: ProductDto = {
    id: 'card-001',
    name: 'Card product',
    description: 'A product description',
    logo: 'https://example.com/logo.png',
    date_release: '2025-06-15T00:00:00.000Z',
    date_revision: '2026-06-15T00:00:00.000Z',
  };
  const productRequestDto: ProductDto = {
    ...productDto,
    date_release: product.dateRelease,
    date_revision: product.dateRevision,
  };
  let api: ProductApi;
  let httpTesting: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        {
          provide: API_CONFIG,
          useValue: { baseUrl, authorId },
        },
        provideHttpClient(withInterceptors([authorIdInterceptor])),
        provideHttpClientTesting(),
      ],
    });

    api = TestBed.inject(ProductApi);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTesting.verify();
  });

  it('gets all products and maps their dates to the domain model', () => {
    let response: readonly Product[] | undefined;

    api.getAll().subscribe((products) => (response = products));

    const request = httpTesting.expectOne(productsUrl);
    expect(request.request.method).toBe('GET');
    expect(request.request.headers.get('authorId')).toBe(authorId);
    request.flush([productDto]);

    expect(response).toEqual([product]);
  });

  it('gets a product by ID from the product collection', () => {
    let response: Product | undefined;

    api.getById(product.id).subscribe((foundProduct) => (response = foundProduct));

    const request = httpTesting.expectOne(productsUrl);
    expect(request.request.headers.get('authorId')).toBe(authorId);
    request.flush([productDto]);

    expect(response).toEqual(product);
  });

  it('returns undefined when the requested product does not exist', () => {
    let response: Product | undefined = product;

    api.getById('missing').subscribe((foundProduct) => (response = foundProduct));
    httpTesting.expectOne(productsUrl).flush([]);

    expect(response).toBeUndefined();
  });

  it('creates a product with the API DTO shape and returns the response body', () => {
    const responseBody = { created: true };
    let response: unknown;

    api.create(product).subscribe((body) => (response = body));

    const request = httpTesting.expectOne(productsUrl);
    expect(request.request.method).toBe('POST');
    expect(request.request.headers.get('authorId')).toBe(authorId);
    expect(request.request.body).toEqual(productRequestDto);
    request.flush(responseBody, { status: 201, statusText: 'Created' });

    expect(response).toEqual(responseBody);
  });

  it('updates a product with the API DTO shape and returns the response body', () => {
    const responseBody = { updated: true };
    let response: unknown;

    api.update(product).subscribe((body) => (response = body));

    const request = httpTesting.expectOne(productsUrl);
    expect(request.request.method).toBe('PUT');
    expect(request.request.headers.get('authorId')).toBe(authorId);
    expect(request.request.body).toEqual(productRequestDto);
    request.flush(responseBody);

    expect(response).toEqual(responseBody);
  });

  it.each(['create', 'update'] as const)(
    'throws ProductValidationError when %s receives HTTP 206',
    (operation) => {
      const validationDetails = { errors: ['Invalid product'] };
      let actualError: unknown;
      const request$ =
        operation === 'create' ? api.create(product) : api.update(product);

      request$.subscribe({
        error: (error: unknown) => (actualError = error),
      });

      const request = httpTesting.expectOne(productsUrl);
      request.flush(validationDetails, {
        status: 206,
        statusText: 'Partial Content',
      });

      expect(actualError).toBeInstanceOf(ProductValidationError);
      if (actualError instanceof ProductValidationError) {
        expect(actualError.details).toEqual(validationDetails);
      }
    },
  );

  it('deletes a product using an encoded ID', () => {
    let completed = false;

    api.delete('card/001').subscribe(() => (completed = true));

    const request = httpTesting.expectOne(`${productsUrl}/card%2F001`);
    expect(request.request.method).toBe('DELETE');
    expect(request.request.headers.get('authorId')).toBe(authorId);
    request.flush(null);

    expect(completed).toBe(true);
  });

  it('checks product existence using the ID query parameter', () => {
    let exists: boolean | undefined;

    api.exists(product.id).subscribe((result) => (exists = result));

    const request = httpTesting.expectOne(`${productsUrl}/verification?id=${product.id}`);
    expect(request.request.method).toBe('GET');
    expect(request.request.headers.get('authorId')).toBe(authorId);
    expect(request.request.params.get('id')).toBe(product.id);
    request.flush(true);

    expect(exists).toBe(true);
  });
});
