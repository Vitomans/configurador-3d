import type { ParteId } from "./opciones";
import type { Punto } from "./vistas";

/**
 * Las líneas que unen cada etiqueta con su parte. punto es el lugar de la zapatilla al que apunta,
 * y mira es hacia dónde mira la superficie ahí: así se sabe si quedó del otro lado al girar.
 * lado es de qué borde de la etiqueta sale la línea.
 */
export const ANCLAS: Record<ParteId, { lado: "izquierda" | "derecha"; punto: Punto; mira: Punto }> = {
  detalles: { lado: "derecha", punto: [-1.12, 1.05, 0], mira: [-0.1, 1, 0.5] },
  franjas: { lado: "derecha", punto: [-0.2, 0.5, 0.5], mira: [0, 0.2, 1] },
  cordones: { lado: "izquierda", punto: [0.05, 0.95, 0.3], mira: [0.2, 0.8, 0.5] },
  cuerpo: { lado: "izquierda", punto: [0.85, 0.6, 0.35], mira: [0.4, 0.5, 0.8] },
  suela: { lado: "izquierda", punto: [1, 0.15, 0.45], mira: [0.3, 0, 1] },
};

// Lo que queda de una línea cuando su parte está del otro lado: apenas se ve
const OPACIDAD_MINIMA = 0.12;

/**
 * Qué tan visible es una línea (de 0,12 a 1) según desde dónde mira la cámara. El producto punto
 * entre dos direcciones dice cuánto coinciden: 1 si la parte mira a la cámara, 0 si se ve de
 * canto y -1 si mira hacia el otro lado.
 */
export function opacidadDeLinea(punto: Punto, mira: Punto, camara: Punto): number {
  const haciaLaCamara = camara.map((valor, i) => valor - punto[i]);
  const productoPunto = haciaLaCamara.reduce((suma, valor, i) => suma + valor * mira[i], 0);
  const deFrente = productoPunto / (Math.hypot(...haciaLaCamara) * Math.hypot(...mira));
  return Math.min(1, Math.max(OPACIDAD_MINIMA, 0.3 + deFrente * 3));
}
