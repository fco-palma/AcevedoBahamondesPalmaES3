import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { PermisosApiService } from '../../../services/permisos-api.service';
import { AuthService } from '../../../services/auth.service';
import { LoadingService } from '../../../services/loading.service';
import { AlertService } from '../../../services/alert.service';
import { LogService } from '../../../services/log.service';
import { ClienteApi, CotizacionResponse, VehiculoApi } from '../../../models/permisos-api.models';
@Component({
  selector: 'app-portal-pagos',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './portal-pagos.html',
  styleUrl: './portal-pagos.css'
})
export class PortalPagos implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly api = inject(PermisosApiService);
  readonly auth = inject(AuthService);
  readonly loading = inject(LoadingService);
  private readonly alert = inject(AlertService);
  private readonly log = inject(LogService);
  private readonly router = inject(Router);
  clientes = signal<ClienteApi[]>([]);
  clienteSeleccionado = signal<ClienteApi | null>(null);
  vehiculos = signal<VehiculoApi[]>([]);
  seleccionadosIds = signal<number[]>([]);
  cotizacion = signal<CotizacionResponse | null>(null);
  procesandoPago = signal(false);
  formBusqueda = this.fb.nonNullable.group({
    termino: [''],
    periodo: [2026, [Validators.required, Validators.min(2020), Validators.max(2035)]]
  });
  formPago = this.fb.nonNullable.group({
    modalidad: ['TOTAL' as 'TOTAL' | 'DOS_CUOTAS', Validators.required]
  });
  ngOnInit(): void {
    if (!this.auth.estaAutenticado()) {
      this.alert.info('Inicie sesión para consultar vehículos y pagar permisos.');
      this.router.navigate(['/login']);
      return;
    }
    this.buscarClientes();
  }
  buscarClientes(): void {
    const q = this.formBusqueda.controls.termino.value.trim();
    this.loading.show('Buscando clientes en base de datos...');
    this.log.info('BUSCAR_CLIENTES', { termino: q });
    this.api.buscarClientes(q)
      .pipe(finalize(() => this.loading.hide()))
      .subscribe({
        next: lista => {
          this.clientes.set(lista);
          if (lista.length === 1) {
            this.seleccionarCliente(lista[0]);
          } else if (lista.length === 0) {
            this.alert.advertencia('No se encontraron clientes con ese criterio.');
          }
        },
        error: err => {
          this.log.error('BUSCAR_CLIENTES_ERROR', { status: err?.status });
          this.alert.error(err?.error?.detail || 'Error al consultar clientes.');
        }
      });
  }
  seleccionarCliente(cliente: ClienteApi): void {
    this.clienteSeleccionado.set(cliente);
    this.seleccionadosIds.set([]);
    this.cotizacion.set(null);
    const periodo = this.formBusqueda.controls.periodo.value;
    this.loading.show(`Cargando vehículos de ${cliente.nombre}...`);
    this.log.info('CONSULTAR_VEHICULOS', { clienteId: cliente.id, periodo });
    this.api.obtenerVehiculosCliente(cliente.id, periodo)
      .pipe(finalize(() => this.loading.hide()))
      .subscribe({
        next: lista => this.vehiculos.set(lista),
        error: err => {
          this.log.error('CONSULTAR_VEHICULOS_ERROR', { clienteId: cliente.id, status: err?.status });
          this.alert.error(err?.error?.detail || 'No se pudieron cargar los vehículos.');
        }
      });
  }
  toggleVehiculo(vehiculo: VehiculoApi): void {
    if (!vehiculo.elegible) {
      this.alert.advertencia(`El vehículo ${vehiculo.patente} ya cuenta con permiso registrado
(${vehiculo.estado_permiso}).`);
      return;
    }
    this.cotizacion.set(null);
    this.seleccionadosIds.update(ids =>
      ids.includes(vehiculo.id) ? ids.filter(id => id !== vehiculo.id) : [...ids, vehiculo.id]
    );
  }
  estaSeleccionado(id: number): boolean {
    return this.seleccionadosIds().includes(id);
  }
  cotizarSeleccionados(): void {
    const cliente = this.clienteSeleccionado();
    const ids = this.seleccionadosIds();
    const periodo = this.formBusqueda.controls.periodo.value;
    if (!cliente || ids.length === 0) {
      this.alert.advertencia('Seleccione al menos un vehículo elegible para cotizar.');
      return;
    }
    this.loading.show('Calculando cotización desde base de datos...');
    this.log.info('COTIZAR_PERMISOS', { clienteId: cliente.id, vehiculoIds: ids, periodo });
    this.api.cotizar(cliente.id, ids, periodo)
      .pipe(finalize(() => this.loading.hide()))
      .subscribe({
        next: res => {
          this.cotizacion.set(res);
          this.alert.exito(`Cotización lista para ${res.items.length} vehículo(s).`);
        },
        error: err => {
          const detalle = err?.error?.detail || 'No se pudo generar la cotización.';
          this.log.error('COTIZAR_ERROR', { clienteId: cliente.id, detalle });
          this.alert.error(detalle);
        }
      });
  }
  confirmarPago(): void {
    const cliente = this.clienteSeleccionado();
    const cot = this.cotizacion();
    if (!cliente || !cot || this.procesandoPago()) return;
    const modalidad = this.formPago.controls.modalidad.value;
    const ids = cot.items.map(i => i.vehiculo_id);
    this.procesandoPago.set(true);
    this.loading.show('Registrando compra y confirmando pago transaccional...');
    this.log.info('CONFIRMAR_COMPRA', { clienteId: cliente.id, vehiculoIds: ids, modalidad, total: cot.total_general });
    this.api.crearCompra(cliente.id, ids, cot.periodo, modalidad, cot.total_general)
      .pipe(finalize(() => {
        this.loading.hide();
        this.procesandoPago.set(false);
      }))
      .subscribe({
        next: res => {
          this.log.info('COMPRA_CONFIRMADA', { folio: res.folio, estado: res.estado });
          this.alert.exito(`Pago registrado. Folio ${res.folio}`);
          this.router.navigate(['/pago-confirmado', res.folio]);
        },
        error: err => {
          const detalle = err?.error?.detail || 'Error al confirmar el pago.';
          this.log.error('COMPRA_ERROR', { status: err?.status, detalle });
          this.alert.error(detalle);
        }
      });
  }
}