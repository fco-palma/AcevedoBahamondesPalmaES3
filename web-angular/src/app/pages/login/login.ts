import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';
import { AuthService } from '../../services/auth.service';
import { LoadingService } from '../../services/loading.service';
import { AlertService } from '../../services/alert.service';
import { LogService } from '../../services/log.service';
@Component({
    selector: 'app-login',
    standalone: true,
    imports: [ReactiveFormsModule],
    templateUrl: './login.html'
})
export class Login {
    private readonly fb = inject(FormBuilder);
    private readonly auth = inject(AuthService);
    private readonly loading = inject(LoadingService);
    private readonly alert = inject(AlertService);
    private readonly log = inject(LogService);
    private readonly router = inject(Router);
    form = this.fb.nonNullable.group({
        correo: ['', [Validators.required, Validators.email]],
        password: ['', [Validators.required, Validators.minLength(6)]]
    });
    iniciarSesion(): void {
        if (this.form.invalid) {
            this.form.markAllAsTouched();
            this.alert.advertencia('Ingrese un correo válido y contraseña de al menos 6 caracteres.');
            return;
        }
        const { correo, password } = this.form.getRawValue();
        this.loading.show('Validando credenciales...');
        this.auth.login(correo, password)
            .pipe(finalize(() => this.loading.hide()))
            .subscribe({
                next: res => {
                    this.alert.exito(`Bienvenido(a), ${res.usuario.nombre}.`);
                    this.router.navigate(['/portal-pagos']);
                },
                error: err => {
                    const detalle = err?.error?.detail || 'No fue posible iniciar sesión.';
                    this.log.error('AUTH_LOGIN_ERROR', { correo, status: err?.status, detalle });
                    this.alert.error(detalle);
                }
            });
    }
    cargarCredencialDemo(correo: string, password: string): void {
        this.form.setValue({ correo, password });
    }
}