// menu/menuPrincipal.ts

import { verTareas } from "../operaciones/verTareas.ts";
import { buscarTarea } from "../operaciones/verTareas.ts";
import { agregarTarea } from "../operaciones/agregarTarea.ts";
import type { ITarea } from "../tipos/ITarea.ts"; 

import promptSync from 'prompt-sync';
const prompt = promptSync({ sigint: true });

/**
 * Función Impura: Bucle principal de la aplicación.
 * Recibe el estado actual (tareas) y retorna el nuevo estado tras las operaciones.
 * @returns {readonly ITarea[]} El nuevo array de tareas (estado) después de la ejecución.
 */
export function menuPrincipal(tareas: readonly ITarea[]): readonly ITarea[] {
    let opcion: string;
    let listaTareas: readonly ITarea[] = tareas; // Copia local mutable para el ciclo de vida del menú

    do {
        console.log("\nMenú Principal");
        console.log("[1] Ver mis tareas");
        console.log("[2] Buscar una tarea");
        console.log("[3] Agregar una tarea");
        console.log("[0] Salir");

        opcion = prompt("Opción: ");

        switch(opcion) {
            case "1":
                console.log("Ver mis tareas");
                // Reasignación del estado
                listaTareas = verTareas(listaTareas); 
                break;
            case "2":
                console.log("Buscar una tarea");
                // Reasignación del estado
                listaTareas = buscarTarea(listaTareas); 
                break;
            case "3":
                console.log("Agregar una tarea");
                // Reasignación del estado
                listaTareas = agregarTarea(listaTareas); 
                break;
            case "0":
                console.log("Saliendo del gestor de tareas. ¡Hasta pronto!");
                return listaTareas; // Retorna el estado final inmutable
            default:
                console.log("Opción inválida");
                break;
        }
    } while(opcion !== "0")
    
    return listaTareas;
}