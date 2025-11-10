// index.ts

import { menuPrincipal } from "./menu/menuPrincipal.ts";
import type { ITarea } from "./tipos/ITarea.ts";

// ⚠️ ÚNICO PUNTO DE MUTABILIDAD: El estado principal de la aplicación.
// Todas las funciones puras trabajan con el valor de 'tareas' y devuelven el nuevo valor.
let tareas: readonly ITarea[] = []; 

function main(): void {
    // Reasigna el estado con el resultado de la función principal (que retorna el nuevo estado).
    tareas = menuPrincipal(tareas); 
}

main();