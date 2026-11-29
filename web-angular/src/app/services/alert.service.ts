import { Injectable, signal } from '@angular/core';
export type TipoAlerta = 'success' | 'danger' | 'warning' | 'info';
export interface AlertaItem {
 id: number;
 tipo: TipoAlerta;
 titulo: string;
 mensaje: string;
}
@Injectable({ providedIn: 'root' })
export class AlertService {
 private contador = 0;
 readonly alertas = signal<AlertaItem[]>([]);
 mostrar(tipo: TipoAlerta, titulo: string, mensaje: string, duracionMs = 5000): void {
 const id = ++this.contador;
 this.alertas.update(lista => [...lista, { id, tipo, titulo, mensaje }]);
 if (duracionMs > 0) {
 setTimeout(() => this.cerrar(id), duracionMs);
 }
 }
 cerrar(id: number): void {
 this.alertas.update(lista => lista.filter(a => a.id !== id));
  }
 exito(mensaje: string, titulo = 'Operación exitosa'): void {
 this.mostrar('success', titulo, mensaje);
 }
 error(mensaje: string, titulo = 'Error'): void {
 this.mostrar('danger', titulo, mensaje, 6500);
 }
 advertencia(mensaje: string, titulo = 'Atención'): void {
 this.mostrar('warning', titulo, mensaje, 5500);
 }
 info(mensaje: string, titulo = 'Información'): void {
 this.mostrar('info', titulo, mensaje);
 }
}