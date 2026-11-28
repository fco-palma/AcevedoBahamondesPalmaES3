import { Routes } from '@angular/router';
import { ContentPage } from './shared/content-page/content-page';
import { PortalPagos } from './pages/inicio/portal-pagos/portal-pagos';
import { PagoConfirmado } from './pages/inicio/portal-pagos/pago-confirmado';
import { Login } from './pages/login/login';
import { AdminTarifas } from './pages/admin-tarifas/admin-tarifas';
import { HistorialPagos } from './pages/inicio/portal-pagos/historial-pagos';


export const routes: Routes = [
	{ path: '', component: ContentPage, data: { page: 'home' } },
	{ path: 'alcalde', component: ContentPage, data: { page: 'alcalde' } },
	{ path: 'concejales', component: ContentPage, data: { page: 'concejales' } },
	{ path: 'contacto', component: ContentPage, data: { page: 'contacto' } },
	{ path: 'departamentos', component: ContentPage, data: { page: 'departamentos' } },
	{ path: 'departamentos/administracion-municipal', component: ContentPage, data: { page: 'administracion' } },
	{ path: 'departamentos/adquisiciones', component: ContentPage, data: { page: 'adquisiciones' } },
	{ path: 'departamentos/dideco', component: ContentPage, data: { page: 'dideco' } },
	{ path: 'departamentos/direccion-transito', component: ContentPage, data: { page: 'transito' } },
	{ path: 'departamentos/direcciones-obras-municipales', component: ContentPage, data: { page: 'obras' } },
	{ path: 'departamentos/oficina-medioambiente-municipal', component: ContentPage, data: { page: 'medioambiente' } },
	{ path: 'departamentos/rentas-patentes-comerciales', component: ContentPage, data: { page: 'rentas' } },
	{ path: 'departamentos/secretario-municipal', component: ContentPage, data: { page: 'secretaria' } },
	{ path: 'departamentos/seplac', component: ContentPage, data: { page: 'seplac' } },
	{ path: 'noticias', component: ContentPage, data: { page: 'noticias' } },
	{ path: 'inicio/actas-concejo', component: ContentPage, data: { page: 'actas' } },
	{ path: 'inicio/concurso-publico', component: ContentPage, data: { page: 'concurso' } },
	{ path: 'inicio/jpl', component: ContentPage, data: { page: 'jpl' } },
	{ path: 'inicio/permiso-circulacion', component: ContentPage, data: { page: 'permiso' } },
	{ path: 'portal-pagos', component: PortalPagos },
	{ path: 'pago-confirmado', component: PagoConfirmado },
	{ path: 'inicio/pladeco', component: ContentPage, data: { page: 'pladeco' } },
	{ path: 'inicio/plan-regulador', component: ContentPage, data: { page: 'plan' } },
	{ path: 'inicio/salud', component: ContentPage, data: { page: 'salud' } },
	{ path: 'inicio/tenencia-mascotas', component: ContentPage, data: { page: 'mascotas' } },
	{ path: 'login', component: Login },
	{ path: 'admin-tarifas', component: AdminTarifas },
	{ path: 'portal-pagos', component: PortalPagos },
	{ path: 'pago-confirmado/:folio', component: PagoConfirmado },
	{ path: 'historial-pagos', component: HistorialPagos },
	{ path: '**', redirectTo: '' },
];
