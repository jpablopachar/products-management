import {
  HttpClient,
  provideHttpClient,
  withInterceptors,
} from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { API_CONFIG } from '../config/api.config';
import { authorIdInterceptor } from './author-id.interceptor';

describe('authorIdInterceptor', () => {
  const baseUrl = 'https://api.example.test';
  const authorId = 'test-author';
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

    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTesting.verify();
  });

  it('adds authorId to the products collection request, including requests with query strings', () => {
    TestBed.inject(HttpClient).get(`${baseUrl}/bp/products?limit=10`).subscribe();

    const request = httpTesting.expectOne(`${baseUrl}/bp/products?limit=10`);
    expect(request.request.headers.get('authorId')).toBe(authorId);
    request.flush([]);
  });

  it('adds authorId to nested product endpoint requests', () => {
    TestBed.inject(HttpClient).delete(`${baseUrl}/bp/products/card-001`).subscribe();

    const request = httpTesting.expectOne(`${baseUrl}/bp/products/card-001`);
    expect(request.request.headers.get('authorId')).toBe(authorId);
    request.flush(null);
  });

  it('does not add authorId to unrelated or similarly prefixed URLs', () => {
    TestBed.inject(HttpClient).get(`${baseUrl}/bp/products-archive`).subscribe();

    const request = httpTesting.expectOne(`${baseUrl}/bp/products-archive`);
    expect(request.request.headers.has('authorId')).toBe(false);
    request.flush([]);
  });
});
