import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { form } from '@angular/forms/signals';
import { Observable, of, throwError } from 'rxjs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { API_CONFIG } from '../../../../core/config/api.config';
import { ProductApi } from '../../data-access/product-api';
import { createEmptyProductForm, ProductFormMode, ProductFormModel } from './product-form.model';
import { configureProductFormSchema } from './product-form.schema';

describe('configureProductFormSchema', () => {
  const apiBaseUrl = 'https://api.example.test';
  const validModel: ProductFormModel = {
    id: 'card-001',
    name: 'Travel card',
    description: 'A useful product description',
    logo: 'https://example.com/logo.png',
    dateRelease: '2026-06-15',
  };
  let api: ProductApi;
  let httpTesting: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        {
          provide: API_CONFIG,
          useValue: { baseUrl: apiBaseUrl, authorId: 'test-author' },
        },
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });

    api = TestBed.inject(ProductApi);
    vi.spyOn(api, 'exists').mockReturnValue(of(false));
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTesting.verify();
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  function createForm(options: {
    mode?: ProductFormMode;
    value?: ProductFormModel;
    existsResult?: Observable<boolean>;
  } = {}) {
    const model = signal(options.value ?? createEmptyProductForm());
    const mode = signal<ProductFormMode>(options.mode ?? 'create');
    if (options.existsResult) {
      vi.mocked(api.exists).mockReturnValue(options.existsResult);
    }
    const productForm = TestBed.runInInjectionContext(() =>
      form(model, (path) => configureProductFormSchema(path, api, mode)),
    );

    return { api, model, mode, productForm };
  }

  function errorMessages(errors: readonly { message?: string }[]): string[] {
    return errors.map((error) => error.message ?? '');
  }

  it('marks required fields as invalid when they are empty', () => {
    const { productForm } = createForm();

    expect(errorMessages(productForm.id().errors())).toContain('El ID es requerido');
    expect(errorMessages(productForm.name().errors())).toContain('El nombre es requerido');
    expect(errorMessages(productForm.description().errors())).toContain(
      'La descripción es requerida',
    );
    expect(errorMessages(productForm.logo().errors())).toContain('El logo es requerido');
    expect(errorMessages(productForm.dateRelease().errors())).toContain(
      'La fecha de liberación es requerida',
    );
  });

  it('validates minimum and maximum lengths and rejects external ID whitespace', () => {
    const { model, productForm } = createForm({
      value: {
        ...validModel,
        id: '  ab  ',
        name: 'Name',
        description: 'Too short',
      },
    });

    expect(errorMessages(productForm.id().errors())).toContain('El ID no debe tener espacios externos');
    expect(errorMessages(productForm.name().errors())).toContain('El nombre debe tener al menos 5 caracteres');
    expect(errorMessages(productForm.description().errors())).toContain(
      'La descripción debe tener al menos 10 caracteres',
    );

    model.update((value) => ({ ...value, id: 'ab' }));
    expect(errorMessages(productForm.id().errors())).toContain(
      'El ID debe tener al menos 3 caracteres',
    );

    model.set({
      ...validModel,
      id: '12345678901',
      name: 'n'.repeat(101),
      description: 'd'.repeat(201),
    });

    expect(errorMessages(productForm.id().errors())).toContain('El ID debe tener máximo 10 caracteres');
    expect(errorMessages(productForm.name().errors())).toContain(
      'El nombre debe tener máximo 100 caracteres',
    );
    expect(errorMessages(productForm.description().errors())).toContain(
      'La descripción debe tener máximo 200 caracteres',
    );
  });

  it('accepts values at the allowed length boundaries', () => {
    const { productForm } = createForm({
      value: {
        ...validModel,
        id: '1234567890',
        name: 'n'.repeat(100),
        description: 'd'.repeat(200),
      },
    });

    expect(errorMessages(productForm.id().errors())).not.toContain(
      'El ID debe tener máximo 10 caracteres',
    );
    expect(errorMessages(productForm.name().errors())).not.toContain(
      'El nombre debe tener máximo 100 caracteres',
    );
    expect(errorMessages(productForm.description().errors())).not.toContain(
      'La descripción debe tener máximo 200 caracteres',
    );
  });

  it('disables the ID in edit mode but leaves it enabled in create mode', () => {
    const createFormState = createForm({ mode: 'create', value: validModel });
    const editFormState = createForm({ mode: 'edit', value: validModel });

    expect(createFormState.productForm.id().disabled()).toBe(false);
    expect(editFormState.productForm.id().disabled()).toBe(true);
  });

  it('rejects a release date before today and accepts today', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 5, 15, 12));
    const { model, productForm } = createForm({ value: validModel });

    model.update((value) => ({ ...value, dateRelease: '2026-06-14' }));
    expect(errorMessages(productForm.dateRelease().errors())).toContain(
      'La fecha debe ser igual o posterior a hoy',
    );

    model.update((value) => ({ ...value, dateRelease: '2026-06-15' }));
    expect(errorMessages(productForm.dateRelease().errors())).not.toContain(
      'La fecha debe ser igual o posterior a hoy',
    );
  });

  it('reports an existing product ID after asynchronous validation', async () => {
    vi.useFakeTimers();
    const { api, productForm } = createForm({
      value: validModel,
      existsResult: of(true),
    });

    await vi.advanceTimersByTimeAsync(400);

    expect(api.exists).toHaveBeenCalledWith(validModel.id);
    expect(errorMessages(productForm.id().errors())).toContain('El ID ya existe');
  });

  it('reports an error when the asynchronous ID verification fails', async () => {
    vi.useFakeTimers();
    const { productForm } = createForm({
      value: validModel,
      existsResult: throwError(() => new Error('Network error')),
    });

    await vi.advanceTimersByTimeAsync(400);

    expect(errorMessages(productForm.id().errors())).toContain('No se pudo verificar el ID');
  });
});
