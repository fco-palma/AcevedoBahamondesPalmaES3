export interface UsuarioSesion { 
    id: number;   
    correo: string;   
    nombre: string;   
    rol: 'ADMIN' | 'CLIENTE';   
    cliente_id: number | null; 
}  

export interface LoginResponse {   
    access_token: string;   
    token_type: string;   
    usuario: UsuarioSesion; 
}  

export interface ClienteApi {   
    id: number;   
    rut: string;   
    nombre: string;   
    correo: string;   
    telefono?: string; 
}  

export interface VehiculoApi {   
    id: number;   
    patente: string;   
    tipo: string;   
    marca: string;   
    modelo: string;   
    anio: number;   
    municipalidad: string;   
    estado_permiso: 'PENDIENTE_PAGO' | 'PARCIALMENTE_PAGADO' | 'PAGADO';   
    elegible: boolean; 
}  

export interface CargoDetalleCotizacion {
    descripcion: string;   
    tipo: string;   
    monto: number; 
}  

export interface ItemCotizacion {   
    vehiculo_id: number;   
    patente: string;   
    tipo: string;   
    marca: string;   
    modelo: string;   
    anio: number;   
    municipalidad_id: number;   
    valor_base: number;   
    cargos_detalle: CargoDetalleCotizacion[];   
    total_cargos: number;   
    subtotal: number; 
} 

export interface CotizacionResponse {   
    cliente_id: number;   
    periodo: number;   
    items: ItemCotizacion[];   
    total_general: number;   
    plan_dos_cuotas: {     
        cuota_1: number;     
        cuota_2: number;   
    }; 
}  

export interface CompraResponse {   
    mensaje: string;   
    compra_id: number;   
    folio: string;   
    estado: string;   
    total_general: number;   
    monto_pagado: number;   
    saldo_restante: number; 
}  

export interface CuotaApi {   
    id: number;   
    numero_cuota: number;   
    monto: number;   
    estado: 'PENDIENTE' | 'PAGADA';   
    fecha_pago: string | null; 
}  

export interface ComprobanteResumen {   
    folio: string;   
    numero_cuota: number | null;   
    monto_pagado: number;   
    saldo_restante: number;   
    fecha_pago: string; 
}  

export interface CompraHistorial {   
    id: number;   
    periodo: number;   
    modalidad: 'TOTAL' | 'DOS_CUOTAS';   
    total_general: number;   
    monto_pagado: number;   
    saldo: number;   
    estado: string;   
    creado_en: string;   
    vehiculos: {     
        patente: string;     
        tipo: string;     
        valor_base: number;     
        cargos: number;     
        subtotal: number;   
    }[];   
    cuotas: CuotaApi[];   
    comprobantes: ComprobanteResumen[]; 
}  

export interface ComprobanteDetalle {   
    folio: string;   
    fecha_pago: string;   
    municipalidad: string;   
    cliente: { nombre: string; rut: string };   
    periodo: number;   
    modalidad: 'TOTAL' | 'DOS_CUOTAS';   
    estado_compra: string;   
    total_general: number;   
    monto_pagado: number;   
    saldo_restante: number;   
    numero_cuota_pagada: number | null;   
    vehiculos: {     
        patente: string;     
        tipo: string;     
        marca: string;     
        modelo: string;
        valor_base: number;     
        cargos: number;     
        subtotal: number;   
    }[]; 
}  

export interface TarifaApi {   
    id?: number;   
    municipalidad_id: number;   
    periodo: number;   
    tipo_vehiculo: string;   
    valor_base: number; 
}  

export interface CargoMunicipalApi {   
    id?: number;   
    municipalidad_id: number;   
    descripcion: string;   
    tipo_calculo: 'MONTO' | 'PORCENTAJE';   
    valor: number;   
    vigencia_desde: string;   
    vigencia_hasta: string;   
    activo: boolean; 
}  