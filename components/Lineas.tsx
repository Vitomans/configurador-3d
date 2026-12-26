import { useRef, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import { Vector3 } from "three";
import { ANCLAS, opacidadDeLinea } from "@/lib/etiquetas";
import { PARTES } from "@/lib/opciones";
import { useConfigurador } from "@/store/useConfigurador";

// El id de la etiqueta de una parte en la página: de ahí sale su línea
export const idDeEtiqueta = (parte: string) => `etiqueta-${parte}`;

/**
 * El dibujo de las líneas (un SVG encima del 3D): un punto sobre cada parte y, en el computador,
 * una línea hasta su etiqueta. Parte invisible: <MoverLineas> lo ubica cuando la zapatilla cargó,
 * así que sin 3D no se ve. Es un adorno (aria-hidden): las etiquetas ya dicen de qué parte son.
 */
export function Lineas({ ref }: { ref: RefObject<SVGSVGElement | null> }) {
  const parteActiva = useConfigurador((estado) => estado.parteActiva);

  return (
    <svg ref={ref} aria-hidden className="pointer-events-none absolute inset-0 size-full">
      {PARTES.map(({ id }) => {
        const activa = id === parteActiva;
        return (
          <g key={id} data-parte={id} opacity={0} className={activa ? "text-marca" : "text-stone-500"}>
            <polyline className="hidden lg:block" fill="none" stroke="currentColor" strokeWidth={activa ? 2 : 1} />
            <circle r={7} fill="#fff" stroke="currentColor" strokeWidth={2} />
            <circle r={3} fill="currentColor" />
          </g>
        );
      })}
    </svg>
  );
}

/**
 * Va dentro del <Canvas> y no dibuja nada: en cada cuadro calcula en qué píxel quedó cada punto
 * de la zapatilla y mueve su línea. Cambia el SVG directamente, sin pasar por React, porque son
 * 60 veces por segundo.
 */
export function MoverLineas({ svg }: { svg: RefObject<SVGSVGElement | null> }) {
  const enPantalla = useRef(new Vector3());

  useFrame(({ camera, size, gl }) => {
    // En realidad aumentada la cámara es la del celular y las líneas no se ven
    if (!svg.current || gl.xr.isPresenting) return;
    const marco = svg.current.getBoundingClientRect();

    for (const { id } of PARTES) {
      const grupo = svg.current.querySelector(`[data-parte=${id}]`);
      const etiqueta = document.getElementById(idDeEtiqueta(id));
      if (!grupo || !etiqueta) continue;
      const { punto, mira, lado } = ANCLAS[id];

      // project pasa un punto del 3D a la pantalla, con números de -1 a 1; de ahí a píxeles
      const { x: px, y: py } = enPantalla.current.set(...punto).project(camera);
      const x = ((px + 1) / 2) * size.width;
      const y = ((1 - py) / 2) * size.height;

      // La línea sale del costado de la etiqueta, a la altura del nombre, avanza derecho un
      // poco y después va hasta el punto
      const caja = etiqueta.getBoundingClientRect();
      const inicioX = (lado === "derecha" ? caja.right : caja.left) - marco.left;
      const inicioY = caja.top - marco.top + 14;
      const codoX = inicioX + (lado === "derecha" ? 28 : -28);
      grupo
        .querySelector("polyline")!
        .setAttribute("points", `${inicioX},${inicioY} ${codoX},${inicioY} ${x},${y}`);
      for (const circulo of grupo.querySelectorAll("circle")) {
        circulo.setAttribute("cx", String(x));
        circulo.setAttribute("cy", String(y));
      }
      grupo.setAttribute("opacity", String(opacidadDeLinea(punto, mira, camera.position.toArray())));
    }
  });

  return null;
}
