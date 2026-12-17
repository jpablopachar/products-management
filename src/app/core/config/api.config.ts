import { InjectionToken } from '@angular/core'

/**
 * Configuración utilizada por los servicios que se comunican con la API.
 */
export interface ApiConfig {
  /** URL base de la API. */
  readonly baseUrl: string;
  /** Identificador del autor asociado a las solicitudes realizadas a la API. */
  readonly authorId: string;
}

/** Token de inyección utilizado para proporcionar la configuración de la API. */
export const API_CONFIG = new InjectionToken<ApiConfig>('API_CONFIG');
