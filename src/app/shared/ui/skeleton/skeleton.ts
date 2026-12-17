import { Component, input } from '@angular/core'

/**
 * Componente visual que representa un esqueleto de carga.
 *
 * Permite configurar su ancho, alto y apariencia redondeada mediante
 * propiedades de entrada.
 */
@Component({
  imports: [],
  selector: 'app-skeleton',
  styleUrl: './skeleton.scss',
  templateUrl: './skeleton.html',
})
export class Skeleton {
  /** Ancho del esqueleto. Por defecto ocupa el 100% del contenedor. */
  readonly width = input('100%');

  /** Alto del esqueleto. Por defecto tiene una altura de 1 rem. */
  readonly height = input('1rem');

  /** Indica si el esqueleto debe mostrar bordes redondeados. */
  readonly rounded = input(false);
}
