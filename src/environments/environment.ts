import { baseEnvironment } from './environment.base'

/**
 * Configuración del entorno de producción.
 *
 * Hereda la configuración base y habilita el modo de producción.
 */
export const environment = {
  ...baseEnvironment,
  production: true,
} as const;
