// tipos/ITarea.ts

export type EstadoTarea = 'Pendiente' | 'En curso' | 'Terminada' | 'Cancelada';
export type DificultadTarea = 'Fácil' | 'Medio' | 'Difícil';

export interface ITarea {
    titulo: string;
    descripcion: string;
    estado: EstadoTarea;
    fechaCreacion: Date;
    fechaUltimaEdicion: Date;
    fechaVencimiento: Date | null;
    dificultad: DificultadTarea;
}