"use client";

import { useRef } from "react";
import BarraCompra from "@/components/BarraCompra";
import BotonCompartir from "@/components/BotonCompartir";
import { BotonSorpresa } from "@/components/Combinaciones";
import EtiquetasPartes from "@/components/EtiquetasPartes";
import { Lineas } from "@/components/Lineas";
import Logo from "@/components/Logo";
import VerEnTuEspacio from "@/components/VerEnTuEspacio";
import Visor from "@/components/Visor";
import { useSincronizarUrl } from "@/hooks/useSincronizarUrl";
import { colorDeFondo } from "@/lib/fondo";
import { useConfigurador } from "@/store/useConfigurador";

const estiloLink =
  "font-medium text-stone-800 underline underline-offset-2 hover:text-stone-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600";

/**
 * La página completa, como una ficha: la zapatilla al centro y, alrededor, una etiqueta por parte
 * unida con una línea. Abajo, la barra con lo que es de toda la zapatilla.
 *
 * Ocupa justo el alto de la pantalla (h-dvh). En el celular la zapatilla queda fija arriba (sticky)
 * y las opciones se desplazan debajo. El fondo se escribe una sola vez, aquí, y lo que tiene que
 * tapar lo que pasa por detrás lo hereda (bg-inherit).
 */
export default function Configurador() {
  useSincronizarUrl();
  const fondo = useConfigurador((estado) => colorDeFondo(estado.configuracion));
  const lineas = useRef<SVGSVGElement>(null);

  return (
    <main
      style={{ backgroundColor: fondo }}
      className="flex h-dvh flex-col overflow-x-hidden overflow-y-auto lg:transition-colors lg:duration-700"
    >
      <h1 className="sr-only">Pisada: diseña tu zapatilla en 3D</h1>

      <div className="contents bg-inherit lg:relative lg:block lg:min-h-[30rem] lg:flex-1">
        {/* touch-none: arrastrar el dedo sobre el visor gira la zapatilla en vez de mover la página */}
        <section
          aria-label="Vista 3D de la zapatilla"
          className="sticky top-0 z-10 h-[44dvh] shrink-0 touch-none bg-inherit lg:absolute lg:inset-0 lg:z-0 lg:h-auto lg:bg-transparent"
        >
          <Visor lineas={lineas} />
          <Lineas ref={lineas} />

          {/* pointer-events-none: el espacio entre los botones deja girar la zapatilla */}
          <div className="pointer-events-none absolute inset-0 flex items-start justify-between p-3 *:pointer-events-auto lg:px-8 lg:pt-4">
            <span className="py-1">
              <Logo />
            </span>
            <div className="flex items-center gap-3">
              <BotonSorpresa className="mr-2 hidden py-2 lg:block" />
              <VerEnTuEspacio />
              <BotonCompartir />
            </div>
          </div>

          <p className="pointer-events-none absolute inset-x-0 bottom-3 hidden text-center text-xs text-stone-600 lg:block">
            Arrastra para girar · Usa la rueda para acercar
          </p>
        </section>

        <EtiquetasPartes />

        <p className="order-last mx-4 mb-4 text-xs text-stone-600 lg:absolute lg:bottom-3 lg:left-[4%] lg:m-0 lg:w-60">
          Pisada es una tienda ficticia: un demo de{" "}
          <a href="https://github.com/Vitomans" className={estiloLink}>
            Victor Mendez
          </a>
          .{" "}
          <a href="https://github.com/Vitomans/configurador-3d" className={estiloLink}>
            Código en GitHub
          </a>
        </p>
      </div>

      <BarraCompra />
    </main>
  );
}
