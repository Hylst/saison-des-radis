import { expect, test, type Page } from "@playwright/test";

async function seedSave(page: Page, garden: Record<string, unknown>) {
  await page.addInitScript((data) => {
    localStorage.setItem("saison-des-radis-v1", JSON.stringify({
      version: 2,
      soundEnabled: false,
      garden: {
        day: 6,
        coins: 30,
        waterLeft: 3,
        weather: "soleil",
        seed: 20261215,
        plots: Array.from({ length: 8 }, () => null),
        unlockedPlots: 6,
        harvests: {},
        totalHarvested: 0,
        recipes: [],
        ...data,
      },
    }));
  }, garden);
}

async function trackErrors(page: import("@playwright/test").Page) {
  const errors: string[] = [];
  const external: string[] = [];
  page.on("pageerror", (error) => errors.push(String(error)));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("request", (request) => {
    const url = request.url();
    if (/^https?:/i.test(url) && !url.startsWith("http://127.0.0.1:4176/")) external.push(url);
  });
  return { errors, external };
}

test("boucle complete : planter, arroser, dormir, recolter", async ({ page }) => {
  const tracker = await trackErrors(page);
  await page.goto("./");
  await expect(page.getByRole("heading", { name: "La Saison des Radis" })).toBeVisible();
  await expect(page.getByTestId("game-version")).toHaveText(/^Version \d+\.\d+\.\d+$/);
  await expect(page.locator(".sr-cloud")).toHaveCount(2);
  const cloudAnimation = await page.locator(".sr-cloud").first().evaluate((element) => getComputedStyle(element).animationName);
  expect(cloudAnimation).toBe("sr-cloud-drift");
  const menuArt = page.locator(".sr-menu-art");
  await expect
    .poll(() => menuArt.evaluate((element) => (element as HTMLImageElement).complete && (element as HTMLImageElement).naturalWidth > 0))
    .toBe(true);
  await expect(page.getByText("Geoffroy Streit (Hylst)")).toBeVisible();
  await expect(page.getByText("Graphismes générés par IA")).toBeVisible();
  await page.getByRole("button", { name: "Commencer la saison" }).click();
  await expect(page.locator(".sr-butterfly")).toHaveCount(2);
  const plot = page.locator('button[data-plot-index="0"]');
  await expect(page.locator(".sr-tomorrow")).toHaveText("Demain : Soleil");
  await plot.click();
  await expect(plot).toHaveAttribute("data-crop", "radis");
  await expect(plot).toHaveAttribute("data-stage", "seed");
  await expect(plot).toHaveAttribute("data-watered", "false");
  await plot.click();
  await expect(plot).toHaveAttribute("data-watered", "true");
  await expect(page.getByTestId("water-left")).toHaveText("2/3");
  await page.getByRole("button", { name: "Dormir" }).click();
  await expect(page.locator(".sr-night")).toBeVisible();
  await page.locator(".sr-night").click();
  await expect(page.locator(".sr-night")).toBeHidden();
  await expect(page.locator(".sr-title p")).toContainText("Jour 2");
  await expect(page.getByRole("status")).toContainText("1 légume a poussé");
  await expect(page.getByRole("status")).toContainText("l'arrosoir est rempli");
  await expect(plot).toHaveAttribute("data-growth", "1");
  await expect(plot).toHaveAttribute("data-stage", "sprout");
  const sway = await plot.locator(".sr-crop-icon").evaluate((element) => getComputedStyle(element).animationName);
  expect(sway).toBe("sr-sway");
  await plot.click();
  await page.getByRole("button", { name: "Dormir" }).click();
  await expect(plot).toHaveAttribute("data-ready", "true");
  await expect(plot).toHaveAttribute("data-stage", "ready");
  const coinsBefore = Number(await page.getByTestId("coins").textContent());
  await plot.click();
  await expect(plot).toHaveAttribute("data-crop", "");
  const coinsAfter = Number(await page.getByTestId("coins").textContent());
  expect(coinsAfter).toBeGreaterThan(coinsBefore);
  await expect(page.getByTestId("harvest-count")).toHaveText("1");
  await expect(page.locator('[data-harvest="radis"]')).toContainText("1");
  await page.getByRole("button", { name: "Menu" }).click();
  await expect(page.getByRole("button", { name: "Continuer la saison" })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("button", { name: "Continuer la saison" })).toBeVisible();
  await page.getByRole("button", { name: "Continuer la saison" }).click();
  await expect(page.getByTestId("coins")).toHaveText(String(coinsAfter));
  expect(tracker.errors).toEqual([]);
  expect(tracker.external).toEqual([]);
});

test("la nuit bloque un second clic et un appui clavier sur Dormir", async ({ page }) => {
  await page.goto("./");
  await page.getByRole("button", { name: "Commencer la saison" }).click();
  const sleep = page.getByRole("button", { name: "Dormir" });
  await sleep.click();
  await expect(page.locator(".sr-night")).toBeVisible();
  const box = await sleep.boundingBox();
  expect(box).not.toBeNull();
  await page.mouse.click(box!.x + box!.width / 2, box!.y + box!.height / 2);
  await expect(page.locator(".sr-night")).toBeHidden();
  await expect(page.locator(".sr-title p")).toContainText("Jour 2");
  await sleep.click();
  await expect(page.locator(".sr-night")).toBeVisible();
  await expect(sleep).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator(".sr-night")).toBeHidden();
  await expect(page.locator(".sr-title p")).toContainText("Jour 3");
});

test("graines verrouillees, son et nouvelle saison", async ({ page }) => {
  const tracker = await trackErrors(page);
  await page.goto("./");
  await page.getByRole("button", { name: "Commencer la saison" }).click();
  await expect(page.locator('button[data-seed="radis"]')).toBeEnabled();
  await expect(page.locator('button[data-seed="carotte"]')).toBeDisabled();
  await expect(page.locator('button[data-seed="carotte"]')).toHaveAttribute("aria-label", "Carotte, débloquée après 2 récoltes");
  await expect(page.locator('button[data-seed="tomate"]')).toHaveAttribute("aria-label", "Tomate, débloquée après 4 récoltes");
  await expect(page.locator('button[data-seed="poireau"]')).toHaveAttribute("aria-label", "Poireau, débloqué après 10 récoltes");
  await page.getByRole("button", { name: "Couper le son" }).click();
  await expect(page.getByRole("button", { name: "Activer le son" })).toBeVisible();
  await page.locator('button[data-seed="laitue"]').click();
  await expect(page.locator('button[data-seed="laitue"]')).toHaveAttribute("aria-pressed", "true");
  await page.locator('button[data-plot-index="1"]').click();
  await expect(page.locator('button[data-plot-index="1"]')).toHaveAttribute("data-crop", "laitue");
  await page.getByRole("button", { name: "Menu" }).click();
  await page.getByRole("button", { name: "Nouvelle saison" }).click();
  await page.getByRole("button", { name: "Repartir de zéro" }).click();
  await expect(page.getByTestId("coins")).toHaveText("10");
  await expect(page.locator('button[data-plot-index="1"]')).toHaveAttribute("data-crop", "");
  expect(tracker.errors).toEqual([]);
  expect(tracker.external).toEqual([]);
});

test("nouvelle saison demande confirmation, Echap annule", async ({ page }) => {
  await page.goto("./");
  await page.getByRole("button", { name: "Commencer la saison" }).click();
  await page.locator('button[data-plot-index="0"]').click();
  await page.getByRole("button", { name: "Menu" }).click();
  await page.getByRole("button", { name: "Nouvelle saison" }).click();
  const dialog = page.getByRole("alertdialog", { name: "Nouvelle saison ?" });
  await expect(dialog).toBeVisible();
  await expect(dialog).toContainText("effacée");
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(page.getByRole("button", { name: "Nouvelle saison" })).toBeFocused();
  await page.getByRole("button", { name: "Nouvelle saison" }).click();
  await page.getByRole("button", { name: "Garder ma saison" }).click();
  await expect(dialog).toBeHidden();
  await expect(page.getByRole("button", { name: "Continuer la saison" })).toBeVisible();
  await page.getByRole("button", { name: "Nouvelle saison" }).click();
  await page.getByRole("button", { name: "Repartir de zéro" }).click();
  await expect(page.getByTestId("coins")).toHaveText("10");
  await expect(page.locator('button[data-plot-index="0"]')).toHaveAttribute("data-crop", "");
});

test("mouvement reduit : aucune transition", async ({ browser }) => {
  const context = await browser.newContext({
    baseURL: test.info().project.use.baseURL,
    reducedMotion: "reduce",
  });
  const page = await context.newPage();
  await page.goto("./");
  const cloudAnimation = await page.locator(".sr-cloud").first().evaluate((element) => getComputedStyle(element).animationName);
  expect(cloudAnimation).toBe("none");
  const duration = await page
    .getByRole("button", { name: "Commencer la saison" })
    .evaluate((element) => getComputedStyle(element).transitionDuration);
  expect(duration).toBe("0s");
  await page.getByRole("button", { name: "Commencer la saison" }).click();
  await page.locator('button[data-plot-index="0"]').click();
  await page.locator('button[data-plot-index="0"]').click();
  await page.getByRole("button", { name: "Dormir" }).click();
  const sway = await page
    .locator('button[data-plot-index="0"] .sr-crop-icon')
    .evaluate((element) => getComputedStyle(element).animationName);
  expect(sway).toBe("none");
  await context.close();
});

test("carnet : preparer la salade apres les recoltes", async ({ page }) => {
  await page.goto("./");
  await page.getByRole("button", { name: "Commencer la saison" }).click();
  const plot = page.locator('button[data-plot-index="0"]');
  const grow = async (seed: string, days: number) => {
    await page.locator(`button[data-seed="${seed}"]`).click();
    await plot.click();
    for (let day = 0; day < days; day += 1) {
      await plot.click();
      await page.getByRole("button", { name: "Dormir" }).click();
    }
    await plot.click();
  };
  await grow("radis", 2);
  await grow("radis", 2);
  await grow("laitue", 3);
  const carnetBtn = page.getByRole("button", { name: "Carnet" });
  await carnetBtn.click();
  const salade = page.locator('[data-recipe="salade"]');
  await expect(salade).toHaveAttribute("data-ready", "true");
  const illustration = salade.locator("img");
  await expect(illustration).toHaveAttribute("src", /images\/recettes\/salade\.webp$/);
  await expect
    .poll(() =>
      illustration.evaluate(
        (element) => (element as HTMLImageElement).complete && (element as HTMLImageElement).naturalWidth > 0,
      ),
    )
    .toBe(true);
  const coinsBefore = Number(await page.getByTestId("coins").textContent());
  await salade.getByRole("button").click();
  await expect(salade).toHaveAttribute("data-done", "true");
  expect(Number(await page.getByTestId("coins").textContent())).toBeGreaterThan(coinsBefore);
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog", { name: "Carnet de recettes" })).toBeHidden();
  await expect(carnetBtn).toBeFocused();
});

test("arroser tout : sert les premieres parcelles assoiffees puis vide l arrosoir", async ({ page }) => {
  await seedSave(page, {
    waterLeft: 2,
    plots: [
      { crop: "radis", growth: 0, watered: false },
      { crop: "radis", growth: 0, watered: false },
      { crop: "radis", growth: 0, watered: false },
      null,
      null,
      null,
    ],
  });
  await page.goto("./");
  await page.getByRole("button", { name: "Continuer la saison" }).click();
  await page.getByTestId("water-all").click();
  await expect(page.locator('button[data-plot-index="0"]')).toHaveAttribute("data-watered", "true");
  await expect(page.locator('button[data-plot-index="1"]')).toHaveAttribute("data-watered", "true");
  await expect(page.locator('button[data-plot-index="2"]')).toHaveAttribute("data-watered", "false");
  await expect(page.getByTestId("water-left")).toHaveText("0/3");
  await expect(page.getByRole("status")).toContainText("2 parcelles arrosées");
  await page.getByTestId("water-all").click();
  await expect(page.getByRole("status")).toContainText("arrosoir est vide");
  await expect(page.getByTestId("water-left")).toHaveText("0/3");
});

test("carnet : le veloute de poireaux est cuisine avec son illustration", async ({ page }) => {
  await seedSave(page, { harvests: { poireau: 2, carotte: 1 } });
  await page.goto("./");
  await page.getByRole("button", { name: "Continuer la saison" }).click();
  await page.getByRole("button", { name: "Carnet" }).click();
  const veloute = page.locator('[data-recipe="veloute"]');
  await expect(veloute).toHaveAttribute("data-ready", "true");
  const illustration = veloute.locator("img");
  await expect(illustration).toHaveAttribute("src", /images\/recettes\/veloute\.webp$/);
  await expect
    .poll(() => illustration.evaluate((element) => (element as HTMLImageElement).naturalWidth > 0))
    .toBe(true);
  const coinsBefore = Number(await page.getByTestId("coins").textContent());
  await veloute.getByRole("button").click();
  await expect(veloute).toHaveAttribute("data-done", "true");
  await expect(veloute.getByRole("button")).toHaveText("Fait");
  await expect(veloute.getByRole("button")).toHaveAttribute("aria-label", "Velouté de poireaux, déjà préparé");
  expect(Number(await page.getByTestId("coins").textContent())).toBe(coinsBefore + 28);
});

test("carnet : deux recettes ouvrent les deux dernieres parcelles", async ({ page }) => {
  await seedSave(page, {
    harvests: { radis: 2, laitue: 2, carotte: 2, tomate: 2, courge: 2 },
    totalHarvested: 10,
  });
  await page.goto("./");
  await page.getByRole("button", { name: "Continuer la saison" }).click();
  await expect(page.locator('button[data-plot-index="6"]')).toHaveCount(0);
  await page.getByRole("button", { name: "Carnet" }).click();
  const soupe = page.locator('[data-recipe="soupe"]');
  await soupe.locator("button").click();
  await expect(soupe.locator("button")).toHaveText("Faite");
  await expect(soupe.locator("button")).toHaveAttribute("aria-label", "Soupe de carottes, déjà préparée");
  await page.locator('[data-recipe="panier"] button').click();
  await page.getByRole("button", { name: "Fermer" }).click();
  await expect(page.locator('button[data-plot-index="6"]')).toBeVisible();
  await expect(page.locator('button[data-plot-index="7"]')).toBeVisible();
});

test("poireau debloque et objectif de grande recolte", async ({ page }) => {
  await seedSave(page, { totalHarvested: 29, coins: 100 });
  await page.goto("./");
  await page.getByRole("button", { name: "Continuer la saison" }).click();
  await expect(page.locator('button[data-seed="poireau"]')).toBeEnabled();
  await expect(page.locator('button[data-seed="aubergine"]')).toBeEnabled();
  await expect(page.locator(".sr-objective")).toContainText("Grande récolte (29/30)");
});

test("grande recolte atteinte", async ({ page }) => {
  await seedSave(page, { totalHarvested: 30 });
  await page.goto("./");
  await page.getByRole("button", { name: "Continuer la saison" }).click();
  await expect(page.locator(".sr-objective")).toHaveText("Grande récolte atteinte : le potager est à vous.");
});

test("pluie : ambiance animee, coupee en mouvement reduit", async ({ browser }) => {
  const animationOf = async (reducedMotion: "no-preference" | "reduce") => {
    const context = await browser.newContext({
      baseURL: test.info().project.use.baseURL,
      reducedMotion,
    });
    const page = await context.newPage();
    await seedSave(page, { weather: "pluie" });
    await page.goto("./");
    await page.getByRole("button", { name: "Continuer la saison" }).click();
    const main = page.locator(".sr-game");
    await expect(main).toHaveClass(/rain/);
    const animation = await main.evaluate((element) => getComputedStyle(element).animationName);
    await context.close();
    return animation;
  };
  expect(await animationOf("no-preference")).toBe("sr-rain");
  expect(await animationOf("reduce")).toBe("none");
});

test("clavier : le carnet garde le focus et se ferme par Echap", async ({ page }) => {
  await page.goto("./");
  await page.getByRole("button", { name: "Commencer la saison" }).click();
  const carnetBtn = page.getByRole("button", { name: "Carnet" });
  await carnetBtn.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("dialog", { name: "Carnet de recettes" })).toBeVisible();
  const inside = async () =>
    page.evaluate(() => {
      const dialog = document.querySelector(".sr-dialog");
      return Boolean(dialog && document.activeElement && dialog.contains(document.activeElement));
    });
  for (let press = 0; press < 10; press += 1) {
    await page.keyboard.press(press % 2 === 0 ? "Tab" : "Shift+Tab");
    expect(await inside()).toBe(true);
  }
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog", { name: "Carnet de recettes" })).toBeHidden();
  await expect(carnetBtn).toBeFocused();
});

test("sauvegarde abimee : le jeu repart proprement", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("saison-des-radis-v1", "{oups"));
  await page.goto("./");
  await page.getByRole("button", { name: "Commencer la saison" }).click();
  await expect(page.getByTestId("coins")).toHaveText("10");
});

test("une sauvegarde v1 est reprise telle quelle", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("saison-des-radis-v1", JSON.stringify({
      version: 1,
      soundEnabled: false,
      garden: {
        day: 4,
        coins: 25,
        waterLeft: 2,
        weather: "soleil",
        seed: 20261215,
        plots: [null, null, null, null, null, { crop: "radis", growth: 1, watered: false }],
        harvests: { radis: 1 },
        totalHarvested: 1,
      },
    }));
  });
  await page.goto("./");
  await expect(page.getByText("Jour 4, 1 récolte, 25 pièces")).toBeVisible();
  await page.getByRole("button", { name: "Continuer la saison" }).click();
  await expect(page.getByTestId("coins")).toHaveText("25");
  await expect(page.locator('button[data-plot-index="5"]')).toHaveAttribute("data-crop", "radis");
});

test("carnet : trophees gagnes et arrosoir ameliore", async ({ page }) => {
  await seedSave(page, { totalHarvested: 4, harvests: { radis: 3, laitue: 1 }, coins: 30 });
  await page.goto("./");
  await page.getByRole("button", { name: "Continuer la saison" }).click();
  await page.getByRole("button", { name: "Carnet" }).click();
  await expect(page.locator('[data-trophy="premiere-recolte"]')).toHaveAttribute("data-earned", "true");
  await expect(page.locator('[data-trophy="jardinier"]')).toHaveAttribute("data-earned", "false");
  await expect(page.getByTestId("water-left")).toHaveText("3/3");
  await page.getByRole("button", { name: /Arrosoir \+1 goutte/ }).click();
  await expect(page.getByTestId("water-left")).toHaveText("4/4");
  await expect(page.getByRole("button", { name: /Arrosoir \+1 goutte/ })).toContainText("40 pièces");
  await page.getByRole("button", { name: "Fermer" }).click();
  const persisted = await page.evaluate(() => {
    const raw = localStorage.getItem("saison-des-radis-v1");
    return raw ? (JSON.parse(raw).garden.upgrades.can as number) : -1;
  });
  expect(persisted).toBe(1);
});

test("quetes du jour : deux quetes, une recompense reclamee", async ({ page }) => {
  await seedSave(page, { today: { harvested: 5, watered: 5, planted: 5, cooked: 5 } });
  await page.goto("./");
  await page.getByRole("button", { name: "Continuer la saison" }).click();
  await expect(page.locator(".sr-quest")).toHaveCount(2);
  const first = page.locator(".sr-quest").first();
  const reward = Number(((await first.locator("button").textContent()) ?? "").replace("+", ""));
  expect(reward).toBeGreaterThan(0);
  await expect(page.getByTestId("coins")).toHaveText("30");
  await first.locator("button").click();
  await expect(page.getByTestId("coins")).toHaveText(String(30 + reward));
  await expect(first).toHaveAttribute("data-claimed", "true");
  await expect(first.locator("button")).toBeDisabled();
});

test("saisons : l en-tete suit le calendrier de huit jours", async ({ page }) => {
  await seedSave(page, { day: 17 });
  await page.goto("./");
  await page.getByRole("button", { name: "Continuer la saison" }).click();
  await expect(page.locator(".sr-title p")).toContainText("Jour 17");
  await expect(page.locator(".sr-title p")).toContainText("Automne");
  await expect(page.locator(".sr-game")).toHaveAttribute("data-season", "automne");
  await expect(page.locator(".sr-season-deco.automne span")).toHaveCount(4);
});

test("prime de saison, evenement du jour et niveau du potager", async ({ page }) => {
  await seedSave(page, { day: 17, totalHarvested: 12 });
  await page.goto("./");
  await page.getByRole("button", { name: "Continuer la saison" }).click();
  await expect(page.locator('.sr-bonus[data-prime="courge,aubergine"]')).toContainText("Courge, Aubergine");
  await expect(page.locator('.sr-bonus[data-prime="courge,aubergine"]')).toContainText("+50 %");
  await expect(page.locator('.sr-bonus[data-event="vente"]')).toContainText("Vente au marché");
  await expect(page.getByTestId("garden-level")).toContainText("Niv. 3");
  await expect(page.getByTestId("garden-level")).toContainText("Jardinier");
});

test("marche aux graines : le message de selection affiche le prix remise", async ({ page }) => {
  await seedSave(page, { day: 4, unlockedPlots: 6 });
  await page.goto("./");
  await page.getByRole("button", { name: "Continuer la saison" }).click();
  await expect(page.locator('.sr-bonus[data-event="marche"]')).toContainText("Marché aux graines");
  const laitue = page.locator('button[data-seed="laitue"]');
  await expect(laitue).toHaveAttribute("aria-label", /graine 1 pièces/);
  await laitue.click();
  await expect(page.getByRole("status")).toContainText("(1 pièces)");
});

test("animaux : presents selon le jour et la meteo", async ({ page }) => {
  await seedSave(page, { day: 6, weather: "pluie" });
  await page.goto("./");
  await page.getByRole("button", { name: "Continuer la saison" }).click();
  await expect(page.locator('[data-animal="chat"]')).toHaveCount(1);
  await expect(page.locator('[data-animal="escargot"]')).toHaveCount(1);
  await expect(page.locator('[data-animal="oiseau"]')).toHaveCount(0);
  await page.locator('[data-animal="chat"]').click();
  await expect(page.getByRole("status")).toContainText("ronronne");
  await expect(page.locator('[data-animal="chat"]')).toHaveAttribute("data-mood", "heureux");
  await expect(page.locator('[data-animal="chat"]')).toHaveAccessibleName("Caresser le chat");
  await page.setViewportSize({ width: 320, height: 568 });
  const overlap = await page.evaluate(() => {
    const animals = [...document.querySelectorAll<HTMLElement>("[data-animal]")];
    const plots = [...document.querySelectorAll<HTMLElement>("button[data-plot-index]")];
    return animals.some((animal) => {
      const a = animal.getBoundingClientRect();
      return plots.some((plot) => {
        const b = plot.getBoundingClientRect();
        return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
      });
    });
  });
  expect(overlap).toBe(false);
});

test("recolte doree : la septieme recolte affiche un bonus", async ({ page }) => {
  await seedSave(page, {
    day: 6,
    coins: 40,
    totalHarvested: 6,
    harvests: { radis: 6 },
    plots: [{ crop: "radis", growth: 3, watered: false }, ...Array.from({ length: 7 }, () => null)],
  });
  await page.goto("./");
  await page.getByRole("button", { name: "Continuer la saison" }).click();
  const coins = page.locator('[data-testid="coins"]');
  const before = Number(await coins.innerText());
  await expect(page.getByTestId("golden-progress")).toContainText("6/7");
  await page.locator('button[data-plot-index="0"]').click();
  await expect(page.getByRole("status").filter({ hasText: "pièces dorées" })).toBeVisible();
  expect(Number(await coins.innerText())).toBeGreaterThan(before);
  await expect(page.getByTestId("golden-progress")).toContainText("0/7");
});

test("journal : chaque nuit s inscrit dans le carnet", async ({ page }) => {
  await page.goto("./");
  await page.getByRole("button", { name: "Commencer la saison" }).click();
  await page.locator('button[data-plot-index="0"]').click();
  await page.locator('button[data-plot-index="0"]').click();
  await page.getByRole("button", { name: "Dormir" }).click();
  await page.getByRole("button", { name: "Carnet" }).click();
  const entry = page.locator('[data-journal="1"]');
  await expect(entry).toBeVisible();
  await expect(entry).toContainText("Jour 1");
  await expect(entry).toContainText("1 pousse");
});

test("journal : tout l historique de trente jours est liste dans le carnet", async ({ page }) => {
  await seedSave(page, {
    day: 13,
    journal: Array.from({ length: 12 }, (_, index) => ({
      day: index + 1,
      weather: index % 2 === 0 ? "soleil" : "pluie",
      grown: 1,
      harvested: index % 3,
    })),
  });
  await page.goto("./");
  await page.getByRole("button", { name: "Continuer la saison" }).click();
  await page.getByRole("button", { name: /Carnet/ }).click();
  await expect(page.locator(".sr-journal li")).toHaveCount(12);
  await expect(page.locator('[data-journal="1"]')).toHaveCount(1);
  await expect(page.locator('[data-journal="12"]')).toHaveCount(1);
  const scrollable = await page.locator(".sr-journal").evaluate((element) => getComputedStyle(element).overflowY);
  expect(scrollable).toBe("auto");
});

test("mode detente : masque objectif et quetes, persiste", async ({ page }) => {
  await page.goto("./");
  const toggle = page.getByRole("button", { name: "Mode détente" });
  await expect(toggle).toHaveAttribute("aria-pressed", "false");
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Commencer la saison" }).click();
  await expect(page.locator(".sr-objective")).toHaveCount(0);
  await expect(page.locator(".sr-quests")).toHaveCount(0);
  await page.locator('button[data-plot-index="0"]').click();
  await page.reload();
  await page.getByRole("button", { name: "Continuer la saison" }).click();
  await expect(page.locator(".sr-objective")).toHaveCount(0);
  await page.getByRole("button", { name: "Menu" }).click();
  await page.getByRole("button", { name: "Mode détente" }).click();
  await page.getByRole("button", { name: "Continuer la saison" }).click();
  await expect(page.locator(".sr-objective")).toBeVisible();
  await expect(page.locator(".sr-quests")).toBeVisible();
});

test("nouveaux legumes : concombre et aubergine illustres", async ({ page }) => {
  await seedSave(page, {
    totalHarvested: 8,
    coins: 100,
    plots: [
      { crop: "concombre", growth: 3, watered: false },
      { crop: "aubergine", growth: 6, watered: false },
      ...Array.from({ length: 6 }, () => null),
    ],
  });
  await page.goto("./");
  await page.getByRole("button", { name: "Continuer la saison" }).click();
  const cucumber = page.locator('button[data-plot-index="0"]');
  await expect(cucumber).toHaveAttribute("data-crop", "concombre");
  await expect(cucumber).toHaveAttribute("data-ready", "true");
  expect(await cucumber.locator(".sr-crop-icon path").count()).toBeGreaterThan(0);
  const eggplant = page.locator('button[data-plot-index="1"]');
  await expect(eggplant).toHaveAttribute("data-crop", "aubergine");
  expect(await eggplant.locator(".sr-crop-icon path").count()).toBeGreaterThan(0);
  await page.getByRole("button", { name: "Carnet" }).click();
  await expect(page.locator('[data-recipe="gaspacho"]')).toBeVisible();
  await expect(page.locator('[data-recipe="moussaka"]')).toBeVisible();
});

test("mobile 390 x 844 : pas de debordement horizontal", async ({ browser }) => {
  const context = await browser.newContext({
    baseURL: test.info().project.use.baseURL,
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
    deviceScaleFactor: 2,
  });
  const page = await context.newPage();
  await page.goto("./");
  await page.getByRole("button", { name: "Commencer la saison" }).tap();
  const layout = await page.evaluate(() => ({
    scroll: document.documentElement.scrollWidth,
    inner: window.innerWidth,
  }));
  expect(layout.scroll).toBeLessThanOrEqual(layout.inner + 1);
  await context.close();
});

test("mobile 320 x 568 : pas de debordement horizontal", async ({ browser }) => {
  const context = await browser.newContext({
    baseURL: test.info().project.use.baseURL,
    viewport: { width: 320, height: 568 },
    hasTouch: true,
    isMobile: true,
    deviceScaleFactor: 2,
  });
  const page = await context.newPage();
  const tracker = await trackErrors(page);
  await page.goto("./");
  const menu = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, inner: window.innerWidth }));
  expect(menu.scroll).toBeLessThanOrEqual(menu.inner + 1);
  await page.getByRole("button", { name: "Commencer la saison" }).tap();
  const game = await page.evaluate(() => {
    const plot = document.querySelector<HTMLButtonElement>('button[data-plot-index="0"]')!;
    const box = plot.getBoundingClientRect();
    return { scroll: document.documentElement.scrollWidth, inner: window.innerWidth, plotWidth: box.width, plotHeight: box.height };
  });
  expect(game.scroll).toBeLessThanOrEqual(game.inner + 1);
  expect(game.plotWidth).toBeGreaterThanOrEqual(44);
  expect(game.plotHeight).toBeGreaterThanOrEqual(44);
  await page.locator('button[data-plot-index="0"]').tap();
  await expect(page.locator('button[data-plot-index="0"]')).toHaveAttribute("data-crop", "radis");
  await page.getByRole("button", { name: "Dormir" }).tap();
  await expect(page.locator(".sr-title p")).toContainText("Jour 2");
  expect(tracker.errors).toEqual([]);
  expect(tracker.external).toEqual([]);
  await context.close();
});
