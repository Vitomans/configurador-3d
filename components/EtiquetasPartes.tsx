import { idDeEtiqueta } from "@/components/Lineas";
import Opcion from "@/components/Opcion";
import { ACABADOS, COLORES, PARTES, type AcabadoId, type ParteId } from "@/lib/opciones";
import { formatearPrecio } from "@/lib/precio";
import { useConfigurador } from "@/store/useConfigurador";

// Dónde va cada etiqueta en el computador, alrededor de la zapatilla
const LUGAR: Record<ParteId, string> = {
  detalles: "lg:top-[16%] lg:left-[4%]",
  franjas: "lg:top-[50%] lg:left-[4%]",
  cordones: "lg:top-[12%] lg:right-[4%]",
  cuerpo: "lg:top-[39%] lg:right-[4%]",
  suela: "lg:top-[66%] lg:right-[4%]",
};

// Texto que avisa cuánto suma una opción, por ejemplo " (+US$ 10)", o nada si no suma
function textoRecargo(recargo = 0) {
  return recargo > 0 ? ` (+${formatearPrecio(recargo)})` : "";
}

/**
 * Los colores y el acabado de cada parte. En el computador hay una etiqueta por parte, alrededor
 * de la zapatilla, todas a la vista. En el celular no caben: se elige la parte en una fila (o
 * tocándola en la zapatilla) y se ve solo la suya.
 */
export default function EtiquetasPartes() {
  const { configuracion, parteActiva, elegirParte, cambiarColor, cambiarAcabado } = useConfigurador();

  return (
    <>
      <div role="group" aria-label="Parte" className="flex shrink-0 justify-between px-4 sm:justify-start sm:gap-8 lg:hidden">
        {PARTES.map(({ id, nombre }) => (
          <Opcion
            key={id}
            grupo="parte"
            nombre={nombre}
            elegida={parteActiva === id}
            alElegir={() => elegirParte(id)}
            className="border-b-2 border-transparent py-3 text-sm font-medium text-stone-600 has-checked:border-marca has-checked:text-stone-900"
          >
            {nombre}
          </Opcion>
        ))}
      </div>

      {PARTES.map((parte) => {
        const { color, acabado } = configuracion[parte.id];
        return (
          <fieldset
            key={parte.id}
            id={idDeEtiqueta(parte.id)}
            aria-label={parte.nombre}
            // Al usar una etiqueta, con el mouse o con el teclado, su parte pasa a ser la activa
            onPointerDown={() => elegirParte(parte.id)}
            onFocus={() => elegirParte(parte.id)}
            className={`mx-4 shrink-0 py-3 lg:absolute lg:m-0 lg:w-56 lg:py-0 xl:w-64 ${parteActiva === parte.id ? "" : "max-lg:hidden"} ${LUGAR[parte.id]}`}
          >
            <p aria-hidden className="letra-marca hidden text-lg leading-7 uppercase lg:block">
              {parte.nombre}
            </p>
            <p className="text-sm text-stone-600">
              {COLORES[color].nombre}
              {textoRecargo(parte.recargos?.[color])}
            </p>
            <div className="mt-2 flex gap-1.5">
              {parte.colores.map((id) => (
                <Opcion
                  key={id}
                  grupo={`color-${parte.id}`}
                  nombre={COLORES[id].nombre + textoRecargo(parte.recargos?.[id])}
                  elegida={color === id}
                  alElegir={() => cambiarColor(parte.id, id)}
                  style={{ backgroundColor: COLORES[id].hex }}
                  className="size-12 rounded-md border border-black/15 ring-stone-900 ring-offset-2 ring-offset-white has-checked:ring-2 lg:size-7 xl:size-9"
                />
              ))}
            </div>
            <div className="mt-2 flex gap-4 text-sm">
              {(Object.keys(ACABADOS) as AcabadoId[]).map((id) => (
                <Opcion
                  key={id}
                  grupo={`acabado-${parte.id}`}
                  nombre={ACABADOS[id].nombre + textoRecargo(ACABADOS[id].recargo)}
                  elegida={acabado === id}
                  alElegir={() => cambiarAcabado(parte.id, id)}
                  className="py-1 text-stone-600 underline-offset-4 hover:text-stone-900 has-checked:font-semibold has-checked:text-stone-900 has-checked:underline max-lg:py-2.5"
                >
                  {ACABADOS[id].nombre}
                  {textoRecargo(ACABADOS[id].recargo)}
                </Opcion>
              ))}
            </div>
          </fieldset>
        );
      })}
    </>
  );
}
