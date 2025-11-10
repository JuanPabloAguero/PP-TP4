// operaciones/verTareas.ts (Función Impura)

import type { ITarea } from "../tipos/ITarea.ts";
import { filtrarPorEstado, listarTitulos, actualizarTareaCompleta, filtrarPorTitulo, ordenarTareas, type CriterioOrdenamiento, type DireccionOrdenamiento, filtrarPorDificultad } from "../logica/gestorTareasFuncional.ts";
import { editarTarea } from "./editarTarea.ts";
import { mostrarDetalles } from "../modelo/tarea.ts";
import { mapearEstado, mapearDificultad } from "../utilidades/validadores.ts"; // Necesario para filtros

import promptSync from 'prompt-sync';
const prompt = promptSync({ sigint: true });

// Función de utilidad para ver el detalle y editar (reutilizada por verTareas y buscarTarea)
// Es impura por la I/O, pero recibe y retorna el estado
function seleccionarTareaYEditar(tareas: readonly ITarea[], tareasFiltradas: readonly ITarea[]): readonly ITarea[] {
    if (tareasFiltradas.length === 0) {
        return tareas;
    }

    const num: string = prompt("\nIngrese el número de la tarea para ver detalles o presione 0 para volver: ");
    const indiceFiltrado: number = parseInt(num) - 1;

    if (num === "0" || isNaN(indiceFiltrado) || indiceFiltrado < 0 || indiceFiltrado >= tareasFiltradas.length) {
        if (num !== "0") console.log("Número inválido.");
        return tareas;
    }

    const tareaSeleccionada: ITarea = tareasFiltradas[indiceFiltrado] as ITarea;
    
    mostrarDetalles(tareaSeleccionada); // Lógica de presentación (I/O impura)

    const opEditar: string = prompt("Si deseas editarla, presione E, o presiona 0 para volver: ").toUpperCase();

    if (opEditar === "E") {
        // Encontramos el índice real de la tarea en la colección completa para editarla.
        const indiceReal = tareas.findIndex(t => t.titulo === tareaSeleccionada.titulo && t.fechaCreacion.getTime() === tareaSeleccionada.fechaCreacion.getTime()); // Al comparar el valor en milisegundos (.getTime()) de las dos fechas, se realiza una comparación de tiempo precisa, asegurando que las tareas solo se consideren iguales si fueron creadas exactamente en el mismo milisegundo, debido a que no hay id
        
        if (indiceReal > -1) {
            // Delega en editarTarea para el manejo de I/O de edición.
            return editarTarea(tareas, tareaSeleccionada, indiceReal);
        } else {
            console.log("Error interno: Tarea no encontrada en el listado principal.");
            return tareas;
        }
    }
    
    return tareas; // Retorna la lista inmutable original si no se editó.
}


// Operación 1: Ver Tareas
// -------------------------------------------------------------
// MENÚ PRINCIPAL DE VER TAREAS
// -------------------------------------------------------------

/**
 * Función Impura: Menú principal de Visualización. 
 * Delega en menuListarTareas o menuFiltrarTareas.
 */
export function verTareas(tareas: readonly ITarea[]): readonly ITarea[] {
    if (tareas.length === 0) {
        console.log("\n❌ No tienes tareas registradas. Agrega una tarea primero.");
        return tareas; // Retorna el estado inmutable sin cambios
    }

    let tareasActuales: readonly ITarea[] = tareas;

    do {
        console.log("\n--- Menú de Visualización de Tareas ---");
        console.log(`Tienes ${tareasActuales.length} tareas.`);
        console.log("[1] Listar todas las tareas (y ordenar)");
        console.log("[2] Filtrar por criterios");
        console.log("[0] Volver al Menú Principal");

        const opcion: string = prompt("Opción: ");

        switch(opcion) {
            case "1":
                // Delega al sub-menú de listado/ordenamiento
                tareasActuales = menuListarTareas(tareasActuales); 
                break;
            case "2":
                // Delega al sub-menú de filtrado
                tareasActuales = menuFiltrarTareas(tareasActuales); 
                break;
            case "0":
                return tareasActuales;
            default:
                console.log("Opción inválida.");
                break;
        }
    } while(true);
}

// -------------------------------------------------------------
// SUB-MENÚ [1] LISTAR Y ORDENAR TAREAS
// -------------------------------------------------------------

/**
 * Función Impura: Muestra el listado, permite ordenar, y selecciona para edición.
 */
function menuListarTareas(tareas: readonly ITarea[]): readonly ITarea[] {
    let listaMostrada: readonly ITarea[] = tareas;

    do {
        console.log("\n--- Listar y Ordenar Tareas ---");
        console.log("Tareas actuales:");
        listarTitulos(listaMostrada); // Muestra la lista, inicialmente sin ordenar o con el último orden aplicado.

        console.log("\n[1] Ordenar por Título (A-Z)");
        console.log("[2] Ordenar por Estado (Pendiente > Terminada)");
        console.log("[3] Ordenar por Dificultad (Fácil > Difícil)");
        console.log("[4] Ordenar por Fecha de Creación (Reciente)");
        console.log("[5] Ordenar por Fecha de Vencimiento (Próxima)");
        console.log("---");
        console.log("[S] Seleccionar tarea para ver/editar");
        console.log("[0] Volver al Menú de Visualización");
        
        const opcion: string = prompt("Opción: ").toUpperCase();

        let criterio: CriterioOrdenamiento | null = null;
        let direccion: DireccionOrdenamiento = 'asc';
        
        switch(opcion) {
            case "1":
                criterio = 'titulo';
                direccion = 'asc';
                break;
            case "2":
                criterio = 'estado';
                direccion = 'asc';
                break;
            case "3":
                criterio = 'dificultad';
                direccion = 'asc';
                break;
            case "4":
                criterio = 'fechaCreacion';
                direccion = 'desc'; // Más reciente primero
                break;
            case "5":
                criterio = 'fechaVencimiento';
                direccion = 'asc'; // Más próxima primero
                break;
            case "S":
                // Permite seleccionar la tarea de la lista MOSTRADA (que puede estar ordenada)
                return seleccionarTareaYEditar(tareas, listaMostrada);
            case "0":
                return tareas; // Retorna el estado principal inmutable
            default:
                if (criterio === null) {
                    console.log("Opción de ordenamiento inválida.");
                    continue;
                }
        }

        if (criterio) {
            // ✨ Aplica la Función Pura para obtener una nueva lista ordenada
            listaMostrada = ordenarTareas(tareas, criterio, direccion);
            console.log(`\nLista ordenada por ${criterio}.`);
        }

    } while(true);
}

// -------------------------------------------------------------
// SUB-MENÚ [2] FILTRAR POR CRITERIOS
// -------------------------------------------------------------

/**
 * Función Impura: Permite filtrar por diferentes criterios.
 */
function menuFiltrarTareas(tareas: readonly ITarea[]): readonly ITarea[] {
    console.log("\n--- Filtrar Tareas ---");
    console.log("Criterios disponibles:");
    console.log("[1] Por Título (búsqueda parcial)");
    console.log("[2] Por Estado");
    console.log("[3] Por Dificultad");
    console.log("[0] Volver al Menú de Visualización");

    const opcion: string = prompt("Opción: ");
    let tareasFiltradas: readonly ITarea[] = [];

    switch(opcion) {
        case "1":
            const tituloInput: string = prompt("Escribe parte del título: ");
            // ✨ Uso de Función Pura (HOF)
            tareasFiltradas = filtrarPorTitulo(tareas, tituloInput); 
            break;
        case "2":
            const estadoInput: string = prompt("Estado ([P]endiente, [E]n curso, [T]erminada, [C]ancelada): ");
            const estadoMapeado = mapearEstado(estadoInput); // Función Pura de utilidades
            if (estadoMapeado) {
                 // ✨ Uso de Función Pura (HOF)
                tareasFiltradas = filtrarPorEstado(tareas, estadoMapeado); 
            } else {
                console.log("Estado inválido.");
                return tareas;
            }
            break;
        case "3":
            const dificultadInput: string = prompt("Dificultad ([1] Fácil, [2] Medio, [3] Difícil): ");
            const dificultadMapeada = mapearDificultad(dificultadInput); // Función Pura de utilidades
            if (dificultadMapeada) {
                // ✨ Uso de Función Pura (HOF)
                tareasFiltradas = filtrarPorDificultad(tareas, dificultadMapeada);
            } else {
                console.log("Dificultad inválida.");
                return tareas;
            }
            break;
        case "0":
            return tareas;
        default:
            console.log("Opción inválida.");
            return tareas;
    }

    if (tareasFiltradas.length === 0) {
        console.log("No se encontraron tareas con ese criterio.");
        return tareas;
    }

    console.log(`\n${tareasFiltradas.length} Tarea(s) encontrada(s) y listada(s):`);
    listarTitulos(tareasFiltradas); // I/O impura

    // Permite seleccionar una tarea de la lista filtrada para editar.
    // Retorna el estado principal (`tareas`) o el nuevo estado modificado por la edición.
    return seleccionarTareaYEditar(tareas, tareasFiltradas);
}


// Operación 2: Buscar Tareas
export function buscarTarea(tareas: readonly ITarea[]): readonly ITarea[] {
    const tituloInput: string = prompt("Introduce parte del título de una tarea para buscarla: ");
    
    // Uso de Función Pura
    const resultados: readonly ITarea[] = filtrarPorTitulo(tareas, tituloInput);

    if (resultados.length === 0) {
        console.log(`No se encontraron tareas con el título: ${tituloInput}.`);
        return tareas;
    }

    console.log("Tareas encontradas: ");
    listarTitulos(resultados); // I/O impura

    // Delega en la función de utilidad de selección y edición, y reasigna el resultado
    return seleccionarTareaYEditar(tareas, resultados);
}