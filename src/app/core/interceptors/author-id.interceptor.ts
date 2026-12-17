import { HttpInterceptorFn } from '@angular/common/http'
import { inject } from '@angular/core'

import { API_CONFIG } from '../config/api.config'

/**
 * Interceptor HTTP que añade el identificador del autor a las solicitudes
 * dirigidas al endpoint de productos.
 *
 * @param request Solicitud HTTP que se va a procesar.
 * @param next Función que continúa con el procesamiento de la solicitud.
 * @returns Observables del resultado de la siguiente etapa del interceptor.
 */
export const authorIdInterceptor: HttpInterceptorFn = (request, next) => {
  const { baseUrl, authorId } = inject(API_CONFIG);

  const productsUrl = `${baseUrl}/bp/products`;
  const requestUrl = request.url.split('?')[0];
  const isProductsRequest =
    requestUrl === productsUrl || requestUrl.startsWith(`${productsUrl}/`);

  if (!isProductsRequest) {
    return next(request);
  }

  return next(
    request.clone({
      setHeaders: {
        authorId,
      },
    }),
  );
};
