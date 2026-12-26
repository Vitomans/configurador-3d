import type { CSSProperties, ReactNode } from "react";

type Props = {
  grupo: string; // de las opciones con el mismo grupo, solo una puede estar elegida
  nombre: string; // lo que lee el lector de pantalla
  elegida: boolean;
  alElegir: () => void;
  className: string;
  style?: CSSProperties;
  children?: ReactNode;
};

/**
 * Una opción para elegir (un color, una talla, una combinación). Es un botón de radio
 * (input type="radio") escondido, con un diseño propio encima: así funciona con el teclado
 * (flechas) y con lectores de pantalla sin programar nada extra.
 * "relative" deja el botón escondido dentro de su etiqueta; si no, estira la página.
 */
export default function Opcion({ grupo, nombre, elegida, alElegir, className, style, children }: Props) {
  return (
    <label
      title={children ? undefined : nombre}
      style={style}
      className={`relative cursor-pointer has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-blue-600 ${className}`}
    >
      <input
        type="radio"
        name={grupo}
        aria-label={nombre}
        checked={elegida}
        onChange={alElegir}
        className="sr-only"
      />
      {children}
    </label>
  );
}
