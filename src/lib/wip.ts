// Modo "en progreso": muestra el sitio a medio construir (para avances con el cliente).
// Se activa solo con NEXT_PUBLIC_WIP=1 al compilar; el sitio real no cambia.
export const WIP = process.env.NEXT_PUBLIC_WIP === "1";
