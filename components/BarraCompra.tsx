import { useState } from "react";
import Combinaciones from "@/components/Combinaciones";
import { IconoBolsa } from "@/components/Iconos";
import Opcion from "@/components/Opcion";
import ResumenPedido from "@/components/ResumenPedido";
import { LARGO_MAXIMO_TEXTO, RECARGO_TEXTO, TALLAS } from "@/lib/opciones";
import { calcularPrecio, formatearPrecio } from "@/lib/precio";
import { useConfigurador } from "@/store/useConfigurador";

// Si la persona pidió reducir las animaciones, la página salta en vez de deslizarse
const reducirMovimiento = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Lo que es de toda la zapatilla: las combinaciones, el texto del talón, la talla, el precio y
 * "Agregar al carrito", que abre el resumen del pedido. En el computador es una barra abajo.
 * En el celular sus partes siguen a las etiquetas, una bajo la otra ("contents" hace como si la
 * barra no existiera), y el precio queda pegado al fondo de la pantalla.
 */
export default function BarraCompra() {
  const {
    configuracion, texto, cambiarTexto, mirarElTalon, parteActiva, elegirParte, talla, faltaTalla, elegirTalla,
  } = useConfigurador();
  const [abierto, setAbierto] = useState(false);
  const [foto, setFoto] = useState<string | null>(null);

  function agregarAlCarrito() {
    // getState() lee el store en este momento, sin que este componente tenga que escucharlo
    const { avisarQueFaltaTalla, sacarFoto } = useConfigurador.getState();

    // Sin talla no se agrega: sale el aviso y la página se desplaza hasta las tallas
    if (talla === null) {
      avisarQueFaltaTalla();
      const tallas = document.getElementById("talla");
      tallas?.scrollIntoView({ block: "center", behavior: reducirMovimiento() ? "auto" : "smooth" });
      // El foco pasa a la primera talla, así con el teclado se elige con las flechas
      tallas?.querySelector("input")?.focus({ preventScroll: true });
      return;
    }

    // La foto se saca al abrir el resumen, con el diseño de este momento
    setFoto(sacarFoto());
    setAbierto(true);
  }

  return (
    <div className="contents bg-inherit lg:flex lg:shrink-0 lg:justify-between lg:gap-4 lg:border-t-2 lg:border-stone-900 lg:px-8 lg:py-4 xl:gap-8">
      <Combinaciones />

      <div className="mx-4 my-2 shrink-0 lg:m-0">
        <label htmlFor="texto" className="text-sm font-medium">
          <span className="sr-only">Texto en el talón: </span>
          Iniciales (+{formatearPrecio(RECARGO_TEXTO)})
        </label>
        <input
          id="texto"
          type="text"
          value={texto}
          // Lo escrito pasa por el filtro del store: "v.m" queda en "VM"
          onChange={(evento) => cambiarTexto(evento.target.value)}
          // Al tocar el campo, la cámara va al talón, para ver el texto mientras se escribe.
          // Al salir (o con Enter) vuelve a la vista de siempre
          onFocus={mirarElTalon}
          onBlur={() => elegirParte(parteActiva)}
          onKeyDown={(evento) => {
            if (evento.key === "Enter") evento.currentTarget.blur();
          }}
          maxLength={LARGO_MAXIMO_TEXTO}
          placeholder="VM"
          title={`Hasta ${LARGO_MAXIMO_TEXTO} letras o números`}
          // En el celular, el teclado parte en mayúsculas; sin autocompletar ni corrector
          autoCapitalize="characters"
          autoComplete="off"
          spellCheck={false}
          enterKeyHint="done"
          className="mt-2 block h-11 w-24 rounded-md border border-stone-400 bg-white px-3 text-lg font-semibold tracking-widest placeholder:font-normal placeholder:text-stone-400 hover:border-stone-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
        />
      </div>

      {/* El id lo usa "Agregar al carrito" para traer este grupo a la vista si falta elegir talla */}
      <fieldset id="talla" className="relative mx-4 my-5 shrink-0 lg:m-0">
        <legend className="text-sm font-medium">Talla (EU)</legend>
        {/* role="alert": el lector de pantalla lee el aviso apenas aparece. En el computador sale
            encima de la barra, para no moverla */}
        {faltaTalla && (
          <p
            role="alert"
            className="mt-1 text-sm text-red-700 lg:absolute lg:bottom-full lg:left-0 lg:mb-8 lg:rounded-md lg:bg-red-700 lg:px-3 lg:py-2 lg:whitespace-nowrap lg:text-white"
          >
            Elige tu talla para agregar la zapatilla al carrito.
          </p>
        )}
        <div className="mt-2 grid grid-cols-5 gap-1">
          {TALLAS.map((id) => (
            <Opcion
              key={id}
              grupo="talla"
              nombre={String(id)}
              elegida={talla === id}
              alElegir={() => elegirTalla(id)}
              className="flex h-11 items-center justify-center rounded-md text-sm font-medium hover:bg-stone-900/5 has-checked:bg-stone-900 has-checked:text-white lg:h-8 lg:w-9 xl:w-11"
            >
              {id}
            </Opcion>
          ))}
        </div>
      </fieldset>

      {/* sticky bottom-0: en el celular queda pegado abajo, así el precio siempre se ve */}
      <div className="sticky bottom-0 z-20 mt-auto flex shrink-0 items-center justify-between gap-4 border-t border-stone-900/15 bg-inherit px-4 py-3 lg:static lg:mt-0 lg:border-0 lg:p-0 xl:gap-6">
        <div>
          <label htmlFor="precio" className="sr-only">
            Precio
          </label>
          {/* <output> es la etiqueta de HTML para el resultado de un cálculo.
              aria-live hace que los lectores de pantalla anuncien el precio cuando cambia */}
          <output id="precio" className="letra-marca block text-2xl whitespace-nowrap xl:text-3xl" aria-live="polite">
            {formatearPrecio(calcularPrecio(configuracion, texto))}
          </output>
        </div>
        <button
          type="button"
          onClick={agregarAlCarrito}
          className="flex cursor-pointer items-center gap-2 rounded-md bg-stone-900 px-4 py-4 text-sm font-semibold whitespace-nowrap text-white transition-colors hover:bg-stone-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 xl:px-6"
        >
          <IconoBolsa />
          Agregar al carrito
        </button>
      </div>

      <ResumenPedido abierto={abierto} foto={foto} alCerrar={() => setAbierto(false)} />
    </div>
  );
}
