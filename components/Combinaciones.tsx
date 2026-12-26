import Image from "next/image";
import Opcion from "@/components/Opcion";
import { COMBINACIONES, combinacionAlAzar, rutaDeFoto, sonIguales } from "@/lib/combinaciones";
import { useConfigurador } from "@/store/useConfigurador";

// Arma un diseño al azar. En el celular va al lado de las combinaciones y en el computador
// arriba, donde hay más espacio: className dice dónde se ve
export function BotonSorpresa({ className }: { className: string }) {
  const aplicarCombinacion = useConfigurador((estado) => estado.aplicarCombinacion);

  return (
    <button
      type="button"
      onClick={() => aplicarCombinacion(combinacionAlAzar())}
      className={`cursor-pointer text-sm font-semibold underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 ${className}`}
    >
      Sorpréndeme
    </button>
  );
}

/**
 * Las combinaciones listas, con la foto de cada una. Una queda marcada si el diseño es justo ese;
 * al cambiar algo a mano, ninguna queda marcada. En el celular la fila se desliza de lado.
 */
export default function Combinaciones() {
  const { configuracion, aplicarCombinacion } = useConfigurador();

  return (
    <div className="flex shrink-0 items-center overflow-x-auto px-4 py-3 lg:items-start lg:overflow-visible lg:p-0">
      <div role="group" aria-label="Combinaciones listas" className="flex gap-1">
        {COMBINACIONES.map((combinacion) => (
          <Opcion
            key={combinacion.nombre}
            grupo="combinacion"
            nombre={combinacion.nombre}
            elegida={sonIguales(configuracion, combinacion.configuracion)}
            alElegir={() => aplicarCombinacion(combinacion.configuracion)}
            className="w-20 shrink-0 border-b-2 border-transparent pb-1 text-center text-xs font-medium text-stone-600 hover:text-stone-900 has-checked:border-marca has-checked:text-stone-900 lg:w-12 lg:text-[11px] xl:w-20 xl:text-xs"
          >
            {/* La foto ya viene del tamaño justo (npm run capas): no hace falta que Next.js la achique */}
            <Image src={rutaDeFoto(combinacion)} alt="" width={160} height={98} unoptimized className="h-auto w-full" />
            {combinacion.nombre}
          </Opcion>
        ))}
      </div>
      <BotonSorpresa className="ml-3 shrink-0 px-2 py-3 lg:hidden" />
    </div>
  );
}
