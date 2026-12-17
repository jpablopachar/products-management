import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { API_CONFIG } from '../../../../core/config/api.config';
import { ProductApi } from '../../data-access/product-api';
import { Product } from '../../models/product.model';
import { ProductStore } from '../../state/product.store';
import { ProductList } from './product-list';

describe('ProductList', () => {
  const products: readonly Product[] = [
    {
      id: 'card-001',
      name: 'Travel card',
      description: 'Payment account',
      logo: 'https://example.com/card-001.png',
      dateRelease: '2026-06-15',
      dateRevision: '2027-06-15',
    },
    {
      id: 'card-002',
      name: 'Saving account',
      description: 'Reusable savings',
      logo: 'https://example.com/card-002.png',
      dateRelease: '2026-07-15',
      dateRevision: '2027-07-15',
    },
    {
      id: 'card-003',
      name: 'Travel insurance',
      description: 'Coverage for trips',
      logo: 'https://example.com/card-003.png',
      dateRelease: '2026-08-15',
      dateRevision: '2027-08-15',
    },
  ];
  let api: ProductApi;
  let fixture: ReturnType<typeof TestBed.createComponent<ProductList>>;
  let store: ProductStore;
  let httpTesting: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [ProductList],
      providers: [
        {
          provide: API_CONFIG,
          useValue: { baseUrl: 'https://api.example.test', authorId: 'test-author' },
        },
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
      ],
    });

    api = TestBed.inject(ProductApi);
    vi.spyOn(api, 'getAll').mockReturnValue(of(products));
    vi.spyOn(api, 'delete').mockReturnValue(of(undefined));
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTesting.verify();
    vi.restoreAllMocks();
  });

  async function createPage() {
    fixture = TestBed.createComponent(ProductList);
    store = fixture.debugElement.injector.get(ProductStore);
    await fixture.whenStable();
  }

  function stubDialog(dialog: HTMLDialogElement) {
    const showModal = vi.fn(() => {
      dialog.open = true;
    });
    const close = vi.fn(() => {
      dialog.open = false;
      dialog.dispatchEvent(new Event('close'));
    });

    Object.defineProperty(dialog, 'showModal', { configurable: true, value: showModal });
    Object.defineProperty(dialog, 'close', { configurable: true, value: close });

    return { close, showModal };
  }

  it('loads and displays products with the results count and create link', async () => {
    await createPage();

    expect(api.getAll).toHaveBeenCalledOnce();
    expect(fixture.nativeElement.querySelectorAll('tbody tr')).toHaveLength(3);
    expect(fixture.nativeElement.querySelector('.product-list__results').textContent).toContain(
      '3 de 3 resultados',
    );
    expect(fixture.nativeElement.querySelector('a[routerLink="/products/create"]')).not.toBeNull();
  });

  it('filters the table and applies the selected page size', async () => {
    await createPage();
    const search = fixture.nativeElement.querySelector('#product-search') as HTMLInputElement;

    search.value = 'travel';
    search.dispatchEvent(new Event('input', { bubbles: true }));
    await fixture.whenStable();

    expect(fixture.nativeElement.querySelectorAll('tbody tr')).toHaveLength(2);
    expect(fixture.nativeElement.querySelector('.product-list__results').textContent).toContain(
      '2 de 2 resultados',
    );

    const pageSize = fixture.nativeElement.querySelector('#page-size') as HTMLSelectElement;
    pageSize.value = '10';
    pageSize.dispatchEvent(new Event('change', { bubbles: true }));
    await fixture.whenStable();

    expect(store.pageSize()).toBe(10);
  });

  it('shows a loading error and reloads products when retry is selected', async () => {
    vi.mocked(api.getAll)
      .mockReturnValueOnce(throwError(() => new Error('Network error')))
      .mockReturnValueOnce(of(products));

    await createPage();

    expect(fixture.nativeElement.querySelector('[role="alert"]').textContent).toContain(
      'No se pudieron cargar los productos financieros.',
    );

    (fixture.nativeElement.querySelector('button') as HTMLButtonElement).click();
    await fixture.whenStable();

    expect(api.getAll).toHaveBeenCalledTimes(2);
    expect(fixture.nativeElement.querySelectorAll('tbody tr')).toHaveLength(3);
  });

  it('opens the delete dialog and removes the selected product after confirmation', async () => {
    await createPage();
    const dialog = fixture.nativeElement.querySelector(
      'app-confirm-dialog dialog',
    ) as HTMLDialogElement;
    const { close, showModal } = stubDialog(dialog);
    const menu = fixture.nativeElement.querySelector('.product-menu') as HTMLDivElement;
    Object.defineProperty(menu, 'hidePopover', {
      configurable: true,
      value: vi.fn(),
    });
    (fixture.nativeElement.querySelector('.product-menu button') as HTMLButtonElement).click();
    await fixture.whenStable();

    expect(showModal).toHaveBeenCalledOnce();
    expect(dialog.open).toBe(true);
    expect(dialog.textContent).toContain('Travel card');

    (fixture.nativeElement.querySelector('app-confirm-dialog .btn--primary') as HTMLButtonElement)
      .click();
    await fixture.whenStable();

    expect(api.delete).toHaveBeenCalledWith(products[0].id);
    expect(fixture.nativeElement.querySelectorAll('tbody tr')).toHaveLength(2);
    expect(close).toHaveBeenCalledOnce();
    expect(dialog.open).toBe(false);
  });

  it('keeps the dialog open on deletion failure and clears the error when closed', async () => {
    vi.mocked(api.delete).mockReturnValue(
      throwError(() => new Error('Network error')),
    );
    await createPage();

    const dialog = fixture.nativeElement.querySelector(
      'app-confirm-dialog dialog',
    ) as HTMLDialogElement;
    const { close } = stubDialog(dialog);
    const menu = fixture.nativeElement.querySelector('.product-menu') as HTMLDivElement;
    Object.defineProperty(menu, 'hidePopover', {
      configurable: true,
      value: vi.fn(),
    });
    (fixture.nativeElement.querySelector('.product-menu button') as HTMLButtonElement).click();
    await fixture.whenStable();

    (fixture.nativeElement.querySelector('app-confirm-dialog .btn--primary') as HTMLButtonElement)
      .click();
    await fixture.whenStable();

    expect(dialog.open).toBe(true);
    expect(fixture.nativeElement.querySelector('app-confirm-dialog [role="alert"]').textContent).toContain(
      'No se pudo eliminar el producto.',
    );

    (fixture.nativeElement.querySelector('app-confirm-dialog .btn--secondary') as HTMLButtonElement)
      .click();
    await fixture.whenStable();

    expect(close).toHaveBeenCalledOnce();
    expect(store.deleteError()).toBeNull();
  });
});
