import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { finalize } from 'rxjs';
import { PermisosApiService } from '../../services/permisos-api.service';
import { LoadingService } from '../../services/loading.service';
import { AlertService } from '../../services/alert.service';
import { LogService } from '../../services/log.service';
import { CargoMunicipalApi, TarifaApi } from '../../models/permisos-api.models';
@Component({
    selector: 'app-admin-tarifas',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule],
    templateUrl: './admin-tarifas.html'
})
export class AdminTarifas implements OnInit {
    private readonly fb = inject(FormBuilder);
    private readonly api = inject(PermisosApiService);
    readonly loading = inject(LoadingService);
    private readonly alert = inject(AlertService);
    readonly log = inject(LogService);
    tarifas = signal<TarifaApi[]>([]);
    cargos = signal<CargoMunicipalApi[]>([]);
    tarifaEditandoId = signal<number | null>(null);
    cargoEditandoId = signal<number | null>(null);
    formTarifa = this.fb.nonNullable.group({
        municipalidad_id: [1, Validators.required],
        periodo: [2026, [Validators.required, Validators.min(2020)]],
        tipo_vehiculo: ['', Validators.required],
        valor_base: [50000, [Validators.required, Validators.min(1)]]
    });
    formCargo = this.fb.nonNullable.group({
        municipalidad_id: [1, Validators.required],
        descripcion: ['', Validators.required],
        tipo_calculo: ['MONTO' as 'MONTO' | 'PORCENTAJE', Validators.required],
        valor: [1000, [Validators.required, Validators.min(0)]],
        vigencia_desde: ['2026-01-01', Validators.required],
        vigencia_hasta: ['2026-12-31', Validators.required],
        activo: [true]
    });
    ngOnInit(): void {
        this.cargarTodo();
    }
    cargarTodo(): void {
        this.loading.show('Cargando tarifas y cargos municipales...');
        this.api.listarTarifas().subscribe({
            next: t => this.tarifas.set(t),
            error: () => this.alert.error('Error al cargar tarifas.')
        });
        this.api.listarCargos()
            .pipe(finalize(() => this.loading.hide()))
            .subscribe({
                next: c => this.cargos.set(c),
                error: () => this.alert.error('Error al cargar cargos municipales.')
            });
    }
    probarPing(): void {
        this.loading.show('Probando conexión /api/ping...');
        this.log.info('PING_SOLICITUD', { endpoint: '/api/ping' });
        this.api.ping()
            .pipe(finalize(() => this.loading.hide()))
            .subscribe({
                next: res => {
                    this.log.info('PING_PONG_OK', res);
                    this.alert.exito(`API respondió: ${res.status} (${res.timestamp})`);
                },
                error: err => {
                    this.log.error('PING_ERROR', { status: err?.status });
                    this.alert.error('No hay conexión con el backend FastAPI.');
                }
            });
    }
    editarTarifa(t: TarifaApi): void {
        this.tarifaEditandoId.set(t.id ?? null);
        this.formTarifa.patchValue(t);
    }
    guardarTarifa(): void {
        if (this.formTarifa.invalid) {
            this.formTarifa.markAllAsTouched();
            this.alert.advertencia('Complete todos los campos válidos de la tarifa.');
            return;
        }
        const data = this.formTarifa.getRawValue();
        const id = this.tarifaEditandoId();
        const obs = id ? this.api.actualizarTarifa(id, data) : this.api.crearTarifa(data);
        this.loading.show('Guardando tarifa en BD...');
        obs.pipe(finalize(() => this.loading.hide())).subscribe({
            next: () => {
                this.log.info('TARIFA_GUARDADA', { id, ...data });
                this.alert.exito('Tarifa guardada correctamente.');
                this.tarifaEditandoId.set(null);
                this.formTarifa.reset({ municipalidad_id: 1, periodo: 2026, tipo_vehiculo: '', valor_base: 50000 });
                this.cargarTodo();
            },
            error: err => {
                this.log.error('TARIFA_ERROR', { detalle: err?.error?.detail });
                this.alert.error(err?.error?.detail || 'No se pudo guardar la tarifa (verifique rol ADMIN).');
            }
        });
    }
    editarCargo(c: CargoMunicipalApi): void {
        this.cargoEditandoId.set(c.id ?? null);
        this.formCargo.patchValue(c);
    }
    guardarCargo(): void {
        if (this.formCargo.invalid) {
            this.formCargo.markAllAsTouched();
            this.alert.advertencia('Complete todos los campos válidos del cargo.');
            return;
        }
        const data = this.formCargo.getRawValue();
        const id = this.cargoEditandoId();
        const obs = id ? this.api.actualizarCargo(id, data) : this.api.crearCargo(data);
        this.loading.show('Guardando cargo municipal...');
        obs.pipe(finalize(() => this.loading.hide())).subscribe({
            next: () => {
                this.log.info('CARGO_GUARDADO', { id, ...data });
                this.alert.exito('Cargo municipal guardado correctamente.');
                this.cargoEditandoId.set(null);
                this.formCargo.reset({
                    municipalidad_id: 1, descripcion: '', tipo_calculo: 'MONTO',
                    valor: 1000, vigencia_desde: '2026-01-01', vigencia_hasta: '2026-12-31', activo: true
                });
                this.cargarTodo();
            },
            error: err => {
                this.log.error('CARGO_ERROR', { detalle: err?.error?.detail });
                this.alert.error(err?.error?.detail || 'No se pudo guardar el cargo municipal.');
            }
        });
    }
}