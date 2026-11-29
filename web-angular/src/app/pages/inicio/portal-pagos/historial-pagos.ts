import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { PermisosApiService } from '../../../services/permisos-api.service';
import { AuthService } from '../../../services/auth.service';
import { LoadingService } from '../../../services/loading.service';
import { AlertService } from '../../../services/alert.service';
import { LogService } from '../../../services/log.service';
import { ClienteApi, CompraHistorial } from '../../../models/permisos-api.models';
@Component({
  selector: 'app-historial-pagos',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './historial-pagos.html',
  styleUrl: './historial-pagos.css'
})
export class HistorialPagos implements OnInit {
  private readonly api = inject(PermisosApiService);
  readonly auth = inject(AuthService);
  readonly loading = inject(LoadingService);
  private readonly alert = inject(AlertService);
  private readonly log = inject(LogService);
  private readonly router = inject(Router);
  clientes = signal<ClienteApi[]>([]);
  clienteActivoId = signal<number | null>(null);
  compras = signal<CompraHistorial[]>([]);
  pagandoCuota = signal(false);
  ngOnInit(): void {
    if (!this.auth.estaAutenticado()) {
      this.router.navigate(['/login']);
      return;
    }
    this.cargarClientes();
  }
  cargarClientes(): void {
    this.loading.show('Cargando historial...');
    this.api.buscarClientes('')
      .pipe(finalize(() => this.loading.hide()))
      .subscribe({
        next: lista => {
          this.clientes.set(lista);
          if (lista.length > 0) this.cargarHistorial(lista[0].id);
        },
        error: () => this.alert.error('No se pudo cargar la lista de clientes.')
      });
  }
  cargarHistorial(clienteId: number): void {
    this.clienteActivoId.set(clienteId);
    this.loading.show('Consultando compras y cuotas...');
    this.log.info('CONSULTAR_HISTORIAL', { clienteId });
    this.api.obtenerHistorialCliente(clienteId)
      .pipe(finalize(() => this.loading.hide()))
      .subscribe({
        next: data => this.compras.set(data),
        error: err => {
          this.log.error('HISTORIAL_ERROR', { clienteId, status: err?.status });
          this.alert.error(err?.error?.detail || 'Error al cargar historial.');
        }
      });
  }
  pagarCuotaPendiente(cuotaId: number): void {
    if (this.pagandoCuota()) return;
    this.pagandoCuota.set(true);
    this.loading.show('Procesando pago de cuota...');
    this.log.info('PAGAR_CUOTA', { cuotaId });
    this.api.pagarCuota(cuotaId)
      .pipe(finalize(() => {
        this.loading.hide();
        this.pagandoCuota.set(false);
      }))
      .subscribe({
        next: res => {
          this.log.info('PAGO_CUOTA_EXITO', { cuotaId, folio: res.folio });
          this.alert.exito(`${res.mensaje} Folio: ${res.folio}`);
          this.router.navigate(['/pago-confirmado', res.folio]);
        },
        error: err => {
          const detalle = err?.error?.detail || 'No se pudo procesar el pago de la cuota.';
          this.log.error('PAGO_CUOTA_ERROR', { cuotaId, status: err?.status, detalle });
          this.alert.error(detalle);
        }
      });
  }
}