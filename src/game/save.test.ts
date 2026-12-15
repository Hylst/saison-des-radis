import { describe, expect, it } from "vitest";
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
    expect(normalizeSave({ version: 2, garden: {} })).toEqual(defaultSave());
    expect(normalizeSave({ version: 1, soundEnabled: "oui", garden: "oups" }).soundEnabled).toBe(true);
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
    expect(save.garden.plots).toHaveLength(6);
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
