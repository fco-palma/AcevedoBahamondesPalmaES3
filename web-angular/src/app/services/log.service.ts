import { Injectable, signal } from '@angular/core';  

export interface RegistroLog {   
    nivel: 'INFO' | 'WARN' | 'ERROR';   
    fecha: string;   
    operacion: string;   
    contexto?: Record<string, unknown>; 
}  

@Injectable({ providedIn: 'root' }) 
export class LogService {   
    private readonly _registros = signal<RegistroLog[]>([]);   
    readonly registros = this._registros.asReadonly();    
    
    private sanitizar(contexto?: Record<string, unknown>): Record<string, unknown> | undefined {     
        if (!contexto) return undefined;     
        const copia: Record<string, unknown> = {};     
        for (const [clave, valor] of Object.entries(contexto)) {       
            const k = clave.toLowerCase();       
            if (k.includes('pass') || k.includes('token') || k.includes('secret')) {         
                copia[clave] = '[OCULTO]';       
            } else {         
                copia[clave] = valor;       
            }     
        }     
        return copia;   
    }    
    
    private registrar(nivel: 'INFO' | 'WARN' | 'ERROR', operacion: string, contexto?: Record<string, unknown>): void {     
        const entrada: RegistroLog = {       
            nivel,       
            fecha: new Date().toISOString(),       
            operacion,       
            contexto: this.sanitizar(contexto)     
        };     
        this._registros.update(lista => [entrada, ...lista].slice(0, 100));     
        const prefijo = `[${entrada.fecha}] [${nivel}] ${operacion}`;     
        if (nivel === 'ERROR') console.error(prefijo, entrada.contexto ?? '');     
        else if (nivel === 'WARN') console.warn(prefijo, entrada.contexto ?? '');     
        else console.info(prefijo, entrada.contexto ?? '');   
    }    
    
    info(operacion: string, contexto?: Record<string, unknown>): void {     
        this.registrar('INFO', operacion, contexto); 
        }    
        warn(operacion: string, contexto?: Record<string, unknown>): void {     
            this.registrar('WARN', operacion, contexto);   
        }    
        
        error(operacion: string, contexto?: Record<string, unknown>): void {     
            this.registrar('ERROR', operacion, contexto);   
        }    
        
        limpiar(): void {     
            this._registros.set([]);   
    } 
} 