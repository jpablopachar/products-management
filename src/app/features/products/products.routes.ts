import { Routes } from '@angular/router'

/**
 * Rutas disponibles para la funcionalidad de gestión de productos.
 *
 * Define la ruta raíz que carga de forma diferida la página de listado
 * de productos financieros.
 *
 * @example
 * // Uso dentro de la configuración de rutas principal
 * { path: 'productos', loadChildren: () => PRODUCTS_ROUTES }
 */
export const PRODUCTS_ROUTES: Routes = [
  {
    path: '',
    title: 'Productos financieros',
    loadComponent: () =>
      import('./pages/product-list/product-list').then(
        (m) => m.ProductList,
      ),
  },
  {
    path: 'create',
    title: 'Registro de producto financiero',
    loadComponent: () =>
      import('./pages/product-create/product-create').then(
        (m) => m.ProductCreate,
      ),
  },
  {
    path: ':id/edit',
    title: 'Edición de producto financiero',
    loadComponent: () =>
      import('./pages/product-edit/product-edit').then(
        (m) => m.ProductEdit,
      ),
  },
];
