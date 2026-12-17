import { isObservable, firstValueFrom } from 'rxjs';
import { Route } from '@angular/router';
import { describe, expect, it } from 'vitest';
import { PRODUCTS_ROUTES } from './products.routes';

describe('PRODUCTS_ROUTES', () => {
  async function loadComponentName(route: Route): Promise<string | undefined> {
    const loadedComponent = await route.loadComponent?.();
    const component = isObservable(loadedComponent)
      ? await firstValueFrom(loadedComponent)
      : loadedComponent;

    if (!component) {
      return undefined;
    }

    return typeof component === 'function' ? component.name : component.default.name;
  }

  it('defines lazy routes for listing, creating, and editing products', async () => {
    expect(PRODUCTS_ROUTES.map((route) => route.path)).toEqual(['', 'create', ':id/edit']);
    expect(PRODUCTS_ROUTES.every((route) => typeof route.loadComponent === 'function')).toBe(true);

    const componentNames = await Promise.all(PRODUCTS_ROUTES.map(loadComponentName));

    expect(componentNames.map((name) => name?.replace(/^_/, ''))).toEqual([
      'ProductList',
      'ProductCreate',
      'ProductEdit',
    ]);
  });

  it('sets a descriptive page title for each product route', () => {
    expect(PRODUCTS_ROUTES.map((route) => route.title)).toEqual([
      'Productos financieros',
      'Registro de producto financiero',
      'Edición de producto financiero',
    ]);
  });
});
