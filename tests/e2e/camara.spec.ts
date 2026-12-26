import { expect, test, type Page } from "@playwright/test";
import { abrir, elegirDe, ESPERA, estaQuieta, fotoDelCentro, seVeIgualQue, visor } from "./ayudas";

// Arrastra sobre el visor, como al girar la zapatilla con el mouse
async function girar(page: Page, cuanto: number) {
  const caja = (await visor(page).boundingBox())!;
  const y = caja.y + caja.height * 0.5;
  await page.mouse.move(caja.x + caja.width * 0.4, y);
  await page.mouse.down();
  await page.mouse.move(caja.x + caja.width * (0.4 + cuanto), y, { steps: 5 });
  await page.mouse.up();
}

const linea = (page: Page, parte: string) => page.locator(`svg [data-parte=${parte}]`);
const opacidad = async (page: Page, parte: string) => Number(await linea(page, parte).getAttribute("opacity"));

// En qué píxel está el punto de cada parte. Dice dónde quedó la cámara sin sacar fotos, que sin
// tarjeta de video pueden tardar varios segundos en un visor tan grande como el del computador
const puntos = (page: Page) =>
  page.locator("svg [data-parte] circle:first-of-type").evaluateAll((circulos) =>
    circulos.map((c) => `${Math.round(Number(c.getAttribute("cx")))},${Math.round(Number(c.getAttribute("cy")))}`).join(" "),
  );

// Espera a que los puntos dejen de moverse y devuelve dónde quedaron
async function esperarLaCamara(page: Page) {
  await expect
    .poll(async () => {
      const antes = await puntos(page);
      await page.waitForTimeout(700);
      return (await puntos(page)) === antes;
    }, ESPERA)
    .toBe(true);
  return puntos(page);
}

test("la cámara entra y queda quieta, con todas las partes a la vista", async ({ page }) => {
  await abrir(page);
  // No gira sola: si girara, los puntos nunca dejarían de moverse
  const conViaje = await esperarLaCamara(page);
  for (const parte of ["cuerpo", "franjas", "suela", "cordones", "detalles"]) {
    expect(await opacidad(page, parte), parte).toBe(1);
  }

  // Con 'reducir movimiento' llega al mismo lugar, sin viaje
  await page.emulateMedia({ reducedMotion: "reduce" });
  await abrir(page);
  expect(await esperarLaCamara(page)).toBe(conViaje);
});

test("al girar la zapatilla, las líneas de las partes que quedan atrás se atenúan", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await abrir(page);
  const alPrincipio = await esperarLaCamara(page);

  await girar(page, 0.35);
  await expect.poll(() => opacidad(page, "franjas"), ESPERA).toBeLessThan(0.5);

  // Al usar otra parte, la cámara vuelve a la vista donde se ven todas
  await elegirDe(page, "Suela", "Crema");
  await expect.poll(() => puntos(page), ESPERA).toBe(alPrincipio);
  expect(await opacidad(page, "franjas")).toBe(1);
});

test("en el computador, cada línea llega a su etiqueta", async ({ page, isMobile }) => {
  test.skip(isMobile, "En el celular hay puntos, sin líneas");
  await abrir(page);

  const etiqueta = (await page.locator("#etiqueta-cuerpo").boundingBox())!;
  await expect(async () => {
    const puntos = await linea(page, "cuerpo").locator("polyline").getAttribute("points");
    const [x, y] = puntos!.split(" ")[0].split(",").map(Number);
    expect(x).toBeCloseTo(etiqueta.x, 0);
    expect(y).toBeCloseTo(etiqueta.y + 14, 0);
  }).toPass();
});

test("la parte bajo el mouse se resalta", async ({ page, isMobile }) => {
  test.skip(isMobile, "En el celular no hay mouse");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await abrir(page);
  await expect.poll(() => estaQuieta(page), ESPERA).toBe(true);
  const sinMouse = await fotoDelCentro(page);

  // El mouse en el centro del visor, sobre la zapatilla: la parte cambia de color
  const caja = (await visor(page).boundingBox())!;
  await page.mouse.move(caja.x + caja.width / 2, caja.y + caja.height / 2);
  await expect.poll(() => seVeIgualQue(page, sinMouse), ESPERA).toBe(false);

  // Al sacar el mouse, la parte vuelve a su color
  await page.mouse.move(0, 0);
  await expect.poll(() => seVeIgualQue(page, sinMouse), ESPERA).toBe(true);
});
