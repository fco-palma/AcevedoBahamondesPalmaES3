import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { LoginResponse, UsuarioSesion } from '../models/permisos-api.models';
import { LogService } from './log.service';
@Injectable({ providedIn: 'root' })
export class AuthService {
 private readonly http = inject(HttpClient);
 private readonly log = inject(LogService);
 private readonly TOKEN_KEY = 'vichuquen_token';
 private readonly USER_KEY = 'vichuquen_user';
 readonly usuarioActual = signal<UsuarioSesion | null>(this.leerUsuarioGuardado());
 private esNavegador(): boolean {
 return typeof window !== 'undefined' && typeof localStorage !== 'undefined';
 }
 private leerUsuarioGuardado(): UsuarioSesion | null {
 if (!this.esNavegador()) return null;
 const raw = localStorage.getItem(this.USER_KEY);
 return raw ? JSON.parse(raw) : null;
 }
 obtenerToken(): string | null {
 if (!this.esNavegador()) return null;
 return localStorage.getItem(this.TOKEN_KEY);
 }
 estaAutenticado(): boolean {
 return !!this.obtenerToken() && !!this.usuarioActual();
 }
 esAdmin(): boolean {
 return this.usuarioActual()?.rol === 'ADMIN';
 }
 login(correo: string, password: string): Observable<LoginResponse> {
 this.log.info('AUTH_LOGIN_INTENTO', { correo });
 return this.http.post<LoginResponse>(`${environment.apiUrl}/auth/login`, { correo, password }).pipe(
 tap(res => {
 if (this.esNavegador()) {
 localStorage.setItem(this.TOKEN_KEY, res.access_token);
 localStorage.setItem(this.USER_KEY, JSON.stringify(res.usuario));
 }
 this.usuarioActual.set(res.usuario);
 this.log.info('AUTH_LOGIN_EXITO', { correo: res.usuario.correo, rol: res.usuario.rol });
 })
  );
 }
 logout(): void {
 const correo = this.usuarioActual()?.correo ?? 'desconocido';
 if (this.esNavegador()) {
 localStorage.removeItem(this.TOKEN_KEY);
 localStorage.removeItem(this.USER_KEY);
 }
 this.usuarioActual.set(null);
 this.log.info('AUTH_LOGOUT', { correo });
 }
}