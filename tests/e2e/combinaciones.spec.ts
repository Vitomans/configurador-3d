import { expect, test } from "@playwright/test";
import { abrir, elegir, elegirDe, opcion, opcionDe, precio } from "./ayudas";

test("aplica una combinación lista, una al azar y vuelve al diseño original", async ({ page }) => {
  await abrir(page);
  await expect(opcion(page, "Original")).toBeChecked();

  // Se aplica después de usar otra parte: vuelve al cuerpo
  await elegirDe(page, "Suela", "Crema");
  await elegir(page, "Nocturna");
  await expect(opcionDe(page, "Cuerpo", "Negro")).toBeChecked();
  await expect(precio(page)).toHaveText("US$ 128"); // las franjas son brillantes
  await expect(page).toHaveURL(
    (url) =>
      url.search ===
      "?cuerpo=negro&franjas=negro&acabado-franjas=brillante&suela=negro&cordones=negro&detalles=amarillo",
  );

  // Al cambiar algo a mano, ya no es la combinación
  await elegirDe(page, "Cuerpo", "Rojo");
  await expect(opcion(page, "Nocturna")).not.toBeChecked();

  // "Sorpréndeme" arma otro diseño, así que el link cambia
  const antes = page.url();
  await page.getByRole("button", { name: "Sorpréndeme" }).click();
  await expect(page).not.toHaveURL(antes);

  // "Original" vuelve al diseño inicial y deja el link limpio
  await elegir(page, "Original");
  await expect(precio(page)).toHaveText("US$ 120");
  await expect(page).toHaveURL((url) => url.search === "");
});
