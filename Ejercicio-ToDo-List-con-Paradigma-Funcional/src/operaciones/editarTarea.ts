// operaciones/editarTarea.ts

import type { ITarea, EstadoTarea, DificultadTarea } from "../tipos/ITarea.ts";
import { actualizarTareaCompleta } from "../logica/gestorTareasFuncional.ts";
import { validarTitulo, validarDescripcion, mapearEstado, mapearDificultad, parsearFecha } from "../utilidades/validadores.ts"; // ✨ Importa las funciones puras de validación

import promptSync from 'prompt-sync';
const prompt = promptSync({ sigint: true });

// Las operaciones impuras reciben el estado y devuelven el nuevo estado.
export function editarTarea(tareas: readonly ITarea[], tareaAEditar: ITarea, indiceReal: number): readonly ITarea[] {
    console.log(`\nEstás editando la tarea: ${tareaAEditar.titulo}`);
    console.log("- Si deseas mantener los valores de un atributo, simplemente dejalo en blanco (Enter).");
    console.log("- Si deseas dejar en blanco un atributo, escribe un espacio en blanco (' ') y luego Enter.\n");

    let tareasModificadas = tareas; // Estado local mutable para la edición
    let tareaActual: ITarea = tareaAEditar; // Referencia a la última versión inmutable para I/O

    // --- Título ---
    const tituloInput: string = prompt(`Ingresa el título (actual: ${tareaActual.titulo}): `);
    if (tituloInput.trim() !== "") {
        if (!validarTitulo(tituloInput)) { // ✨ Uso de función pura
            console.log("Error: Título inválido. Debe tener un máximo de 100 caracteres y no puede quedar vacío. Se mantiene el valor anterior.");
        } else {
            // Reasignación del estado con la nueva colección (inmutable)
            tareasModificadas = actualizarTareaCompleta(tareasModificadas, tareaActual, indiceReal, 'titulo', tituloInput);
            tareaActual = tareasModificadas[indiceReal] as ITarea; // Actualiza la referencia
        }
    }

    // --- Descripción ---
    const descripcionInput: string = prompt(`Ingresa la descripción (actual: ${tareaActual.descripcion || "vacía"}): `);
    if (descripcionInput.trim() !== "") {
        // Lógica de VACIAR con espacio en blanco
        if (descripcionInput === ' ') {
            tareasModificadas = actualizarTareaCompleta(tareasModificadas, tareaActual, indiceReal, 'descripcion', "");
            tareaActual = tareasModificadas[indiceReal] as ITarea;
        } else if (!validarDescripcion(descripcionInput)) { // ✨ Uso de función pura
            console.log("Error: Descripción inválida. Debe tener un máximo de 500 caracteres. Se mantiene el valor anterior.");
        } else {
            // Reasignación del estado con la nueva colección (inmutable)
            tareasModificadas = actualizarTareaCompleta(tareasModificadas, tareaActual, indiceReal, 'descripcion', descripcionInput);
            tareaActual = tareasModificadas[indiceReal] as ITarea;
        }
    }

    // --- Estado ---
    const estadoInput: string = prompt(`Ingresa el estado ([P]endiente / [E]n curso / [T]erminada / [C]ancelada) (actual: ${tareaActual.estado}): `);
    if (estadoInput.trim() !== "") {
        const estadoMapeado = mapearEstado(estadoInput); // ✨ Uso de función pura
        if (estadoMapeado) {
            // Reasignación del estado
            tareasModificadas = actualizarTareaCompleta(tareasModificadas, tareaActual, indiceReal, 'estado', estadoMapeado);
            tareaActual = tareasModificadas[indiceReal] as ITarea;
        } else {
            console.log("Estado ingresado no reconocido.");
        }
    }
    
    // --- Dificultad ---
    const dificultadInput: string = prompt(`Ingresa la dificultad ([1] Fácil / [2] Medio / [3] Difícil) (actual: ${tareaActual.dificultad}): `);
    if (dificultadInput.trim() !== "") {
        const dificultadMapeada = mapearDificultad(dificultadInput); // ✨ Uso de función pura
        if (dificultadMapeada) {
             // Reasignación del estado
            tareasModificadas = actualizarTareaCompleta(tareasModificadas, tareaActual, indiceReal, 'dificultad', dificultadMapeada);
            tareaActual = tareasModificadas[indiceReal] as ITarea;
        } else {
            console.log("Dificultad ingresada no reconocida.");
        }
    }

    // --- Fecha de Vencimiento ---
    const fechaActualStr = tareaActual.fechaVencimiento ? tareaActual.fechaVencimiento.toLocaleDateString() : "vacía";
    const fechaVencimientoInput: string = prompt(`Ingresa la fecha de vencimiento (DD/MM/YYYY) (actual: ${fechaActualStr}): `);
    if (fechaVencimientoInput.trim() !== "") {
        // Lógica de VACIAR con espacio en blanco
        if (fechaVencimientoInput === ' ') {
            // Reasignación del estado
            tareasModificadas = actualizarTareaCompleta(tareasModificadas, tareaActual, indiceReal, 'fechaVencimiento', null);
        } else {
            const fechaParseada = parsearFecha(fechaVencimientoInput); // ✨ Uso de función pura
            
            if (fechaParseada) {
                // Reasignación del estado
                tareasModificadas = actualizarTareaCompleta(tareasModificadas, tareaActual, indiceReal, 'fechaVencimiento', fechaParseada);
            } else {
                console.log("Fecha inválida. Se mantiene el valor anterior.");
            }
        }
    }

    console.log("Tarea editada con éxito.");
    return tareasModificadas; // Devuelve el nuevo array de tareas (estado inmutable)
}