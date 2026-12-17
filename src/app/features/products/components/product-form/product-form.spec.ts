import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { API_CONFIG } from '../../../../core/config/api.config';
import { ProductApi } from '../../data-access/product-api';
import { Product } from '../../models/product.model';
import { ProductForm } from './product-form';

describe('ProductForm', () => {
  const product: Product = {
    id: 'card-001',
    name: 'Travel card',
    description: 'A useful product description',
    logo: 'https://example.com/logo.png',
    dateRelease: '2099-06-15',
    dateRevision: '2100-06-15',
  };
  let httpTesting: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [ProductForm],
      providers: [
        {
          provide: API_CONFIG,
          useValue: { baseUrl: 'https://api.example.test', authorId: 'test-author' },
        },
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });

    vi.spyOn(TestBed.inject(ProductApi), 'exists').mockReturnValue(of(false));
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTesting.verify();
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  async function createForm(
    mode: 'create' | 'edit' = 'create',
    initialProduct: Product | null = null,
    save: (value: Product) => Promise<void> = vi.fn<(value: Product) => Promise<void>>(),
  ) {
    const fixture = TestBed.createComponent(ProductForm);
    fixture.componentRef.setInput('mode', mode);
    fixture.componentRef.setInput('initialProduct', initialProduct);
    fixture.componentRef.setInput('save', save);
    await fixture.whenStable();

    return { fixture, save };
  }

  it('renders the create form with its default title and disabled revision date', async () => {
    const { fixture } = await createForm();

    expect(fixture.nativeElement.querySelector('h1').textContent).toContain(
      'Formulario de Registro',
    );
    expect((fixture.nativeElement.querySelector('#product-id') as HTMLInputElement).value).toBe('');
    expect((fixture.nativeElement.querySelector('#date-revision') as HTMLInputElement).disabled).toBe(
      true,
    );
  });

  it('populates and locks the ID in edit mode', async () => {
    const { fixture } = await createForm('edit', product);

    expect(fixture.nativeElement.querySelector('h1').textContent).toContain(
      'Formulario de Edición',
    );
    expect((fixture.nativeElement.querySelector('#product-id') as HTMLInputElement).value).toBe(
      product.id,
    );
    expect((fixture.nativeElement.querySelector('#product-id') as HTMLInputElement).disabled).toBe(
      true,
    );
    expect((fixture.nativeElement.querySelector('#product-name') as HTMLInputElement).value).toBe(
      product.name,
    );
    expect(
      (fixture.nativeElement.querySelector('#date-revision') as HTMLInputElement).value,
    ).toBe(product.dateRevision);
  });

  it('does not save an invalid form', async () => {
    const save = vi.fn<(value: Product) => Promise<void>>().mockResolvedValue();
    const { fixture } = await createForm('create', null, save);

    fixture.nativeElement
      .querySelector('form')
      .dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    await fixture.whenStable();

    expect(save).not.toHaveBeenCalled();
  });

  it('saves the edited product with a recalculated revision date', async () => {
    const save = vi.fn<(value: Product) => Promise<void>>().mockResolvedValue();
    const { fixture } = await createForm('edit', product, save);
    const releaseDate = fixture.nativeElement.querySelector(
      '#date-release',
    ) as HTMLInputElement;
    releaseDate.value = '2099-08-20';
    releaseDate.dispatchEvent(new Event('input', { bubbles: true }));
    await fixture.whenStable();

    fixture.nativeElement
      .querySelector('form')
      .dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    await fixture.whenStable();

    expect(save).toHaveBeenCalledWith({
      ...product,
      dateRelease: '2099-08-20',
      dateRevision: '2100-08-20',
    });
  });

  it('shows a save error and clears it when the form is reset', async () => {
    const save = vi.fn<(value: Product) => Promise<void>>().mockRejectedValue(
      new Error('Save failed'),
    );
    const { fixture } = await createForm('edit', product, save);

    fixture.nativeElement
      .querySelector('form')
      .dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    await fixture.whenStable();

    expect(fixture.nativeElement.querySelector('[role="alert"]').textContent).toContain(
      'No se pudo guardar el producto. Inténtalo nuevamente.',
    );

    (fixture.nativeElement.querySelector('.btn--secondary') as HTMLButtonElement).click();
    await fixture.whenStable();

    expect(fixture.nativeElement.querySelector('[role="alert"]')).toBeNull();
    expect((fixture.nativeElement.querySelector('#product-name') as HTMLInputElement).value).toBe(
      product.name,
    );
  });
});
