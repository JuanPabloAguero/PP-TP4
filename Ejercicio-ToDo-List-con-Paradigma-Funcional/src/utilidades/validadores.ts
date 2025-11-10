// utilidades/validadores.ts

import type { EstadoTarea, DificultadTarea } from "../tipos/ITarea.ts";

/**
 * Función Pura: Valida que el título sea no vacío (sin espacios) y <= 100 caracteres.
 */
export const validarTitulo = (titulo: string): boolean => {
    return titulo.trim() !== "" && titulo.length <= 100;
};

/**
 * Función Pura: Valida que la descripción sea <= 500 caracteres.
 */
export const validarDescripcion = (descripcion: string): boolean => {
    return descripcion.length <= 500;
};

/**
 * Función Pura: Intenta mapear el input a un EstadoTarea válido.
 * Retorna el estado mapeado o null si es inválido.
 */
export const mapearEstado = (input: string): EstadoTarea | null => {
    const estadosValidos: { [key: string]: EstadoTarea } = { 
        "P": "Pendiente", 
        "E": "En curso", 
        "T": "Terminada", 
        "C": "Cancelada" 
    };

    const estadoKey: string = input.trim().toUpperCase();
    return estadosValidos[estadoKey] || null;
};

/**
 * Función Pura: Intenta mapear el input a una DificultadTarea válida.
 * Retorna la dificultad mapeada o null si es inválida.
 */
export const mapearDificultad = (input: string): DificultadTarea | null => {
    const dificultadesValidas: { [key: string]: DificultadTarea } = { 
        "1": "Fácil", 
        "2": "Medio", 
        "3": "Difícil" 
    };
    
    return dificultadesValidas[input.trim()] || null;
};

/**
 * Función Pura: Intenta parsear un string DD/MM/YYYY a un objeto Date.
 * Retorna el objeto Date o null si es inválido.
 */
export const parsearFecha = (input: string): Date | null => {
    if (input.trim() === "") {
        return null; // El campo estaba vacío (se debe manejar en la I/O)
    }
    
    const partesFecha: string[] = input.split("/");
    if (partesFecha.length !== 3) {
        return null;
    }

    const dia: number = Number(partesFecha[0]);
    const mes: number = Number(partesFecha[1]);
    const anio: number = Number(partesFecha[2]);

    // Nota: Date usa mes 0-indexado
    const fechaTemp: Date = new Date(anio, mes - 1, dia); 
    
    // Validación de fecha válida
    if (isNaN(fechaTemp.getTime())) {
        return null;
    }

    return fechaTemp;
};