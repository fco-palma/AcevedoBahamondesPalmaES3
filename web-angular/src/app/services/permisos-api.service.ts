import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import {
 CargoMunicipalApi,
 ClienteApi,
 CompraHistorial,
 CompraResponse,
 ComprobanteDetalle,
 CotizacionResponse,
 TarifaApi,
 VehiculoApi
} from '../models/permisos-api.models';
@Injectable({ providedIn: 'root' })
export class PermisosApiService {
 private readonly http = inject(HttpClient);
 private readonly base = environment.apiUrl;
 ping(): Observable<{ status: string; timestamp: string }> {
 return this.http.get<{ status: string; timestamp: string }>(`${this.base}/ping`);
 }
 buscarClientes(q: string): Observable<ClienteApi[]> {
 const params = new HttpParams().set('q', q);
 return this.http.get<ClienteApi[]>(`${this.base}/clientes`, { params });
 }
 obtenerVehiculosCliente(clienteId: number, periodo = 2026): Observable<VehiculoApi[]> {
 const params = new HttpParams().set('periodo', periodo);
 return this.http.get<VehiculoApi[]>(`${this.base}/clientes/${clienteId}/vehiculos`, { params });
 }
 cotizar(clienteId: number, vehiculoIds: number[], periodo = 2026): Observable<CotizacionResponse> {
 return this.http.post<CotizacionResponse>(`${this.base}/cotizaciones`, {
 cliente_id: clienteId,
 vehiculo_ids: vehiculoIds,
 periodo
 });
 }
 crearCompra(
 clienteId: number,
 vehiculoIds: number[],
 periodo: number,
 modalidad: 'TOTAL' | 'DOS_CUOTAS',
 totalEsperado: number
 ): Observable<CompraResponse> {
 return this.http.post<CompraResponse>(`${this.base}/compras`, {
 cliente_id: clienteId,
 vehiculo_ids: vehiculoIds,
 periodo,
 modalidad,
 total_esperado: totalEsperado
 });
 }
 pagarCuota(cuotaId: number): Observable<{
 mensaje: string;
 folio: string;
 estado_compra: string;
 monto_pagado: number;
 saldo_restante: number;
 }> {
 return this.http.post<{
 mensaje: string;
 folio: string;
 estado_compra: string;
 monto_pagado: number;
 saldo_restante: number;
 }>(`${this.base}/cuotas/${cuotaId}/pagar`, {});
 }
 obtenerHistorialCliente(clienteId: number): Observable<CompraHistorial[]> {
 return this.http.get<CompraHistorial[]>(`${this.base}/clientes/${clienteId}/compras`);
 }
 obtenerComprobante(folio: string): Observable<ComprobanteDetalle> {
 return this.http.get<ComprobanteDetalle>(`${this.base}/comprobantes/${folio}`);
 }
 descargarComprobantePdf(folio: string): Observable<Blob> {
 return this.http.get(`${this.base}/comprobantes/${folio}/pdf`, { responseType: 'blob' });
 }
 listarTarifas(): Observable<TarifaApi[]> {
 return this.http.get<TarifaApi[]>(`${this.base}/tarifas`);
 }
 crearTarifa(tarifa: TarifaApi): Observable<TarifaApi> {
 return this.http.post<TarifaApi>(`${this.base}/tarifas`, tarifa);
 }
 actualizarTarifa(id: number, tarifa: TarifaApi): Observable<TarifaApi> {
 return this.http.put<TarifaApi>(`${this.base}/tarifas/${id}`, tarifa);
 }
 listarCargos(): Observable<CargoMunicipalApi[]> {
 return this.http.get<CargoMunicipalApi[]>(`${this.base}/cargos`);
 }
 crearCargo(cargo: CargoMunicipalApi): Observable<CargoMunicipalApi> {
 return this.http.post<CargoMunicipalApi>(`${this.base}/cargos`, cargo);
 }
 actualizarCargo(id: number, cargo: CargoMunicipalApi): Observable<CargoMunicipalApi> {
 return this.http.put<CargoMunicipalApi>(`${this.base}/cargos/${id}`, cargo);
  }
}