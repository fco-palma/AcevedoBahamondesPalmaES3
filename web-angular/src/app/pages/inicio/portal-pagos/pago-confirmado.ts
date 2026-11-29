import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { PermisosApiService } from '../../../services/permisos-api.service';
import { LoadingService } from '../../../services/loading.service';
import { AlertService } from '../../../services/alert.service';
import { LogService } from '../../../services/log.service';
import { ComprobanteDetalle } from '../../../models/permisos-api.models';
@Component({
  selector: 'app-pago-confirmado',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './pago-confirmado.html',
  styleUrl: './pago-confirmado.css'
})
export class PagoConfirmado implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly api = inject(PermisosApiService);
  readonly loading = inject(LoadingService);
  private readonly alert = inject(AlertService);
  private readonly log = inject(LogService);
  comprobante = signal<ComprobanteDetalle | null>(null);
  ngOnInit(): void {
    const folio = this.route.snapshot.paramMap.get('folio');
    if (!folio) return;
    this.loading.show('Cargando comprobante desde base de datos...');
    this.log.info('CONSULTAR_COMPROBANTE', { folio });
    this.api.obtenerComprobante(folio)
      .pipe(finalize(() => this.loading.hide()))
      .subscribe({
        next: data => this.comprobante.set(data),
        error: err => {
          this.log.error('COMPROBANTE_ERROR', { folio, status: err?.status });
          this.alert.error(err?.error?.detail || 'No se encontró el comprobante solicitado.');
        }
      });
  }
  descargarPdf(): void {
    const comp = this.comprobante();
    if (!comp) return;
    this.loading.show('Generando PDF desde el servidor...');
    this.log.info('DESCARGAR_PDF', { folio: comp.folio });
    this.api.descargarComprobantePdf(comp.folio)
      .pipe(finalize(() => this.loading.hide()))
      .subscribe({
        next: blob => {
          const url = window.URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `Boleta_${comp.folio}.pdf`;
          a.click();
          window.URL.revokeObjectURL(url);
          this.alert.exito(`PDF descargado: Boleta_${comp.folio}.pdf`);
        },
        error: err => {
          this.log.error('DESCARGAR_PDF_ERROR', { folio: comp.folio, status: err?.status });
          this.alert.error('No se pudo generar el PDF.');
        }
      });
  }
}