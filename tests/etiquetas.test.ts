import { describe, expect, it } from "vitest";
import { ANCLAS, opacidadDeLinea } from "@/lib/etiquetas";
import { PARTES } from "@/lib/opciones";
import { VISTA_GENERAL, type Punto } from "@/lib/vistas";

describe("las líneas de las etiquetas", () => {
  it.each(PARTES.map(({ id }) => id))("la de %s se ve entera desde la vista general", (id) => {
    const { punto, mira } = ANCLAS[id];
    expect(opacidadDeLinea(punto, mira, VISTA_GENERAL.posicion)).toBe(1);
  });

  it("se atenúa cuando la parte queda del otro lado de la zapatilla", () => {
    const [x, y, z] = VISTA_GENERAL.posicion;
    const delOtroLado: Punto = [x, y, -z];
    const { punto, mira } = ANCLAS.franjas;
    expect(opacidadDeLinea(punto, mira, delOtroLado)).toBe(0.12);
  });

  it("de canto queda a medias", () => {
    expect(opacidadDeLinea([0, 0, 0], [0, 0, 1], [5, 0, 0])).toBeCloseTo(0.3);
  });
});
