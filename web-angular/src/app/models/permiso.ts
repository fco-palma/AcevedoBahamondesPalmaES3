export type EstadoPermiso = 'pendiente' | 'pagado';

export interface Permiso {
  id: string;
  patente: string;
  rut: string;
  propietario: string;
  vehiculo: string;
  municipalidad: string;
  concepto: string;
  monto: number;
  vigenciaDesde: string;
  vigenciaHasta: string;
  vencimiento: string;
  estado: EstadoPermiso;
  transaccionId?: string;
}

export interface Transaccion {
  id: string;
  fecha: string;
  permisoId: string;
  patente: string;
  rut: string;
  municipalidad: string;
  vehiculo: string;
  concepto: string;
  monto: number;
  metodo: string;
  correo: string;
  estado: 'Aprobada';
}

export interface DatosPago {
  metodo: string;
  correo: string;
  monto: number;
}

export function estaCompleto(p: Permiso): boolean {
  return !!p.propietario?.trim() && !!p.vehiculo?.trim() && p.monto > 0 && !!p.vigenciaHasta;
}
