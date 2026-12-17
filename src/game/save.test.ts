import { describe, expect, it } from "vitest";
import { BASE_PLOTS, MAX_PLOTS, emptyToday } from "./garden";
import { SAVE_KEY, defaultSave, loadSave, normalizeSave, persistSave } from "./save";

function memoryStorage(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial));
  return {
    data,
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => {
      data.set(key, value);
    },
  };
}

describe("sauvegarde de La Saison des Radis", () => {
  it("charge une saison neuve sans sauvegarde", () => {
    expect(loadSave(memoryStorage())).toEqual(defaultSave());
  });

  it("ignore une sauvegarde corrompue ou d une autre version", () => {
    expect(loadSave(memoryStorage({ [SAVE_KEY]: "{broken" }))).toEqual(defaultSave());
    expect(normalizeSave(null)).toEqual(defaultSave());
    expect(normalizeSave({ version: 3, garden: {} })).toEqual(defaultSave());
    expect(normalizeSave({ version: 2, soundEnabled: "oui", garden: "oups" }).soundEnabled).toBe(true);
  });

  it("migre une sauvegarde v1 vers la v2 sans perdre la saison", () => {
    const migrated = normalizeSave({
      version: 1,
      soundEnabled: false,
      garden: {
        day: 3,
        coins: 12,
        waterLeft: 1,
        weather: "soleil",
        seed: 42,
        plots: [
          { crop: "radis", growth: 1, watered: true },
          null,
          null,
          null,
          null,
          null,
        ],
        harvests: { radis: 1 },
        totalHarvested: 1,
      },
    });
    expect(migrated.version).toBe(2);
    expect(migrated.soundEnabled).toBe(false);
    expect(migrated.garden.day).toBe(3);
    expect(migrated.garden.coins).toBe(12);
    expect(migrated.garden.plots[0]).toEqual({ crop: "radis", growth: 1, watered: true });
    expect(migrated.garden.plots).toHaveLength(MAX_PLOTS);
    expect(migrated.garden.unlockedPlots).toBe(BASE_PLOTS);
    expect(migrated.garden.recipes).toEqual([]);
  });

  it("borne les parcelles ouvertes et filtre les recettes inconnues", () => {
    const save = normalizeSave({
      version: 2,
      soundEnabled: true,
      garden: { unlockedPlots: 99, recipes: ["salade", "inconnue", "salade", 42] },
    });
    expect(save.garden.unlockedPlots).toBe(MAX_PLOTS);
    expect(save.garden.recipes).toEqual(["salade"]);
    expect(normalizeSave({ version: 2, garden: { unlockedPlots: -3 } }).garden.unlockedPlots).toBe(BASE_PLOTS);
  });

  it("rend les parcelles gagnees par une recette deja preparee", () => {
    const save = normalizeSave({ version: 2, garden: { unlockedPlots: 6, recipes: ["soupe", "panier"] } });
    expect(save.garden.unlockedPlots).toBe(MAX_PLOTS);
    const partial = normalizeSave({ version: 2, garden: { unlockedPlots: 6, recipes: ["soupe"] } });
    expect(partial.garden.unlockedPlots).toBe(BASE_PLOTS + 1);
  });

  it("normalise les compteurs du jour et les quetes reclamees", () => {
    const save = normalizeSave({
      version: 2,
      garden: { today: { harvested: 2.8, watered: -1, planted: "x", cooked: 1, claimed: ["planter", "inconnue", "planter"] } },
    });
    expect(save.garden.today).toEqual({ harvested: 2, watered: 0, planted: 0, cooked: 1, claimed: ["planter"] });
    expect(normalizeSave({ version: 2, garden: {} }).garden.today).toEqual(emptyToday());
  });

  it("normalise le journal de saison et le mode detente", () => {
    const save = normalizeSave({
      version: 2,
      relaxed: "oui",
      garden: {
        journal: [
          { day: 2, weather: "pluie", grown: 1, harvested: 3 },
          { day: "x" },
          { day: 1, weather: "neige", grown: -2 },
        ],
      },
    });
    expect(save.relaxed).toBe(false);
    expect(save.garden.journal).toEqual([
      { day: 2, weather: "pluie", grown: 1, harvested: 3 },
      { day: 1, weather: "soleil", grown: 0, harvested: 0 },
    ]);
    expect(normalizeSave({ version: 2, relaxed: true, garden: {} }).relaxed).toBe(true);
    expect(normalizeSave({ version: 2, garden: {} }).garden.journal).toEqual([]);
  });

  it("borne les valeurs absurdes sans casser la saison", () => {
    const save = normalizeSave({
      version: 1,
      soundEnabled: false,
      garden: {
        day: -5,
        coins: -20,
        waterLeft: 99,
        weather: "neige",
        seed: 0,
        plots: [
          { crop: "radis", growth: 99, watered: 1 },
          { crop: "inconnu", growth: 2 },
          null,
        ],
        harvests: { radis: 3.9, carotte: -2 },
        totalHarvested: 4,
      },
    });
    expect(save.soundEnabled).toBe(false);
    expect(save.garden.day).toBe(1);
    expect(save.garden.coins).toBe(10);
    expect(save.garden.waterLeft).toBe(3);
    expect(save.garden.weather).toBe("soleil");
    expect(save.garden.seed).toBe(20261215);
    expect(save.garden.plots).toHaveLength(MAX_PLOTS);
    expect(save.garden.plots[0]).toEqual({ crop: "radis", growth: 2, watered: true });
    expect(save.garden.plots[1]).toBeNull();
    expect(save.garden.harvests.radis).toBe(3);
    expect(save.garden.harvests.carotte).toBe(0);
    expect(save.garden.totalHarvested).toBe(4);
  });

  it("persiste et resiste a un stockage qui leve", () => {
    const storage = memoryStorage();
    const data = defaultSave();
    data.garden.day = 4;
    data.garden.coins = 22;
    persistSave(data, storage);
    expect(loadSave(storage).garden.day).toBe(4);
    expect(loadSave(storage).garden.coins).toBe(22);
    const broken = {
      getItem: () => {
        throw new Error("non");
      },
      setItem: () => {
        throw new Error("non");
      },
    };
    expect(loadSave(broken)).toEqual(defaultSave());
    expect(() => persistSave(data, broken)).not.toThrow();
  });
});
