import { describe, expect, it } from "vitest";
import { colorDeFondo } from "@/lib/fondo";
import { COLORES, CONFIGURACION_INICIAL, type ColorId } from "@/lib/opciones";
import { contraste } from "@/lib/texto";

const conCuerpo = (color: ColorId, detalles: ColorId = "naranjo") =>
  colorDeFondo({
    ...CONFIGURACION_INICIAL,
    cuerpo: { color, acabado: "mate" },
    detalles: { color: detalles, acabado: "mate" },
  });

describe("colorDeFondo", () => {
  it("es un tono muy claro del color del cuerpo", () => {
    expect(conCuerpo("azul-marino")).toBe("#e3e8ee");
  });

  it("con el cuerpo blanco usa el color de los detalles", () => {
    expect(conCuerpo("blanco", "rojo")).toBe(conCuerpo("rojo"));
  });

  it("los textos grises se leen bien sobre cualquier fondo", () => {
    const colores = Object.keys(COLORES) as ColorId[];
    for (const color of colores) {
      // stone-600, el gris más claro que lleva texto. 4,5 es el mínimo de WCAG para textos chicos
      expect(contraste("#57534e", conCuerpo("blanco", color)), color).toBeGreaterThan(4.5);
    }
  });
});
