import {
  BASE_PLOTS,
  CAN_MAX,
  CROPS,
  CROP_ORDER,
  DEFAULT_SEED,
  JOURNAL_MAX,
  MAX_PLOTS,
  RECIPES,
  START_COINS,
  WATER_PER_DAY,
  createGarden,
  isCropId,
  isQuestId,
  isRecipeId,
  weatherForDay,
  type CropId,
  type DayEntry,
  type GardenState,
  type Harvests,
  type Plot,
  type QuestId,
  type RecipeId,
  type Today,
  type Weather,
} from "./garden";

// La cle garde son nom historique pour retrouver les sauvegardes de la v1.
export const SAVE_KEY = "saison-des-radis-v1";

export interface SaveData {
  version: 2;
  soundEnabled: boolean;
  relaxed: boolean;
  garden: GardenState;
}

type StorageLike = Pick<Storage, "getItem" | "setItem">;

export function defaultSave(): SaveData {
  return { version: 2, soundEnabled: true, relaxed: false, garden: createGarden() };
}

function positiveInt(value: unknown, fallback: number, max = 1_000_000): number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0 ? Math.min(max, Math.floor(value)) : fallback;
}

function normalizeHarvests(raw: unknown): Harvests {
  const data = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const result = { radis: 0, laitue: 0, carotte: 0, tomate: 0, courge: 0 } as Harvests;
  for (const id of CROP_ORDER) result[id] = positiveInt(data[id], 0);
  return result;
}

function normalizePlot(raw: unknown): Plot | null {
  if (!raw || typeof raw !== "object") return null;
  const data = raw as Record<string, unknown>;
  if (!isCropId(data.crop)) return null;
  const days = CROPS[data.crop].days;
  const growth = Math.min(days, positiveInt(data.growth, 0));
  return { crop: data.crop, growth, watered: Boolean(data.watered) };
}

function normalizeToday(raw: unknown): Today {
  const data = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const claimed: QuestId[] = Array.isArray(data.claimed) ? [...new Set(data.claimed.filter(isQuestId))] : [];
  return {
    harvested: positiveInt(data.harvested, 0),
    watered: positiveInt(data.watered, 0),
    planted: positiveInt(data.planted, 0),
    cooked: positiveInt(data.cooked, 0),
    claimed,
  };
}

function normalizeJournal(raw: unknown): DayEntry[] {
  if (!Array.isArray(raw)) return [];
  const entries: DayEntry[] = [];
  for (const item of raw.slice(-JOURNAL_MAX)) {
    if (!item || typeof item !== "object") continue;
    const data = item as Record<string, unknown>;
    const day = positiveInt(data.day, 0);
    if (day < 1) continue;
    entries.push({
      day,
      weather: data.weather === "pluie" ? "pluie" : "soleil",
      grown: positiveInt(data.grown, 0),
      harvested: positiveInt(data.harvested, 0),
    });
  }
  return entries;
}

function normalizeGarden(raw: unknown): GardenState {
  const base = createGarden();
  if (!raw || typeof raw !== "object") return base;
  const data = raw as Record<string, unknown>;
  const plotsRaw = Array.isArray(data.plots) ? data.plots.slice(0, MAX_PLOTS) : [];
  const plots: (Plot | null)[] = Array.from({ length: MAX_PLOTS }, (_, index) => normalizePlot(plotsRaw[index]));
  const seed = positiveInt(data.seed, DEFAULT_SEED, 2_000_000_000) || DEFAULT_SEED;
  const day = Math.max(1, positiveInt(data.day, 1));
  const weather: Weather = data.weather === "pluie" ? "pluie" : data.weather === "soleil" ? "soleil" : weatherForDay(day, seed);
  const recipes: RecipeId[] = Array.isArray(data.recipes)
    ? [...new Set(data.recipes.filter(isRecipeId))]
    : [];
  const upgradesRaw = data.upgrades && typeof data.upgrades === "object" ? (data.upgrades as Record<string, unknown>) : {};
  const upgrades = { can: Math.min(CAN_MAX, positiveInt(upgradesRaw.can, 0)) };
  const capacity = WATER_PER_DAY + upgrades.can;
  // Une recette deja preparee doit avoir rendu sa parcelle, meme si la sauvegarde precede ce gain.
  const recipePlots = recipes.filter((id) => RECIPES.find((recipe) => recipe.id === id)?.plot).length;
  const unlockedPlots = Math.min(
    MAX_PLOTS,
    Math.max(BASE_PLOTS, positiveInt(data.unlockedPlots, BASE_PLOTS), BASE_PLOTS + recipePlots),
  );
  return {
    day,
    coins: positiveInt(data.coins, START_COINS),
    waterLeft: Math.min(capacity, positiveInt(data.waterLeft, capacity)),
    weather,
    plots,
    unlockedPlots,
    upgrades,
    harvests: normalizeHarvests(data.harvests),
    totalHarvested: positiveInt(data.totalHarvested, 0),
    recipes,
    today: normalizeToday(data.today),
    journal: normalizeJournal(data.journal),
    seed,
  };
}

export function normalizeSave(raw: unknown): SaveData {
  if (!raw || typeof raw !== "object") return defaultSave();
  const data = raw as Record<string, unknown>;
  // La v1 est migree a la lecture : memes champs, plus les parcelles ouvertes et les recettes.
  if (data.version !== 1 && data.version !== 2) return defaultSave();
  return {
    version: 2,
    soundEnabled: typeof data.soundEnabled === "boolean" ? data.soundEnabled : true,
    relaxed: typeof data.relaxed === "boolean" ? data.relaxed : false,
    garden: normalizeGarden(data.garden),
  };
}

function defaultStorage(): StorageLike | null {
  try {
    if (typeof window === "undefined" || !window.localStorage) return null;
    return window.localStorage;
  } catch {
    return null;
  }
}

export function loadSave(storage: StorageLike | null = defaultStorage()): SaveData {
  try {
    const raw = storage?.getItem(SAVE_KEY);
    if (!raw) return defaultSave();
    return normalizeSave(JSON.parse(raw));
  } catch {
    return defaultSave();
  }
}

export function persistSave(data: SaveData, storage: StorageLike | null = defaultStorage()): void {
  try {
    storage?.setItem(SAVE_KEY, JSON.stringify(normalizeSave(data)));
  } catch {
    /* stockage indisponible */
  }
}

export function cropName(crop: CropId): string {
  return CROPS[crop].name;
}
