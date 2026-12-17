import { baseEnvironment } from './environment.base'

/**
 * Configuración del entorno de desarrollo.
 *
 * Hereda la configuración base y habilita el modo de desarrollo.
 */
export const environment = {
  ...baseEnvironment,
  production: false,
} as const;
