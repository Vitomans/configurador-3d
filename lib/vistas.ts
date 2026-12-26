/**
 * Desde dónde mira la cámara a la zapatilla y de qué tamaño se ve. Son solo datos y cuentas,
 * como el catálogo.
 *
 * La zapatilla está acostada a lo largo del eje X: el talón hacia -X y la punta hacia +X.
 * El eje Y apunta hacia arriba y el suelo está en Y = 0.
 */
import type { ParteId } from "./opciones";

export type Punto = readonly [x: number, y: number, z: number];

// posicion: dónde está la cámara. objetivo: el punto al que mira
export type Vista = { posicion: Punto; objetivo: Punto };

// Lo que puede mostrar la cámara: una parte, o el talón mientras se escribe el texto
export type NombreVista = ParteId | "talon";

// Hasta dónde puede mover la cámara la persona: ni muy cerca ni muy lejos, y nunca
// desde abajo del suelo. El ángulo se mide desde arriba: 0 es mirar desde el techo
// y 90° (π / 2) es mirar desde el nivel del suelo.
export const LIMITES = {
  distanciaMinima: 2.5,
  distanciaMaxima: 7,
  anguloMaximo: Math.PI / 2 - 0.05,
};

// Dónde espera la cámara mientras carga el modelo: lejos, alta y del otro lado de la zapatilla
export const VISTA_DE_ENTRADA: Vista = { posicion: [-4.5, 3, 4], objetivo: [0, 0.6, 0] };

// Casi de costado: se ven las cinco partes a la vez, así cada etiqueta puede apuntar a la suya
export const VISTA_GENERAL: Vista = { posicion: [2.44, 1.72, 4.57], objetivo: [0, 0.6, 0] };

// El talón, desde atrás, para leer el texto mientras se escribe
export const VISTA_DEL_TALON: Vista = { posicion: [-4.93, 1.71, 1.59], objetivo: [0, 0.6, 0] };

export function vistaDe(nombre: NombreVista): Vista {
  return nombre === "talon" ? VISTA_DEL_TALON : VISTA_GENERAL;
}

// La foto del resumen del pedido: en diagonal desde la punta. Si la zapatilla lleva texto, desde
// atrás y un poco de lado, para que se lea el texto y se vea el costado
export const VISTA_DE_FOTO: Vista = { posicion: [3.5, 2, 3.5], objetivo: [0, 0.6, 0] };
export const VISTA_DE_FOTO_CON_TEXTO: Vista = { posicion: [-4.6, 1.6, 1.8], objetivo: [-0.5, 0.6, 0] };

// La parte del visor que debe llenar la zapatilla. Todo va de 0 a 1: x = 0,25 es un cuarto del ancho
type Marco = { x: number; y: number; ancho: number; alto: number };

// Desde este ancho (en píxeles) las etiquetas van a los lados de la zapatilla: es el "lg" de Tailwind
export const ANCHO_CON_ETIQUETAS = 1024;

function marcoDe(ancho: number): Marco {
  if (ancho < ANCHO_CON_ETIQUETAS) return { x: 0.08, y: 0.17, ancho: 0.84, alto: 0.66 };
  // En una pantalla mediana sobra menos lugar entre las etiquetas
  if (ancho < 1280) return { x: 0.232, y: 0.1, ancho: 0.46, alto: 0.81 };
  return { x: 0.212, y: 0.1, ancho: 0.54, alto: 0.81 };
}

// El espacio que ocupa la zapatilla con su sombra, en unidades de la escena, y a qué distancia la
// miran la vista general y la del talón
const ZAPATILLA = { ancho: 2.7, alto: 2.15 };
const DISTANCIA = 5.3;

/**
 * Cómo encuadrar la zapatilla en un visor de este tamaño (en píxeles), para que llene su marco
 * sin quedar debajo de las etiquetas. fov es el ángulo de la cámara (como el zoom de un lente:
 * más chico, más cerca), y corrimiento es cuántos píxeles se mueve la imagen.
 */
export function encuadrar(ancho: number, alto: number) {
  const marco = marcoDe(ancho);
  // Cuánta escena tiene que caber a lo alto del visor: lo que pida el lado más apretado
  const altoVisible = Math.max(
    (ZAPATILLA.ancho * alto) / (marco.ancho * ancho),
    ZAPATILLA.alto / marco.alto,
  );
  return {
    fov: (2 * Math.atan(altoVisible / 2 / DISTANCIA) * 180) / Math.PI,
    corrimiento: {
      x: (0.5 - marco.x - marco.ancho / 2) * ancho,
      y: (0.5 - marco.y - marco.alto / 2) * alto,
    },
  };
}
