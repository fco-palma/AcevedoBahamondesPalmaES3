import { AbstractControl, ValidationErrors } from '@angular/forms';

/** Quita puntos, guiones y espacios: "12.345.678-5" -> "123456785". */
export function limpiar(valor: string): string {
  return (valor ?? '').replace(/[.\-\s]/g, '').toUpperCase();
}

export function esRutValido(valor: string): boolean {
  const limpio = limpiar(valor);
  if (!/^\d{7,8}[\dK]$/.test(limpio)) return false;
  const cuerpo = limpio.slice(0, -1);
  const dv = limpio.slice(-1);
  let suma = 0;
  let mult = 2;
  for (let i = cuerpo.length - 1; i >= 0; i--) {
    suma += Number(cuerpo[i]) * mult;
    mult = mult === 7 ? 2 : mult + 1;
  }
  const resto = 11 - (suma % 11);
  const esperado = resto === 11 ? '0' : resto === 10 ? 'K' : String(resto);
  return dv === esperado;
}

/** Formato chileno: 4 letras + 2 dígitos (ABCD12) o antiguo 2 letras + 4 dígitos (AB1234). */
export function esPatenteValida(valor: string): boolean {
  const p = limpiar(valor);
  return /^[A-Z]{4}\d{2}$/.test(p) || /^[A-Z]{2}\d{4}$/.test(p);
}

/** Validador del buscador: acepta un RUT válido o una patente con formato correcto. */
export function busquedaValidator(control: AbstractControl): ValidationErrors | null {
  const v = String(control.value ?? '').trim();
  if (!v) return null; // "requerido" lo maneja Validators.required
  if (/^\d/.test(v)) return esRutValido(v) ? null : { rutInvalido: true };
  return esPatenteValida(v) ? null : { patenteInvalida: true };
}
