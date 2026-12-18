import { describe, expect, it } from "vitest";
import {
  BASE_PLOTS,
  CROPS,
  CROP_ORDER,
  DEFAULT_SEED,
  GOLDEN_EVERY,
  MAX_PLOTS,
  QUESTS,
  RECIPES,
  SEASONS,
  SEASON_GOAL,
  START_COINS,
  TROPHIES,
  WATER_PER_DAY,
  buyUpgrade,
  claimQuest,
  cookRecipe,
  createGarden,
  dailyQuestIds,
  emptyToday,
  eventForDay,
  gardenAnimals,
  gardenLevel,
  goalReached,
  goldenProgress,
  hasProgress,
  harvestAt,
  isCropUnlocked,
  isReady,
  nextLockedCrop,
  objectiveText,
  pieces,
  plantAt,
  questList,
  recipeProgress,
  seasonForDay,
  seasonPrime,
  seedCostFor,
  sellPriceFor,
  sleepDay,
  trophyList,
  waterAll,
  waterAt,
  waterCapacity,
  weatherForDay,
  type CropId,
  type EventId,
} from "./garden";

describe("potager de La Saison des Radis", () => {
  it("demarre avec six parcelles ouvertes sur huit, dix pieces et un arrosoir plein", () => {
    const garden = createGarden();
    expect(garden.day).toBe(1);
    expect(garden.coins).toBe(START_COINS);
    expect(garden.waterLeft).toBe(WATER_PER_DAY);
    expect(garden.weather).toBe("soleil");
    expect(garden.plots).toHaveLength(MAX_PLOTS);
    expect(garden.unlockedPlots).toBe(BASE_PLOTS);
    expect(garden.recipes).toEqual([]);
    expect(garden.plots.every((plot) => plot === null)).toBe(true);
    expect(hasProgress(garden)).toBe(false);
    expect(isCropUnlocked("radis", 0)).toBe(true);
    expect(isCropUnlocked("carotte", 0)).toBe(false);
    expect(nextLockedCrop(0)?.id).toBe("carotte");
    expect(plantAt(garden, BASE_PLOTS, "radis").ok).toBe(false);
  });

  it("plante, arrose, dort et recolte un radis en deux jours", () => {
    let garden = createGarden();
    const planted = plantAt(garden, 0, "radis");
    expect(planted.ok).toBe(true);
    garden = planted.state;
    expect(garden.coins).toBe(START_COINS - CROPS.radis.seedCost);
    expect(garden.plots[0]).toEqual({ crop: "radis", growth: 0, watered: false });
    expect(hasProgress(garden)).toBe(true);

    const noWater = sleepDay(garden);
    expect(noWater.state.plots[0]?.growth).toBe(0);

    const watered = waterAt(garden, 0);
    expect(watered.ok).toBe(true);
    garden = watered.state;
    expect(garden.waterLeft).toBe(WATER_PER_DAY - 1);
    expect(garden.plots[0]?.watered).toBe(true);
    expect(waterAt(garden, 0).ok).toBe(false);

    garden = sleepDay(garden).state;
    expect(garden.day).toBe(2);
    expect(garden.weather).toBe("soleil");
    expect(garden.waterLeft).toBe(WATER_PER_DAY);
    expect(garden.plots[0]?.growth).toBe(1);
    expect(garden.plots[0]?.watered).toBe(false);

    garden = waterAt(garden, 0).state;
    garden = sleepDay(garden).state;
    const plot = garden.plots[0]!;
    expect(isReady(plot)).toBe(true);
    expect(waterAt(garden, 0).ok).toBe(false);

    const harvested = harvestAt(garden, 0);
    expect(harvested.ok).toBe(true);
    expect(harvested.state.coins).toBe(garden.coins + sellPriceFor(garden, "radis"));
    expect(harvested.state.totalHarvested).toBe(1);
    expect(harvested.state.harvests.radis).toBe(1);
    expect(harvested.state.plots[0]).toBeNull();
  });

  it("refuse une graine trop chere, une parcelle occupee ou une recolte prematuree", () => {
    const garden = createGarden();
    const poor = { ...garden, coins: 0 };
    expect(plantAt(poor, 0, "radis").ok).toBe(false);
    const planted = plantAt(garden, 0, "radis").state;
    expect(plantAt(planted, 0, "laitue").ok).toBe(false);
    expect(harvestAt(planted, 0).ok).toBe(false);
    expect(plantAt(garden, 0, "courge").ok).toBe(false);
    expect(waterAt(garden, 3).ok).toBe(false);
    expect(harvestAt(garden, 3).ok).toBe(false);
    expect(plantAt(garden, 99, "radis").ok).toBe(false);
  });

  it("vide l arrosoir au troisieme arrosage puis le remplit en dormant", () => {
    let garden = createGarden();
    garden = { ...garden, plots: garden.plots.map(() => ({ crop: "radis", growth: 0, watered: false })) };
    garden = waterAt(garden, 0).state;
    garden = waterAt(garden, 1).state;
    garden = waterAt(garden, 2).state;
    expect(garden.waterLeft).toBe(0);
    expect(waterAt(garden, 3).state.waterLeft).toBe(0);
    expect(waterAt(garden, 3).ok).toBe(false);
    garden = sleepDay(garden).state;
    expect(garden.waterLeft).toBe(WATER_PER_DAY);
  });

  it("arrose toutes les parcelles assoiffees dans la limite de l arrosoir", () => {
    let garden = createGarden();
    garden = {
      ...garden,
      plots: garden.plots.map((_, index) => (index < 4 ? { crop: "radis" as const, growth: 0, watered: false } : null)),
    };
    const before = garden.waterLeft;
    expect(before).toBe(3);
    const once = waterAll(garden);
    expect(once.ok).toBe(true);
    expect(once.state.waterLeft).toBe(0);
    expect(once.state.plots.filter((plot) => plot?.watered).length).toBe(3);
    expect(once.message).toBe("3 parcelles arrosées, l'arrosoir est vide : 1 attend demain.");
    expect(waterAll(once.state).ok).toBe(false);
    expect(waterAll(createGarden()).ok).toBe(false);
  });

  it("ignore les parcelles pretes a recolter et les parcelles deja arrosees", () => {
    let garden = createGarden();
    garden = {
      ...garden,
      plots: garden.plots.map((_, index) => {
        if (index === 0) return { crop: "radis" as const, growth: 3, watered: true };
        if (index === 1) return { crop: "radis" as const, growth: 1, watered: true };
        if (index === 2) return { crop: "radis" as const, growth: 0, watered: false };
        return null;
      }),
    };
    const res = waterAll(garden);
    expect(res.ok).toBe(true);
    expect(res.message).toBe("1 parcelle arrosée.");
    expect(res.state.waterLeft).toBe(garden.waterLeft - 1);
    expect(res.state.plots[0]?.watered).toBe(true);
    expect(res.state.plots[2]?.watered).toBe(true);
  });

  it("fait pousser seulement les parcelles arrosees et la pluie arrose le nouveau jour", () => {
    let rainDay = 3;
    while (weatherForDay(rainDay, DEFAULT_SEED) !== "pluie" && rainDay < 40) rainDay += 1;
    expect(rainDay).toBeLessThan(40);
    const garden = createGarden();
    const prepared = {
      ...garden,
      day: rainDay - 1,
      plots: [
        { crop: "radis" as const, growth: 0, watered: true },
        { crop: "laitue" as const, growth: 0, watered: false },
        null,
        null,
        null,
        null,
      ],
    };
    const slept = sleepDay(prepared).state;
    expect(slept.day).toBe(rainDay);
    expect(slept.weather).toBe("pluie");
    expect(slept.plots[0]?.growth).toBe(1);
    expect(slept.plots[1]?.growth).toBe(0);
    expect(slept.plots[0]?.watered).toBe(true);
    expect(slept.plots[1]?.watered).toBe(true);
    expect(slept.plots[2]).toBeNull();
  });

  it("resume la nuit : pousses, meteo et arrosoir rempli", () => {
    const garden = createGarden();
    const twoGrowing = {
      ...garden,
      plots: garden.plots.map((_, index) =>
        index < 2 ? { crop: "radis" as const, growth: 0, watered: true } : null,
      ),
    };
    const sunNight = sleepDay(twoGrowing);
    expect(sunNight.message).toBe("Jour 2 : 2 légumes ont poussé, grand soleil, l'arrosoir est rempli.");

    let rainDay = 3;
    while (weatherForDay(rainDay, DEFAULT_SEED) !== "pluie" && rainDay < 40) rainDay += 1;
    const oneGrowing = {
      ...garden,
      day: rainDay - 1,
      plots: [{ crop: "laitue" as const, growth: 0, watered: true }, null, null, null, null, null],
    };
    const rainNight = sleepDay(oneGrowing);
    expect(rainNight.message).toBe(`Jour ${rainDay} : 1 légume a poussé, la pluie arrose le potager, l'arrosoir est rempli.`);

    expect(sleepDay(garden).message).toBe("Jour 2 : grand soleil, l'arrosoir est rempli.");
  });

  it("prepare une recette quand les ingredients sont la, une seule fois", () => {
    let garden = createGarden();
    garden = { ...garden, harvests: { ...garden.harvests, radis: 2, laitue: 1 } };
    const salade = RECIPES.find((recipe) => recipe.id === "salade")!;
    const progress = recipeProgress(garden, salade);
    expect(progress.ready).toBe(true);
    expect(progress.done).toBe(false);
    expect(progress.parts).toEqual([
      { crop: "radis", have: 2, need: 2 },
      { crop: "laitue", have: 1, need: 1 },
    ]);
    const cooked = cookRecipe(garden, "salade");
    expect(cooked.ok).toBe(true);
    expect(cooked.message).toContain(salade.name);
    expect(cooked.state.coins).toBe(START_COINS + salade.coins);
    expect(cooked.state.recipes).toEqual(["salade"]);
    expect(recipeProgress(cooked.state, salade).done).toBe(true);
    const again = cookRecipe(cooked.state, "salade");
    expect(again.ok).toBe(false);
    expect(again.state).toBe(cooked.state);
  });

  it("refuse une recette incomplete ou inconnue", () => {
    const garden = createGarden();
    const salade = RECIPES.find((recipe) => recipe.id === "salade")!;
    expect(recipeProgress(garden, salade).ready).toBe(false);
    const result = cookRecipe(garden, "salade");
    expect(result.ok).toBe(false);
    expect(result.state).toBe(garden);
    expect(cookRecipe(garden, "inconnue" as never).ok).toBe(false);
  });

  it("la soupe de carottes ouvre la septieme parcelle", () => {
    let garden = createGarden();
    garden = { ...garden, harvests: { ...garden.harvests, carotte: 2, laitue: 1 } };
    const cooked = cookRecipe(garden, "soupe");
    expect(cooked.ok).toBe(true);
    expect(cooked.state.unlockedPlots).toBe(BASE_PLOTS + 1);
    expect(plantAt(cooked.state, BASE_PLOTS, "radis").ok).toBe(true);
    expect(plantAt(cooked.state, MAX_PLOTS - 1, "radis").ok).toBe(false);
  });

  it("le panier garni ouvre la huitieme et derniere parcelle", () => {
    const garden = createGarden();
    let full = { ...garden, harvests: { ...garden.harvests, radis: 2, laitue: 2, carotte: 2, tomate: 2, courge: 2 } };
    full = cookRecipe(full, "soupe").state;
    expect(full.unlockedPlots).toBe(BASE_PLOTS + 1);
    const cooked = cookRecipe(full, "panier");
    expect(cooked.ok).toBe(true);
    expect(cooked.state.unlockedPlots).toBe(MAX_PLOTS);
    expect(plantAt(cooked.state, MAX_PLOTS - 1, "radis").ok).toBe(true);
  });

  it("debloque le poireau apres dix recoltes et le fait pousser en sept jours", () => {
    let garden = createGarden();
    expect(isCropUnlocked("poireau", 9)).toBe(false);
    expect(isCropUnlocked("poireau", 10)).toBe(true);
    garden = { ...garden, coins: 50, totalHarvested: 10 };
    const planted = plantAt(garden, 0, "poireau");
    expect(planted.ok).toBe(true);
    expect(planted.state.plots[0]).toEqual({ crop: "poireau", growth: 0, watered: false });
    let loop = planted.state;
    for (let day = 0; day < 7; day += 1) {
      loop = waterAt(loop, 0).state;
      loop = sleepDay(loop).state;
    }
    expect(isReady(loop.plots[0]!)).toBe(true);
    expect(CROP_ORDER).toHaveLength(8);
  });

  it("accorde articles et participes passes au genre de chaque legume", () => {
    const objectiveSteps: Array<[number, string]> = [
      [0, "débloquer la carotte"],
      [2, "débloquer la tomate"],
      [4, "débloquer le concombre"],
      [5, "débloquer la courge"],
      [6, "débloquer l'aubergine"],
      [8, "débloquer le poireau"],
    ];
    for (const [total, expected] of objectiveSteps) {
      expect(objectiveText({ ...createGarden(), totalHarvested: total })).toContain(expected);
    }
    const articles: Record<string, string> = {
      radis: "Le radis",
      laitue: "La laitue",
      carotte: "La carotte",
      tomate: "La tomate",
      courge: "La courge",
      poireau: "Le poireau",
      concombre: "Le concombre",
      aubergine: "L'aubergine",
    };
    const feminines = new Set(["laitue", "carotte", "tomate", "courge", "aubergine"]);
    for (const crop of CROP_ORDER) {
      const fem = feminines.has(crop);
      const base = { ...createGarden(), coins: 99, totalHarvested: 10, waterLeft: 9 };
      const planted = plantAt(base, 0, crop);
      expect(planted.ok).toBe(true);
      expect(planted.message).toContain(`${articles[crop]} est ${fem ? "plantée" : "planté"}`);
      const watered = waterAt(planted.state, 0);
      expect(watered.ok).toBe(true);
      expect(watered.message).toContain(`${articles[crop]} est ${fem ? "arrosée" : "arrosé"}`);
      expect(watered.message).toContain(fem ? "elle poussera cette nuit" : "il poussera cette nuit");
      const readyGarden = {
        ...createGarden(),
        plots: createGarden().plots.map((_, index) =>
          index === 0 ? { crop, growth: CROPS[crop].days, watered: false } : null,
        ),
      };
      const refused = waterAt(readyGarden, 0);
      expect(refused.ok).toBe(false);
      expect(refused.message).toContain(
        `${articles[crop]} est ${fem ? "prête" : "prêt"} à être ${fem ? "récoltée" : "récolté"}`,
      );
      const harvested = harvestAt(readyGarden, 0);
      expect(harvested.ok).toBe(true);
      expect(harvested.message).toContain(`${CROPS[crop].name} ${fem ? "vendue" : "vendu"}`);
    }
    const unlockExpectations: Array<[CropId, string]> = [
      ["carotte", "Carotte débloquée !"],
      ["tomate", "Tomate débloquée !"],
      ["concombre", "Concombre débloqué !"],
      ["courge", "Courge débloquée !"],
      ["aubergine", "Aubergine débloquée !"],
      ["poireau", "Poireau débloqué !"],
    ];
    for (const [crop, expected] of unlockExpectations) {
      const garden = {
        ...createGarden(),
        totalHarvested: CROPS[crop].unlockAt - 1,
        plots: createGarden().plots.map((_, index) =>
          index === 0 ? { crop, growth: CROPS[crop].days, watered: false } : null,
        ),
      };
      const res = harvestAt(garden, 0);
      expect(res.ok).toBe(true);
      expect(res.message).toContain(expected);
    }
  });

  it("accorde articles et participes des recettes a leur genre", () => {
    const feminines = new Set(["salade", "soupe", "ratatouille", "tarte", "moussaka"]);
    for (const recipe of RECIPES) {
      const fem = feminines.has(recipe.id);
      const base = createGarden();
      const missing = cookRecipe(base, recipe.id);
      expect(missing.ok).toBe(false);
      expect(missing.message).toBe(`Il manque des ingrédients pour ${fem ? "la" : "le"} ${recipe.name.toLowerCase()}.`);
      const harvests = { ...base.harvests };
      for (const crop of Object.keys(recipe.needs) as CropId[]) {
        harvests[crop] = recipe.needs[crop] ?? 0;
      }
      const cooked = cookRecipe({ ...base, harvests }, recipe.id);
      expect(cooked.ok).toBe(true);
      expect(cooked.message.startsWith(`${recipe.name} ${fem ? "préparée" : "préparé"} :`)).toBe(true);
      const again = cookRecipe(cooked.state, recipe.id);
      expect(again.ok).toBe(false);
      expect(again.message).toBe(`${recipe.name} est déjà ${fem ? "préparée" : "préparé"}.`);
    }
  });

  it("accorde le singulier et le pluriel des pieces", () => {
    expect(pieces(0)).toBe("0 pièce");
    expect(pieces(1)).toBe("1 pièce");
    expect(pieces(6)).toBe("6 pièces");
    const market = { ...createGarden(), day: 4 };
    expect(seedCostFor(market, "laitue")).toBe(1);
  });

  it("accorde le singulier et le pluriel des pieces manquantes", () => {
    const almost = { ...createGarden(), coins: 1 };
    const seed = plantAt(almost, 0, "laitue");
    expect(seed.ok).toBe(false);
    expect(seed.message).toBe("Il manque 1 pièce pour acheter une graine de laitue.");
    const empty = { ...createGarden(), coins: 0 };
    const can = buyUpgrade(empty, "can");
    expect(can.ok).toBe(false);
    expect(can.message).toBe("Il manque 20 pièces pour améliorer l'arrosoir.");
    const nearly = { ...createGarden(), coins: 19 };
    const canOne = buyUpgrade(nearly, "can");
    expect(canOne.ok).toBe(false);
    expect(canOne.message).toBe("Il manque 1 pièce pour améliorer l'arrosoir.");
  });

  it("decrit l objectif : prochaine graine, grande recolte, saison accomplie", () => {
    expect(objectiveText(createGarden())).toContain("2 récoltes pour débloquer la carotte");
    const allSeeds = { ...createGarden(), totalHarvested: SEASON_GOAL - 2 };
    expect(objectiveText(allSeeds)).toContain(`Grande récolte (${SEASON_GOAL - 2}/${SEASON_GOAL})`);
    expect(goalReached(allSeeds)).toBe(false);
    const finished = { ...createGarden(), totalHarvested: SEASON_GOAL };
    expect(goalReached(finished)).toBe(true);
    expect(objectiveText(finished)).toBe("Grande récolte atteinte : le potager est à vous.");
  });

  it("gagne les trophees au fil de la saison", () => {
    expect(TROPHIES).toHaveLength(8);
    const fresh = trophyList(createGarden());
    expect(fresh.every((trophy) => !trophy.earned)).toBe(true);
    const oneHarvest = { ...createGarden(), totalHarvested: 1 };
    expect(trophyList(oneHarvest).find((trophy) => trophy.id === "premiere-recolte")?.earned).toBe(true);
    const complete = {
      ...createGarden(),
      totalHarvested: SEASON_GOAL,
      day: 31,
      unlockedPlots: MAX_PLOTS,
      recipes: RECIPES.map((recipe) => recipe.id),
      harvests: { radis: 1, laitue: 1, carotte: 1, tomate: 1, courge: 1, poireau: 1, concombre: 1, aubergine: 1 },
    };
    expect(trophyList(complete).every((trophy) => trophy.earned)).toBe(true);
    const missingLeek = { ...complete, harvests: { ...complete.harvests, poireau: 0 } };
    expect(trophyList(missingLeek).find((trophy) => trophy.id === "collection")?.earned).toBe(false);
  });

  it("achete des gouttes d arrosoir supplementaires", () => {
    let garden = createGarden();
    expect(waterCapacity(garden)).toBe(WATER_PER_DAY);
    expect(buyUpgrade({ ...garden, coins: 5 }, "can").ok).toBe(false);
    garden = { ...garden, coins: 100 };
    const bought = buyUpgrade(garden, "can");
    expect(bought.ok).toBe(true);
    expect(waterCapacity(bought.state)).toBe(WATER_PER_DAY + 1);
    expect(bought.state.coins).toBe(80);
    garden = sleepDay(bought.state).state;
    expect(garden.waterLeft).toBe(WATER_PER_DAY + 1);
    let maxed = { ...bought.state, coins: 1000 };
    maxed = buyUpgrade(maxed, "can").state;
    maxed = buyUpgrade(maxed, "can").state;
    expect(maxed.upgrades.can).toBe(3);
    expect(buyUpgrade(maxed, "can").ok).toBe(false);
  });

  it("debloque la carotte apres deux recoltes", () => {
    let garden = createGarden();
    for (let harvestCount = 0; harvestCount < 2; harvestCount += 1) {
      garden = plantAt(garden, 0, "radis").state;
      garden = waterAt(garden, 0).state;
      garden = sleepDay(garden).state;
      garden = waterAt(garden, 0).state;
      garden = sleepDay(garden).state;
      const result = harvestAt(garden, 0);
      expect(result.ok).toBe(true);
      garden = result.state;
    }
    expect(garden.totalHarvested).toBe(2);
    expect(isCropUnlocked("carotte", garden.totalHarvested)).toBe(true);
    expect(isCropUnlocked("tomate", garden.totalHarvested)).toBe(false);
    expect(CROP_ORDER).toHaveLength(8);
    expect(plantAt(garden, 0, "carotte").ok).toBe(true);
  });

  it("fait tourner les quatre saisons tous les huit jours", () => {
    expect(SEASONS).toEqual(["printemps", "ete", "automne", "hiver"]);
    expect(seasonForDay(1)).toBe("printemps");
    expect(seasonForDay(8)).toBe("printemps");
    expect(seasonForDay(9)).toBe("ete");
    expect(seasonForDay(16)).toBe("ete");
    expect(seasonForDay(17)).toBe("automne");
    expect(seasonForDay(24)).toBe("automne");
    expect(seasonForDay(25)).toBe("hiver");
    expect(seasonForDay(32)).toBe("hiver");
    expect(seasonForDay(33)).toBe("printemps");
  });

  it("propose deux quetes du jour, deterministes, et les remet a zero en dormant", () => {
    let garden = createGarden();
    const first = questList(garden);
    expect(first).toHaveLength(2);
    expect(new Set(first.map((quest) => quest.id)).size).toBe(2);
    expect(questList(createGarden()).map((quest) => quest.id)).toEqual(first.map((quest) => quest.id));
    expect(garden.today).toEqual(emptyToday());
    garden = plantAt(garden, 0, "radis").state;
    expect(garden.today.planted).toBe(1);
    garden = sleepDay(garden).state;
    expect(garden.today).toEqual(emptyToday());
  });

  it("valide une quete terminee puis la paie une seule fois", () => {
    const garden = createGarden();
    const id = dailyQuestIds(garden)[0];
    const def = QUESTS[id];
    const counter = { recolter: "harvested", arroser: "watered", planter: "planted", cuisiner: "cooked" } as const;
    expect(questList(garden).find((quest) => quest.id === id)?.done).toBe(false);
    expect(claimQuest(garden, id).ok).toBe(false);
    const filled = { ...garden, today: { ...garden.today, [counter[id]]: def.target } };
    const quest = questList(filled).find((entry) => entry.id === id)!;
    expect(quest.done).toBe(true);
    const claimed = claimQuest(filled, id);
    expect(claimed.ok).toBe(true);
    expect(claimed.state.coins).toBe(START_COINS + def.reward);
    expect(claimed.state.today.claimed).toEqual([id]);
    expect(claimQuest(claimed.state, id).ok).toBe(false);
    const other = dailyQuestIds(garden).find((quest) => quest !== id)!;
    expect(claimQuest(filled, other).ok).toBe(false);
  });

  it("compte recoltes et recettes du jour", () => {
    let garden = createGarden();
    garden = {
      ...garden,
      plots: garden.plots.map((_, index) =>
        index === 0 ? { crop: "radis" as const, growth: CROPS.radis.days, watered: false } : null,
      ),
    };
    garden = harvestAt(garden, 0).state;
    expect(garden.today.harvested).toBe(1);
    garden = { ...garden, harvests: { ...garden.harvests, radis: 2, laitue: 1 } };
    garden = cookRecipe(garden, "salade").state;
    expect(garden.today.cooked).toBe(1);
  });

  it("fait vivre les animaux selon la meteo et le potager", () => {
    const fresh = createGarden();
    expect(gardenAnimals(fresh)).toEqual([]);
    expect(gardenAnimals({ ...fresh, day: 5 })).toEqual(["chat"]);
    expect(gardenAnimals({ ...fresh, weather: "pluie" })).toEqual(["escargot"]);
    const ready = {
      ...fresh,
      plots: [{ crop: "radis" as const, growth: CROPS.radis.days, watered: false }, ...fresh.plots.slice(1)],
    };
    expect(gardenAnimals(ready)).toEqual(["oiseau"]);
    expect(gardenAnimals({ ...ready, day: 5, weather: "pluie" })).toEqual(["chat", "oiseau", "escargot"]);
  });

  it("debloque le concombre et l aubergine et cuisine leurs recettes", () => {
    expect(CROP_ORDER).toHaveLength(8);
    expect(isCropUnlocked("concombre", 4)).toBe(false);
    expect(isCropUnlocked("concombre", 5)).toBe(true);
    expect(isCropUnlocked("aubergine", 7)).toBe(false);
    expect(isCropUnlocked("aubergine", 8)).toBe(true);
    let garden = { ...createGarden(), coins: 50, totalHarvested: 8 };
    garden = plantAt(garden, 0, "concombre").state;
    expect(garden.plots[0]?.crop).toBe("concombre");
    const gaspacho = RECIPES.find((recipe) => recipe.id === "gaspacho")!;
    garden = { ...garden, harvests: { ...garden.harvests, concombre: 2, tomate: 1 } };
    const cooked = cookRecipe(garden, "gaspacho");
    expect(cooked.ok).toBe(true);
    expect(cooked.state.coins).toBe(garden.coins + gaspacho.coins);
    const moussakaGarden = { ...cooked.state, harvests: { ...cooked.state.harvests, aubergine: 2, courge: 1, tomate: 1 } };
    expect(cookRecipe(moussakaGarden, "moussaka").ok).toBe(true);
  });

  it("ecrit le journal de chaque nuit et le borne a trente jours", () => {
    let garden = createGarden();
    garden = plantAt(garden, 0, "radis").state;
    garden = waterAt(garden, 0).state;
    garden = sleepDay(garden).state;
    expect(garden.journal).toHaveLength(1);
    expect(garden.journal[0]).toEqual({ day: 1, weather: "soleil", grown: 1, harvested: 0 });
    garden = {
      ...garden,
      plots: garden.plots.map((_, index) =>
        index === 0 ? { crop: "radis" as const, growth: CROPS.radis.days, watered: false } : null,
      ),
    };
    garden = harvestAt(garden, 0).state;
    garden = sleepDay(garden).state;
    expect(garden.journal).toHaveLength(2);
    expect(garden.journal[1]).toMatchObject({ day: 2, harvested: 1 });
    for (let night = 0; night < 30; night += 1) garden = sleepDay(garden).state;
    expect(garden.journal).toHaveLength(30);
    expect(garden.journal[29]?.day).toBe(32);
  });

  it("prime les legumes de saison et ajuste leur prix de vente", () => {
    const spring = createGarden();
    expect(seasonPrime(spring)).toEqual(["radis", "laitue"]);
    expect(sellPriceFor(spring, "radis")).toBe(CROPS.radis.sellPrice + Math.ceil(CROPS.radis.sellPrice * 0.5));
    expect(sellPriceFor(spring, "tomate")).toBe(CROPS.tomate.sellPrice);
    const summer = { ...spring, day: 9 };
    expect(seasonPrime(summer)).toEqual(["tomate", "concombre"]);
    const autumn = { ...spring, day: 17 };
    expect(seasonPrime(autumn)).toEqual(["courge", "aubergine"]);
    const winter = { ...spring, day: 25 };
    expect(seasonPrime(winter)).toEqual(["poireau", "carotte"]);
    const ready = {
      ...spring,
      plots: spring.plots.map((_, index) =>
        index === 0 ? { crop: "radis" as const, growth: CROPS.radis.days, watered: false } : null,
      ),
    };
    expect(harvestAt(ready, 0).state.coins).toBe(START_COINS + sellPriceFor(spring, "radis"));
  });

  it("tire un evenement du jour deterministe et en applique l effet", () => {
    expect(eventForDay(3, DEFAULT_SEED)).toEqual(eventForDay(3, DEFAULT_SEED));
    const findDay = (id: EventId) => {
      let day = 1;
      while (day < 200 && eventForDay(day, DEFAULT_SEED)?.id !== id) day += 1;
      expect(day).toBeLessThan(200);
      return day;
    };
    const market = { ...createGarden(), day: findDay("marche"), coins: 50, totalHarvested: 10 };
    expect(seedCostFor(market, "tomate")).toBe(CROPS.tomate.seedCost - 1);
    expect(plantAt(market, 0, "tomate").state.coins).toBe(50 - seedCostFor(market, "tomate"));
    const fair = { ...createGarden(), day: findDay("fete"), harvests: { ...createGarden().harvests, radis: 2, laitue: 1 } };
    const salade = RECIPES.find((recipe) => recipe.id === "salade")!;
    expect(cookRecipe(fair, "salade").state.coins).toBe(START_COINS + salade.coins + 5);
    const sale = { ...createGarden(), day: findDay("vente") };
    expect(sellPriceFor(sale, "laitue")).toBe(CROPS.laitue.sellPrice + 2 + (seasonPrime(sale).includes("laitue") ? Math.ceil(CROPS.laitue.sellPrice * 0.5) : 0));
  });

  it("dore chaque septieme recolte", () => {
    const base = createGarden();
    const ready = (state: typeof base, crop: "radis" | "laitue") => ({
      ...state,
      plots: state.plots.map((_, index) =>
        index === 0 ? { crop, growth: CROPS[crop].days, watered: false } : null,
      ),
    });
    const sixth = { ...ready(base, "radis"), totalHarvested: 6 };
    const price = sellPriceFor(sixth, "radis");
    const result = harvestAt(sixth, 0);
    expect(result.ok).toBe(true);
    expect(result.golden).toBe(true);
    expect(result.state.coins).toBe(sixth.coins + price + Math.ceil(price * 0.5));
    expect(result.message).toContain("dorée");
    expect(harvestAt(ready(result.state, "laitue"), 0).golden).toBe(false);
  });

  it("calcule la progression vers la recolte doree", () => {
    expect(GOLDEN_EVERY).toBe(7);
    expect(goldenProgress(0)).toEqual({ done: 0, every: 7 });
    expect(goldenProgress(6)).toEqual({ done: 6, every: 7 });
    expect(goldenProgress(7)).toEqual({ done: 0, every: 7 });
    expect(goldenProgress(13)).toEqual({ done: 6, every: 7 });
  });

  it("utilise chaque legume dans au moins une recette", () => {
    for (const crop of CROP_ORDER) {
      expect(RECIPES.some((recipe) => (recipe.needs[crop] ?? 0) > 0), crop).toBe(true);
    }
  });

  it("prepare le veloute de poireaux avec les recoltes cumulees", () => {
    const garden = {
      ...createGarden(),
      harvests: { ...createGarden().harvests, poireau: 2, carotte: 1 },
    };
    const veloute = RECIPES.find((recipe) => recipe.id === "veloute")!;
    expect(recipeProgress(garden, veloute).ready).toBe(true);
    const cooked = cookRecipe(garden, "veloute");
    expect(cooked.ok).toBe(true);
    expect(cooked.state.coins).toBe(garden.coins + veloute.coins);
    expect(cooked.state.recipes).toContain("veloute");
  });

  it("garde un indice de trophee juste quand le carnet de recettes grandit", () => {
    const hint = TROPHIES.find((trophy) => trophy.id === "carnet-plein")!.hint;
    expect(hint).toContain("toutes les recettes");
    expect(hint).not.toMatch(/\b(cinq|six|sept|huit|\d+)\b/);
    expect(RECIPES.length).toBeGreaterThan(5);
  });

  it("donne un niveau au potager selon les recoltes", () => {
    const fresh = gardenLevel(createGarden());
    expect(fresh).toEqual({ level: 1, title: "Apprenti jardinier", next: 5 });
    expect(gardenLevel({ ...createGarden(), totalHarvested: 12 })).toEqual({ level: 3, title: "Jardinier", next: 20 });
    expect(gardenLevel({ ...createGarden(), totalHarvested: 100 })).toEqual({
      level: 7,
      title: "Grand sage des courges",
      next: null,
    });
  });
});
