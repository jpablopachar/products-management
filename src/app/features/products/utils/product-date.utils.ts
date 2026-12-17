/**
 * Obtiene la fecha actual en formato ISO local (`YYYY-MM-DD`).
 *
 * @returns La fecha actual con año, mes y día separados por guiones.
 */
export function getToday(): string {
  const date = new Date();

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

/**
 * Añade un año a una fecha y ajusta el día si el mes no tiene esa fecha.
 *
 * @param value Fecha en formato `YYYY-MM-DD`.
 * @returns La fecha resultante en formato `YYYY-MM-DD`, o una cadena vacía
 * si no se proporciona ningún valor.
 */
export function addOneYear(value: string): string {
  if (!value) {
    return '';
  }

  const [year, month, day] = value.split('-').map(Number);

  const nextYear = year + 1;
  const lastDayOfMonth = new Date(
    nextYear,
    month,
    0,
  ).getDate();

  const nextDay = Math.min(day, lastDayOfMonth);

  return [
    String(nextYear).padStart(4, '0'),
    String(month).padStart(2, '0'),
    String(nextDay).padStart(2, '0'),
  ].join('-');
}
