import { PLATFORM_ID, Service, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { DatosPago, Permiso, Transaccion, estaCompleto } from '../models/permiso';
import { PERMISOS_INICIALES, TRANSACCIONES_INICIALES } from '../data/permisos.data';
import { limpiar } from '../validators/rut';

const KEY_PERMISOS = 'vichuquen.permisos';
const KEY_TRANSACCIONES = 'vichuquen.transacciones';

/**
 * Único punto de acceso a localStorage. Los componentes NO tocan localStorage:
 * siempre pasan por este servicio.
 */
@Service()
export class DataService {
  private readonly esBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  readonly municipalidades: string[] = [
    ...new Set(PERMISOS_INICIALES.map((p) => p.municipalidad)),
  ].sort();

  /** Carga los datos de prueba la primera vez que se abre la app. */
  inicializar(): void {
    this.leer(KEY_PERMISOS, () => structuredClone(PERMISOS_INICIALES));
    this.leer(KEY_TRANSACCIONES, () => structuredClone(TRANSACCIONES_INICIALES));
  }

  /** Vuelve a dejar los datos de prueba como el primer día (para el docente). */
  reiniciar(): void {
    this.guardar(KEY_PERMISOS, structuredClone(PERMISOS_INICIALES));
    this.guardar(KEY_TRANSACCIONES, structuredClone(TRANSACCIONES_INICIALES));
  }

  /** Busca por patente o RUT (con o sin puntos/guion). */
  buscar(consulta: string, municipalidad = 'Todas'): Permiso[] {
    const q = limpiar(consulta);
    if (!q) return [];
    return this.permisos().filter(
      (p) =>
        (municipalidad === 'Todas' || p.municipalidad === municipalidad) &&
        (limpiar(p.patente) === q || limpiar(p.rut) === q),
    );
  }

  obtenerPermiso(id: string): Permiso | undefined {
    return this.permisos().find((p) => p.id === id);
  }

  /** Registra el pago: valida, guarda la transacción y marca el permiso como pagado. */
  pagar(permisoId: string, datos: DatosPago): Transaccion {
    const permisos = this.permisos();
    const permiso = permisos.find((p) => p.id === permisoId);
    if (!permiso) throw new Error('El permiso no existe.');
    if (permiso.estado === 'pagado') throw new Error('Este permiso ya fue pagado.');
    if (!estaCompleto(permiso))
      throw new Error('El permiso tiene datos incompletos y no puede pagarse en línea.');
    if (datos.monto !== permiso.monto)
      throw new Error('El monto no coincide con el valor del permiso.');

    const transacciones = this.leer(KEY_TRANSACCIONES, () =>
      structuredClone(TRANSACCIONES_INICIALES),
    );
    const tx: Transaccion = {
      id: `VCH-${String(transacciones.length + 1).padStart(8, '0')}`,
      fecha: new Date().toISOString(),
      permisoId: permiso.id,
      patente: permiso.patente,
      rut: permiso.rut,
      municipalidad: permiso.municipalidad,
      vehiculo: permiso.vehiculo,
      concepto: permiso.concepto,
      monto: permiso.monto,
      metodo: datos.metodo,
      correo: datos.correo,
      estado: 'Aprobada',
    };

    permiso.estado = 'pagado';
    permiso.transaccionId = tx.id;
    this.guardar(KEY_TRANSACCIONES, [...transacciones, tx]);
    this.guardar(KEY_PERMISOS, permisos);
    return tx;
  }

  /** Historial, del más reciente al más antiguo. */
  listarTransacciones(): Transaccion[] {
    return this.leer(KEY_TRANSACCIONES, () => structuredClone(TRANSACCIONES_INICIALES)).sort(
      (a, b) => b.fecha.localeCompare(a.fecha),
    );
  }

  obtenerTransaccion(id: string): Transaccion | undefined {
    return this.listarTransacciones().find((t) => t.id === id);
  }

  // ---- acceso interno a localStorage ----

  private permisos(): Permiso[] {
    return this.leer(KEY_PERMISOS, () => structuredClone(PERMISOS_INICIALES));
  }

  private get storage(): Storage | null {
    if (!this.esBrowser) return null; // en el prerender (SSR) no existe localStorage
    try {
      return window.localStorage;
    } catch {
      return null;
    }
  }

  private leer<T>(clave: string, inicial: () => T): T {
    const s = this.storage;
    if (!s) return inicial();
    try {
      const raw = s.getItem(clave);
      if (raw !== null) return JSON.parse(raw) as T;
    } catch {
      // JSON corrupto: se restauran los datos iniciales
    }
    const valor = inicial();
    this.guardar(clave, valor);
    return valor;
  }

  private guardar<T>(clave: string, valor: T): void {
    try {
      this.storage?.setItem(clave, JSON.stringify(valor));
    } catch {
      // almacenamiento lleno o bloqueado: la app sigue funcionando sin persistir
    }
  }
}
