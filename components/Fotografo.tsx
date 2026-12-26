import { useEffect } from "react";
import { useThree, type RootState } from "@react-three/fiber";
import { PerspectiveCamera, Vector2 } from "three";
import { colorDeFondo } from "@/lib/fondo";
import { VISTA_DE_FOTO, VISTA_DE_FOTO_CON_TEXTO } from "@/lib/vistas";
import { useConfigurador } from "@/store/useConfigurador";

// El tamaño de la foto, en píxeles: cuadrada, como las fotos de Instagram, y del mismo
// tamaño en el celular y en el computador
const ANCHO = 1080;
const ALTO = 1080;

// La calidad del JPG (de 0 a 1): 0,9 se ve igual que el original y pesa poco
const CALIDAD = 0.9;

// Saca una foto de la zapatilla y la devuelve como imagen JPG en un data URL (la imagen escrita como texto)
function fotografiar({ gl, scene, camera }: RootState, conTexto: boolean, colorFondo: string) {
  // Una cámara solo para la foto, en diagonal desde la punta (o desde atrás, si lleva texto,
  // para que se vea). Así la foto sale igual aunque la persona esté mirando la suela de cerca
  const camaraDeFoto = new PerspectiveCamera(40, ANCHO / ALTO);
  const { posicion, objetivo } = conTexto ? VISTA_DE_FOTO_CON_TEXTO : VISTA_DE_FOTO;
  camaraDeFoto.position.set(...posicion);
  camaraDeFoto.lookAt(...objetivo);

  // El canvas se agranda por un momento al tamaño de la foto. false: solo cambian sus píxeles,
  // no su tamaño en la página. Se dibuja la zapatilla desde la cámara de la foto y se copia
  const tamaño = gl.getSize(new Vector2());
  const densidad = gl.getPixelRatio();
  gl.setPixelRatio(1);
  gl.setSize(ANCHO, ALTO, false);
  gl.render(scene, camaraDeFoto);

  // El canvas 3D es transparente, así que la foto se arma en otro canvas (2D):
  // primero el fondo, del mismo color que la página, y encima la zapatilla
  const foto = document.createElement("canvas");
  foto.width = ANCHO;
  foto.height = ALTO;
  const dibujo = foto.getContext("2d")!;
  dibujo.fillStyle = colorFondo;
  dibujo.fillRect(0, 0, ANCHO, ALTO);
  dibujo.drawImage(gl.domElement, 0, 0);

  // Todo vuelve como estaba y se dibuja de nuevo la vista normal. Como pasa todo seguido,
  // antes de que la pantalla se actualice, la persona nunca ve la cámara de la foto
  gl.setPixelRatio(densidad);
  gl.setSize(tamaño.x, tamaño.y, false);
  gl.render(scene, camera);

  // En JPG y no en PNG: la foto tiene fondo, así que no necesita transparencia, y el PNG tardaba
  // casi un segundo en armarse. El JPG tarda unos 20 ms y pesa ~100 KB
  return foto.toDataURL("image/jpeg", CALIDAD);
}

/**
 * No dibuja nada: deja lista en el store la función para sacar la foto de la zapatilla.
 * Tiene que estar dentro del <Canvas> para tener el 3D (useThree), y el resumen del pedido,
 * que está fuera, la usa a través del store.
 */
export default function Fotografo() {
  // get() entrega el estado del 3D en el momento en que se llama (la cámara puede haber cambiado)
  const get = useThree((estado) => estado.get);

  useEffect(() => {
    useConfigurador.setState({
      sacarFoto: () => {
        const { texto, configuracion } = useConfigurador.getState();
        return fotografiar(get(), texto !== "", colorDeFondo(configuracion));
      },
    });
    // Si el visor desaparece, ya no hay foto
    return () => useConfigurador.setState({ sacarFoto: () => null });
  }, [get]);

  return null;
}
