// operaciones/agregarTarea.ts

import type { ITarea, EstadoTarea, DificultadTarea } from "../tipos/ITarea.ts";
import { crearTarea } from "../modelo/tarea.ts";
import { agregarTareaPura } from "../logica/gestorTareasFuncional.ts";
import { validarTitulo, validarDescripcion, mapearEstado, mapearDificultad, parsearFecha } from "../utilidades/validadores.ts"; // ✨ Importa las funciones puras de validación

import promptSync from 'prompt-sync';
const prompt = promptSync({ sigint: true });

// Función Impura que gestiona I/O y delega en la función pura para actualizar el estado.
export function agregarTarea(tareas: readonly ITarea[]): readonly ITarea[] {
    console.log("\n--- Agregar una nueva Tarea ---\n");

    // --- Titulo ---
    const titulo: string = prompt("Título: ");
    if (!validarTitulo(titulo)) { // ✨ Uso de función pura
        console.log("Error: Título inválido. Debe tener un máximo de 100 caracteres y no puede estar vacío.");
        return tareas;
    }

    // --- Descripcion ---
    const descripcion: string = prompt("Descripción (opcional, máx 500 caracteres): ");
    if (!validarDescripcion(descripcion)) { // ✨ Uso de función pura
        console.log("Error: Descripción inválida. Debe tener un máximo de 500 caracteres.");
        return tareas;
    }

    // --- Estado ---
    const estadoInput: string = prompt("Estado ([P]endiente / [E]n curso / [T]erminada / [C]ancelada) / (default Pendiente): ");
    let estado: EstadoTarea = "Pendiente";
    if (estadoInput.trim() !== "") {
        const estadoMapeado = mapearEstado(estadoInput); // ✨ Uso de función pura
        if (!estadoMapeado) {
            console.log("Estado inválido. Se establecerá como Pendiente.");
        } else {
            estado = estadoMapeado;
        }
    }

    // --- Fecha vencimiento ---
    const fechaInput: string = prompt("Fecha de vencimiento (DD/MM/YYYY) (opcional): ");
    let fechaVencimiento: Date | null = null;

    if (fechaInput.trim() !== "") {
        const fechaParseada = parsearFecha(fechaInput); // ✨ Uso de función pura
        if (fechaParseada) {
            fechaVencimiento = fechaParseada;
        } else {
            console.log("Fecha inválida. Se establecerá como nula.");
        }
    }
    
    // --- Dificultad ---
    const dificultadInput: string = prompt("Dificultad ([1] Fácil / [2] Medio / [3] Difícil) / (default Fácil): ");
    let dificultad: DificultadTarea = "Fácil";

    if (dificultadInput.trim() !== "") {
        const dificultadMapeada = mapearDificultad(dificultadInput); // ✨ Uso de función pura
        if (!dificultadMapeada) {
            console.log("Dificultad inválida. Se establecerá como Fácil.");
        } else {
            dificultad = dificultadMapeada;
        }
    }

    // La capa impura genera la fecha (Efecto Secundario)
    const ahora = new Date();

    // 1. Usa la función Factory Pura para crear el nuevo dato inmutable
    const nuevaTarea: ITarea = crearTarea(titulo, descripcion, estado, ahora, fechaVencimiento, dificultad);
    
    // 2. Usa la función Pura de Colección para obtener el nuevo estado inmutable
    const nuevasTareas = agregarTareaPura(tareas, nuevaTarea);

    console.log(`Tarea '${titulo}' agregada con éxito.`);
    
    return nuevasTareas;
}