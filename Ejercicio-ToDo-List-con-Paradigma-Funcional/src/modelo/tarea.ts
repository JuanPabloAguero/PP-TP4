// modelo/tarea.ts

import type { ITarea, DificultadTarea, EstadoTarea } from "../tipos/ITarea.ts";

/**
 * Función Pura (Factory): Crea una nueva tarea inmutable.
 * @returns {ITarea} Una nueva instancia de ITarea, congelada.
 */
export const crearTarea = (
    titulo: string,
    descripcion: string = "",
    estado: EstadoTarea = "Pendiente",
    fechaCreacion: Date, // Recibe la fecha como parámetro para que sea pura
    fechaVencimiento: Date | null = null,
    dificultad: DificultadTarea = "Fácil",
): ITarea => {
    const nuevaTarea: ITarea = {
        titulo: titulo,
        descripcion: descripcion,
        estado: estado,
        fechaCreacion: fechaCreacion,
        fechaUltimaEdicion: fechaCreacion,
        fechaVencimiento: fechaVencimiento,
        dificultad: dificultad
    };

    // 🔒 Inmutabilidad: Congela el objeto.
    return Object.freeze(nuevaTarea);
};

/**
 * Función Pura: Actualiza una propiedad de una tarea.
 * Siempre retorna una nueva instancia de ITarea con la propiedad modificada,
 * respetando la inmutabilidad de la tarea original.
 * @returns {ITarea} Una nueva instancia de ITarea, congelada.
 */
export const actualizarPropiedadTarea = <K extends keyof ITarea>( //<K extends keyof ITarea> significa: "K puede ser cualquier string literal que sea un nombre de propiedad válido de la interfaz ITarea."
    tarea: ITarea,
    propiedad: K,
    valor: ITarea[K]
): ITarea => {
    // Valida la inmutabilidad: Si el valor no cambió, retorna la tarea original.
    if (tarea[propiedad] === valor) {
        return tarea;
    }

    // 1. Crea una copia superficial con los cambios (Inmutabilidad)
    const tareaActualizada = {
        ...tarea, // crear una copia superficial de todas las propiedades de la tarea original
        [propiedad]: valor, // sobreescribe o añade la propiedad específica (propiedad) con su nuevo valor en la nueva copia
        // 2. Actualiza la fecha de edición automáticamente si la propiedad cambió
        fechaUltimaEdicion: new Date()
    };

    // 3. Congela la nueva versión para garantizar inmutabilidad
    return Object.freeze(tareaActualizada);
};

/**
 * Función No Pura: Muestra los detalles de una tarea (uso de Composición).
 */
export const mostrarDetalles = (tarea: ITarea): void => {
    console.log("\n--- Detalles de la Tarea ---");
    console.log(`Título: ${tarea.titulo}`);
    console.log(`Descripción: ${tarea.descripcion || "N/A"}`);
    console.log(`Estado: ${tarea.estado}`);
    console.log(`Dificultad: ${tarea.dificultad}`);
    console.log(`Creación: ${tarea.fechaCreacion.toLocaleDateString()}`);
    console.log(`Última Edición: ${tarea.fechaUltimaEdicion.toLocaleDateString()}`);
    console.log(`Vencimiento: ${tarea.fechaVencimiento ? tarea.fechaVencimiento.toLocaleDateString() : "N/A"}`);
    console.log("----------------------------");
};