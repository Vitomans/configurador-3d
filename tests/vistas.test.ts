import { describe, expect, it } from "vitest";
import { encuadrar, LIMITES, vistaDe, VISTA_DE_ENTRADA, VISTA_DEL_TALON, VISTA_GENERAL, type Vista } from "@/lib/vistas";

// Qué tan lejos está la cámara de lo que mira, y desde qué ángulo (0 es mirar desde el techo)
function medir({ posicion, objetivo }: Vista) {
  const [x, y, z] = posicion.map((valor, i) => valor - objetivo[i]);
  const distancia = Math.hypot(x, y, z);
  return { distancia, angulo: Math.acos(y / distancia) };
}

// Si una vista se sale de los límites, los controles de la cámara la corrigen y la cámara
// no termina donde se pensó
describe("las vistas", () => {
  it.each([
    ["entrada", VISTA_DE_ENTRADA],
    ["general", VISTA_GENERAL],
    ["del talón", VISTA_DEL_TALON],
  ])("la vista %s respeta los límites de la cámara", (_, vista) => {
    const { distancia, angulo } = medir(vista);

    expect(distancia).toBeGreaterThanOrEqual(LIMITES.distanciaMinima);
    expect(distancia).toBeLessThanOrEqual(LIMITES.distanciaMaxima);
    expect(angulo).toBeLessThanOrEqual(LIMITES.anguloMaximo);
  });

  it("todas las partes se ven desde la vista general, y el texto desde el talón", () => {
    expect(vistaDe("suela")).toBe(VISTA_GENERAL);
    expect(vistaDe("detalles")).toBe(VISTA_GENERAL);
    expect(vistaDe("talon")).toBe(VISTA_DEL_TALON);
  });

  it("la general y la del talón miran desde la misma distancia, así la zapatilla no cambia de tamaño", () => {
    expect(medir(VISTA_GENERAL).distancia).toBeCloseTo(medir(VISTA_DEL_TALON).distancia, 1);
  });
});

describe("encuadrar", () => {
  it("en un visor más angosto se aleja, para que la zapatilla quepa a lo ancho", () => {
    expect(encuadrar(1024, 600).fov).toBeGreaterThan(encuadrar(1440, 600).fov);
    expect(encuadrar(300, 330).fov).toBeGreaterThan(encuadrar(800, 330).fov);
  });

  it("el tamaño del visor no importa si tiene la misma forma", () => {
    expect(encuadrar(2880, 1340).fov).toBeCloseTo(encuadrar(1440, 670).fov);
  });

  it("en el celular la zapatilla queda centrada de lado", () => {
    expect(encuadrar(360, 330).corrimiento.x).toBeCloseTo(0);
  });

  it("en el computador se corre a la izquierda, porque a la derecha hay más etiquetas", () => {
    // setViewOffset corre la ventana por la que se mira: hacia la derecha, la zapatilla va a la izquierda
    expect(encuadrar(1440, 670).corrimiento.x).toBeGreaterThan(0);
  });
});
