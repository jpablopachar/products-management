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
];
