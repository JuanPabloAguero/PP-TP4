// logica/gestorTareasFuncional.ts

import type { ITarea, EstadoTarea, DificultadTarea } from "../tipos/ITarea.ts";
import { actualizarPropiedadTarea } from "../modelo/tarea.ts";

// -------------------------------------------------------------
// FUNCIONES PURAS DE MANEJO DE COLECCIONES (Inmutabilidad)
// -------------------------------------------------------------

/**
 * Función Pura: Agrega una tarea. Retorna un nuevo array.
 */
export const agregarTareaPura = (tareas: readonly ITarea[], nuevaTarea: ITarea): readonly ITarea[] => {
    // 🔒 Inmutabilidad: Retorna un nuevo array con la tarea agregada.
    return Object.freeze([...tareas, nuevaTarea]);
};

/**
 * Función Pura (HOF): Actualiza una tarea en la lista en un índice dado.
 * Usa Array.prototype.map para construir una nueva colección.
 */
export const actualizarTareaEnLista = (tareas: readonly ITarea[], tareaActualizada: ITarea, indice: number): readonly ITarea[] => {
    // 🔒 Inmutabilidad: Crea un nuevo array con el elemento modificado.
    const nuevaLista = tareas.map((tarea, i) => {
        return i === indice ? tareaActualizada : tarea; // Compara el índice actual (i) con el indice que se quiere actualizar. Si es el índice correcto (i === indice): Retorna la nueva versión de la tarea (tareaActualizada). Este es el único elemento que cambia en la nueva colección. Si no es el índice correcto: Retorna la tarea original y sin modificar.
    });

    return Object.freeze(nuevaLista);
};

/**
 * Función No Pura: Lista los títulos de las tareas (preparación para I/O).
 * @returns {void} No realiza I/O directamente.
 */
export const listarTitulos = (lista: readonly ITarea[]): void => {
    if (lista.length === 0) {
        console.log("No hay tareas registradas que cumplan el criterio.");
        return;
    }

    // Uso de HOF: forEach para el output.
    lista.forEach((tarea, indice) => {
        console.log(`[${indice + 1}] ${tarea.titulo} - Estado: ${tarea.estado}`);
    });
};

// -------------------------------------------------------------
// FUNCIONES PURAS DE FILTRADO Y BÚSQUEDA (HOF)
// -------------------------------------------------------------

/**
 * Función Pura (HOF): Filtra tareas por estado. Usa Array.prototype.filter.
 */
export const filtrarPorEstado = (tareas: readonly ITarea[], estado: EstadoTarea): readonly ITarea[] => {
    return tareas.filter(tarea => tarea.estado === estado);
};

/**
 * Función Pura (HOF): Filtra tareas por parte del título. Usa Array.prototype.filter.
 */
export const filtrarPorTitulo = (tareas: readonly ITarea[], tituloBusqueda: string): readonly ITarea[] => {
    const tituloLower = tituloBusqueda.toLowerCase();
    return tareas.filter(tarea => tarea.titulo.toLowerCase().includes(tituloLower));
};

/**
 * Función Pura (HOF): Filtra tareas por dificultad. Usa Array.prototype.filter.
 */
export const filtrarPorDificultad = (tareas: readonly ITarea[], dificultad: DificultadTarea): readonly ITarea[] => {
    return tareas.filter(tarea => tarea.dificultad === dificultad);
}

// -------------------------------------------------------------
// FUNCIONES PURAS DE ORDENAMIENTO (HOF)
// -------------------------------------------------------------

export type CriterioOrdenamiento = 'titulo' | 'estado' | 'dificultad' | 'fechaCreacion' | 'fechaVencimiento';
export type DireccionOrdenamiento = 'asc' | 'desc';

/**
 * Función Pura (HOF): Ordena tareas por un criterio y dirección dados.
 * Retorna un nuevo array ordenado, garantizando inmutabilidad.
 */
export const ordenarTareas = (
    tareas: readonly ITarea[],
    criterio: CriterioOrdenamiento,
    direccion: DireccionOrdenamiento = 'asc'
): readonly ITarea[] => {
    // 1. 🔒 Inmutabilidad: Se usa el spread operator para crear una copia superficial antes de ordenar
    const tareasCopiadas = [...tareas] as ITarea[];

    // Define la lógica de comparación
    const comparar = (a: ITarea, b: ITarea): number => {
        let valorA: any = a[criterio];
        let valorB: any = b[criterio];

        // Manejo específico para Estado (orden jerárquico)
        if (criterio === 'estado') {
            // Prioridad: Pendiente (1) > En curso (2) > Cancelada (3) > Terminada (4)
            const ordenEstado = { 'Pendiente': 1, 'En curso': 2, 'Cancelada': 3, 'Terminada': 4 };
            valorA = ordenEstado[a.estado];
            valorB = ordenEstado[b.estado];
        }

        // Manejo específico para dificultad (orden jerárquico)
        if (criterio === 'dificultad') {
            const ordenDificultad = { 'Fácil': 1, 'Medio': 2, 'Difícil': 3 };
            valorA = ordenDificultad[a.dificultad];
            valorB = ordenDificultad[b.dificultad];
        }

        // Manejo específico para fechas (prioriza el valor nulo)
        if (criterio.includes('fecha')) {
            // Nulos (fechas vacías) van primero en ASC y último en DESC.
            if (valorA === null && valorB === null) return 0;
            if (valorA === null) return direccion === 'asc' ? 1 : -1; // Los nulos van al final en ASC
            if (valorB === null) return direccion === 'asc' ? -1 : 1; // Los nulos van al final en ASC
            
            // Convierte a timestamp para comparación numérica
            valorA = (valorA as Date).getTime();
            valorB = (valorB as Date).getTime();
        }

        if (valorA < valorB) {
            return direccion === 'asc' ? -1 : 1;
        }
        if (valorA > valorB) {
            return direccion === 'asc' ? 1 : -1;
        }
        return 0;
    };

    // 2. Ejecuta Array.prototype.sort sobre la copia.
    const listaOrdenada = tareasCopiadas.sort(comparar);

    // 3. 🔒 Inmutabilidad: Congela el nuevo array y lo retorna.
    return Object.freeze(listaOrdenada);
};

// -------------------------------------------------------------
// COMPOSICIÓN DE FUNCIONES
// -------------------------------------------------------------

/**
 * Función Pura Compuesta: Combina la actualización de la propiedad de la tarea y la lista.
 * Esta función es un ejemplo de Composición: f(g(x)).
 */
export const actualizarTareaCompleta = (
    tareas: readonly ITarea[],
    tareaOriginal: ITarea,
    indice: number,
    propiedad: keyof ITarea,
    valor: ITarea[keyof ITarea]
): readonly ITarea[] => {
    
    // 1. (g(x)) Actualiza la propiedad de la tarea (función pura)
    const tareaActualizada = actualizarPropiedadTarea(tareaOriginal, propiedad as any, valor as any);

    // 2. (f(x)) Actualiza la lista con la nueva versión de la tarea (función pura)
    return actualizarTareaEnLista(tareas, tareaActualizada, indice);
};