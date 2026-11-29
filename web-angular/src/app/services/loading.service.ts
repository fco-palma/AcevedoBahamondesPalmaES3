import { Injectable, signal } from '@angular/core';
@Injectable({ providedIn: 'root' })
export class LoadingService {
 private solicitudesActivas = 0;
 readonly cargando = signal(false);
 readonly mensaje = signal('Procesando solicitud...');
 show(mensaje = 'Procesando solicitud...'): void {
 this.solicitudesActivas++;
 this.mensaje.set(mensaje);
 this.cargando.set(true);
 }
 hide(): void {
 this.solicitudesActivas = Math.max(0, this.solicitudesActivas - 1);
 if (this.solicitudesActivas === 0) {
 this.cargando.set(false);
 }
 }
}