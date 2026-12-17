import { provideRouter } from '@angular/router';
import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Product } from '../../models/product.model';
import { ProductTable } from './product-table';

describe('ProductTable', () => {
  const product: Product = {
    id: 'card-001',
    name: 'Travel card',
    description: 'A useful product description',
    logo: 'https://example.com/logo.png',
    dateRelease: '2026-06-15',
    dateRevision: '2027-06-15',
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [ProductTable],
      providers: [provideRouter([])],
    });
  });

  it('shows skeleton rows and marks the table busy while loading', async () => {
    const fixture = TestBed.createComponent(ProductTable);
    fixture.componentRef.setInput('products', []);
    fixture.componentRef.setInput('loading', true);
    await fixture.whenStable();

    const container = fixture.nativeElement.querySelector('.table-container') as HTMLDivElement;

    expect(container.getAttribute('aria-busy')).toBe('true');
    expect(container.querySelectorAll('tbody tr')).toHaveLength(5);
    expect(container.querySelectorAll('app-skeleton')).toHaveLength(30);
  });

  it('renders product details, initials, and an edit link', async () => {
    const fixture = TestBed.createComponent(ProductTable);
    fixture.componentRef.setInput('products', [product]);
    await fixture.whenStable();

    const row = fixture.nativeElement.querySelector('tbody tr') as HTMLTableRowElement;
    const editLink = row.querySelector('a') as HTMLAnchorElement;

    expect(row.textContent).toContain('TR');
    expect(row.textContent).toContain(product.name);
    expect(row.textContent).toContain(product.description);
    expect(editLink.textContent.trim()).toBe('Editar');
    expect(editLink.getAttribute('href')).toBe('/products/card-001/edit');
    expect(row.querySelector('button[aria-label="Acciones de Travel card"]')).not.toBeNull();
  });

  it('shows an empty state when there are no products', async () => {
    const fixture = TestBed.createComponent(ProductTable);
    fixture.componentRef.setInput('products', []);
    await fixture.whenStable();

    expect(fixture.nativeElement.querySelector('.empty-state').textContent).toContain(
      'No se encontraron productos financieros.',
    );
  });

  it('hides a broken logo and emits the selected product for deletion', async () => {
    const fixture = TestBed.createComponent(ProductTable);
    fixture.componentRef.setInput('products', [product]);
    await fixture.whenStable();
    const deleteRequested = vi.fn();
    fixture.componentInstance.deleteRequested.subscribe(deleteRequested);

    const logo = fixture.nativeElement.querySelector('img') as HTMLImageElement;
    logo.dispatchEvent(new Event('error'));
    expect(logo.hidden).toBe(true);

    const menu = fixture.nativeElement.querySelector('.product-menu') as HTMLDivElement;
    const hidePopover = vi.fn();
    Object.defineProperty(menu, 'hidePopover', { configurable: true, value: hidePopover });
    (fixture.nativeElement.querySelector('.product-menu button') as HTMLButtonElement).click();

    expect(hidePopover).toHaveBeenCalledOnce();
    expect(deleteRequested).toHaveBeenCalledWith(product);
  });
});
