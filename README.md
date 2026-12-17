# Products Management

Aplicación web para consultar, crear, editar y eliminar productos financieros. La interfaz permite buscar productos, cambiar el numero de resultados mostrados, validar formularios y gestionar los estados de carga, error y confirmación.

## Tecnologías usadas

- Angular 22.1
- TypeScript 6
- RxJS 7
- SCSS
- Angular Signals y Signal Forms
- Angular Router
- Angular HTTP Client
- Vitest 4
- ESLint y Angular ESLint
- Prettier
- npm

## Requisitos de instalación

- Node.js compatible con Angular 22. Se recomienda Node.js 22 LTS.
- npm.
- La API REST disponible en `http://localhost:3002`.

Instala las dependencias con:

```bash
npm install
```

Antes de ejecutar las solicitudes CRUD, reemplaza el valor `YOUR_AUTHOR_ID` en `src/app/app.config.ts` por un identificador de autor valido. El mismo identificador se envía automaticamente mediante el interceptor HTTP a las rutas `/bp/products`.

Si la API utiliza otra dirección, modifica `apiUrl` en `src/environments/environment.base.ts`.

## Comandos de ejecución

Inicia el servidor de desarrollo:

```bash
npm start
```

La aplicación queda disponible en `http://localhost:4200/`.

Genera una compilación de producción:

```bash
npm run build
```

Los artefactos se generan en `dist/products-management/browser/`.

Para compilar continuamente en modo desarrollo:

```bash
npm run watch
```

Ejecuta ESLint:

```bash
npm run lint
```

## Ejecucion de pruebas unitarias y cobertura

Inicia Vitest en modo interactivo:

```bash
npm test
```

Ejecuta todas las pruebas una sola vez:

```bash
npm run test:ci
```

Ejecuta pruebas de cobertura una sola vez:

```bash
npm run test:coverage
```

El reporte HTML se genera en `coverage/`. Tambien se producen reportes en texto, LCOV y JSON. La configuracion exige al menos 80% de statements, branches, functions y lines.

Ejecuta una prueba o grupo mediante su patron:

```bash
npm run test:file -- "src/app/features/products/**/*.spec.ts"
```

Ejecuta las validaciones completas del proyecto:

```bash
npm run quality
```

## Arquitectura y decisiones tecnicas

La aplicacion usa una organizacion orientada a caracteristicas:

- `core/`: configuracion compartida de API e interceptores HTTP.
- `features/products/`: gestion completa del dominio de productos, con componentes, paginas, acceso a datos, estado y utilidades.
- `shared/ui/`: componentes reutilizables como cabecera, dialogo de confirmacion y skeleton.
- `environments/`: configuracion base y reemplazo de entorno para desarrollo y produccion.

Las rutas principales se cargan de forma diferida y las paginas utilizan componentes independientes. El estado de la lista se centraliza en `ProductStore` mediante signals y computed signals; las operaciones asincronas se mantienen separadas en `ProductApi`, que transforma DTOs al modelo interno.

Las decisiones relevantes son:

- Signal Forms para formularios tipados y validacion reactiva.
- `HttpClient` con un interceptor funcional que adjunta `authorId` a las solicitudes de productos.
- Tratamiento de respuestas HTTP 206 como errores de validacion de negocio mediante `ProductValidationError`.
- Estado derivado con computed signals para busqueda, paginacion y resultados visibles.
- Lazy loading de rutas y carga diferida de paginas para reducir el codigo inicial.
- SCSS modular sin frameworks CSS ni componentes de interfaz preconstruidos.
- Vitest con HTTP Testing y TestBed para probar comportamiento publico, contratos HTTP y estados asincronos.
