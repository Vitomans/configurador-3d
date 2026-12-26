import { useEffect, useRef } from "react";
import { CameraControls, CameraControlsImpl } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import type { PerspectiveCamera } from "three";
import { encuadrar, LIMITES, VISTA_DE_ENTRADA, vistaDe, type Vista } from "@/lib/vistas";
import { useConfigurador } from "@/store/useConfigurador";

const { ACTION } = CameraControlsImpl;

// Si la persona pidió reducir las animaciones, la cámara salta de una vista a otra sin moverse
const reducirMovimiento = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function irA(camara: CameraControlsImpl, { posicion, objetivo }: Vista, animar: boolean) {
  camara.setLookAt(...posicion, ...objetivo, animar);
}

/**
 * Los controles de la cámara: girar con el mouse o los dedos y acercar con la rueda o pellizcando.
 * Cuando la zapatilla termina de cargar (listo), la cámara entra con un movimiento suave. Al
 * elegir otra parte vuelve a la vista donde se ven todas, y al escribir el texto va al talón.
 */
export default function Camara({ listo }: { listo: boolean }) {
  const controles = useRef<CameraControlsImpl>(null);
  const vista = useConfigurador((estado) => estado.vista);
  const { width: ancho, height: alto } = useThree((estado) => estado.size);
  // get() entrega el estado del 3D en el momento en que se llama (como en <Fotografo>)
  const get = useThree((estado) => estado.get);

  // Mientras carga el modelo, la cámara espera en el punto de partida, ya mirando a la zapatilla
  useEffect(() => {
    if (controles.current) irA(controles.current, VISTA_DE_ENTRADA, false);
  }, []);

  useEffect(() => {
    if (listo && controles.current) irA(controles.current, vistaDe(vista), !reducirMovimiento());
  }, [listo, vista]);

  // Al abrir la página y al cambiar el tamaño de la ventana, ajusta el zoom y corre la imagen
  // para que la zapatilla quede entre las etiquetas. setViewOffset corre lo que se ve sin mover la
  // cámara, así que los clics en la zapatilla siguen calzando
  useEffect(() => {
    const camara = get().camera as PerspectiveCamera;
    const { fov, corrimiento } = encuadrar(ancho, alto);
    camara.fov = fov;
    camara.setViewOffset(ancho, alto, corrimiento.x, corrimiento.y, ancho, alto);
  }, [get, ancho, alto]);

  return (
    <CameraControls
      ref={controles}
      makeDefault
      // Cada viaje de la cámara dura cerca de un segundo
      smoothTime={0.45}
      // Con el mouse: izquierdo para girar y la rueda para acercar. Sin desplazar la cámara
      // (el botón derecho no hace nada), así la zapatilla no se pierde de vista.
      mouseButtons={{ left: ACTION.ROTATE, middle: ACTION.DOLLY, right: ACTION.NONE, wheel: ACTION.DOLLY }}
      // Con los dedos: uno para girar y dos para acercar (pellizcar)
      touches={{ one: ACTION.TOUCH_ROTATE, two: ACTION.TOUCH_DOLLY, three: ACTION.NONE }}
      // Límites de zoom y de ángulo, para que la zapatilla no se aleje demasiado ni se vea desde abajo
      minDistance={LIMITES.distanciaMinima}
      maxDistance={LIMITES.distanciaMaxima}
      maxPolarAngle={LIMITES.anguloMaximo}
    />
  );
}
