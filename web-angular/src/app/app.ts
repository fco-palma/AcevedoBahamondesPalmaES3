import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterOutlet } from '@angular/router';
import { Header } from './layout/header/header';
import { Footer } from './layout/footer/footer';
import { LoadingService } from './services/loading.service';
import { AlertService } from './services/alert.service';
import { AuthService } from './services/auth.service';
@Component({
 selector: 'app-root',
 standalone: true,
 imports: [RouterOutlet, RouterLink, Header, Footer],
 templateUrl: './app.html',
 styleUrl: './app.css'
})
export class App {
 readonly loadingService = inject(LoadingService);
 readonly alertService = inject(AlertService);
 readonly authService = inject(AuthService);
 private readonly router = inject(Router);
 cerrarSesion(): void {
 this.authService.logout();
 this.alertService.info('Sesión cerrada correctamente.');
 this.router.navigate(['/login']);
 }
}