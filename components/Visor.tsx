"use client";

import { Suspense, useState, type RefObject } from "react";
import { Canvas } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer } from "@react-three/drei";
import { NeutralToneMapping } from "three";
import Camara from "./Camara";
import Cargando from "./Cargando";
import Fotografo from "./Fotografo";
import LimiteDeError from "./LimiteDeError";
import { MoverLineas } from "./Lineas";
import Producto from "./Producto";
import RealidadAumentada from "./RealidadAumentada";

// Lo que se ve si el 3D no funciona (por ejemplo, si el navegador no tiene WebGL)
function SinVisor() {
  return (
    <div
      role="alert"
      className="absolute inset-0 flex items-center justify-center p-6 text-center text-sm text-stone-600"
    >
      No se pudo mostrar la zapatilla en 3D en este navegador.
      <br />
      Igual puedes elegir los colores y compartir tu diseño.
    </div>
  );
}

// lineas es el dibujo que une cada etiqueta con su parte: se mueve junto con la zapatilla
export default function Visor({ lineas }: { lineas: RefObject<SVGSVGElement | null> }) {
  // Empieza en true para que el aviso de carga se vea desde el primer momento.
  // <Producto> lo cambia a false cuando el modelo ya está listo.
  const [cargando, setCargando] = useState(true);

  return (
    // Si el 3D falla, solo el visor muestra el aviso: las opciones y el precio siguen funcionando
    <LimiteDeError alternativa={<SinVisor />}>
      {/* La cámara la maneja <Camara>. NeutralToneMapping es cómo se pasa la luz de la escena a los
          colores de la pantalla: está pensado para productos y respeta los colores del catálogo.
          Con el que viene por defecto (ACES, de cine) el blanco se veía gris */}
      <Canvas dpr={[1, 2]} gl={{ toneMapping: NeutralToneMapping }}>
        {/* El modelo se carga en segundo plano; mientras tanto se ve el aviso de carga */}
        <Suspense fallback={null}>
          {/* En realidad aumentada, la zapatilla y su sombra se mueven y se achican juntas */}
          <RealidadAumentada>
            <Producto alCargar={() => setCargando(false)} />

            {/* Sombra suave bajo la zapatilla. La zapatilla nunca se mueve (gira la cámara),
                así que la sombra se calcula una sola vez (frames={1}) y no en cada cuadro.
                Va dentro del Suspense para calcularla cuando la zapatilla ya está cargada. */}
            <ContactShadows
              position={[0, 0, 0]}
              scale={6}
              blur={2.2}
              far={2}
              opacity={0.55}
              frames={1}
            />
          </RealidadAumentada>

          {/* Deja lista la foto para el resumen del pedido, cuando la zapatilla ya está cargada */}
          <Fotografo />

          <MoverLineas svg={lineas} />
        </Suspense>

        {/* Iluminación tipo estudio de fotos: paneles de luz alrededor del producto.
            Los materiales reflejan estos paneles, por eso se ven realistas. */}
        <Environment resolution={256} environmentIntensity={1.5}>
          <Lightformer form="rect" intensity={3} position={[4, 5, 4]} scale={[7, 4, 1]} />
          <Lightformer form="rect" intensity={2} position={[-5, 2, 3]} scale={[5, 5, 1]} />
          <Lightformer form="rect" intensity={2} position={[0, 3, -6]} scale={[8, 3, 1]} />
          <Lightformer form="rect" intensity={1.5} position={[1, 1, 7]} scale={[9, 3, 1]} />
          <Lightformer form="rect" intensity={1.5} position={[0, 8, 0]} rotation-x={Math.PI / 2} scale={[7, 7, 1]} />
        </Environment>

        {/* Girar y acercar, la entrada animada y el encuadre */}
        <Camara listo={!cargando} />
      </Canvas>

      {cargando && <Cargando />}
    </LimiteDeError>
  );
}
