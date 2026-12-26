import { COLORES, type Configuracion } from "./opciones.ts";

// Cuánto se nota el color en el fondo: 0 sería blanco y 1 el color entero
const FUERZA = 0.13;

/**
 * El color de fondo de la página: blanco con un poco del color del cuerpo. Con el cuerpo blanco
 * no se notaría, así que ahí se usa el color de los detalles. También es el fondo de la foto del
 * pedido y de la imagen para compartir.
 */
export function colorDeFondo({ cuerpo, detalles }: Configuracion): string {
  const { hex } = COLORES[cuerpo.color === "blanco" ? detalles.color : cuerpo.color];
  // Un hex son tres números de 0 a 255 (rojo, verde y azul), escritos de a dos letras
  const canales = [1, 3, 5].map((i) => {
    const canal = parseInt(hex.slice(i, i + 2), 16);
    return Math.round(255 + (canal - 255) * FUERZA);
  });
  return `#${canales.map((canal) => canal.toString(16).padStart(2, "0")).join("")}`;
}
