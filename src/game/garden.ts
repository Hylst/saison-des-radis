export type CropId = "radis" | "laitue" | "carotte" | "tomate" | "courge";
export type Weather = "soleil" | "pluie";

export interface CropDef {
  id: CropId;
  name: string;
  days: number;
  seedCost: number;
  sellPrice: number;
  unlockAt: number;
}

export const CROP_ORDER: CropId[] = ["radis", "laitue", "carotte", "tomate", "courge"];

export const CROPS: Record<CropId, CropDef> = {
  radis: { id: "radis", name: "Radis", days: 2, seedCost: 1, sellPrice: 4, unlockAt: 0 },
  laitue: { id: "laitue", name: "Laitue", days: 3, seedCost: 2, sellPrice: 7, unlockAt: 0 },
  carotte: { id: "carotte", name: "Carotte", days: 4, seedCost: 3, sellPrice: 11, unlockAt: 2 },
  tomate: { id: "tomate", name: "Tomate", days: 5, seedCost: 4, sellPrice: 16, unlockAt: 4 },
  courge: { id: "courge", name: "Courge", days: 6, seedCost: 6, sellPrice: 24, unlockAt: 6 },
};

export const PLOT_COUNT = 6;
export const WATER_PER_DAY = 3;
export const START_COINS = 10;
export const DEFAULT_SEED = 20261215;

export interface Plot {
  crop: CropId;
  growth: number;
  watered: boolean;
}

export type Harvests = Record<CropId, number>;

export interface GardenState {
  day: number;
  coins: number;
  waterLeft: number;
  weather: Weather;
  plots: (Plot | null)[];
  harvests: Harvests;
  totalHarvested: number;
  seed: number;
}

export interface ActionResult {
  state: GardenState;
  ok: boolean;
  message: string;
  unlocked?: CropId[];
  harvested?: CropId;
}

export function isCropId(value: unknown): value is CropId {
  return typeof value === "string" && (CROP_ORDER as string[]).includes(value);
}

function emptyHarvests(): Harvests {
  return { radis: 0, laitue: 0, carotte: 0, tomate: 0, courge: 0 };
}

export function createGarden(seed = DEFAULT_SEED): GardenState {
  return {
    day: 1,
    coins: START_COINS,
    waterLeft: WATER_PER_DAY,
    weather: "soleil",
    plots: Array.from({ length: PLOT_COUNT }, () => null),
    harvests: emptyHarvests(),
    totalHarvested: 0,
    seed,
  };
}

function mulberry32(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Les deux premiers jours sont toujours au soleil pour laisser le temps d'arroser. */
export function weatherForDay(day: number, seed: number): Weather {
  if (day <= 2) return "soleil";
  const rng = mulberry32((seed + day * 977) >>> 0);
  return rng() < 0.3 ? "pluie" : "soleil";
}

export function isCropUnlocked(cropId: CropId, totalHarvested: number): boolean {
  return totalHarvested >= CROPS[cropId].unlockAt;
}

export function nextLockedCrop(totalHarvested: number): CropDef | null {
  return CROP_ORDER.map((id) => CROPS[id])
    .filter((crop) => !isCropUnlocked(crop.id, totalHarvested))
    .sort((a, b) => a.unlockAt - b.unlockAt)[0] ?? null;
}

export function isReady(plot: Plot): boolean {
  return plot.growth >= CROPS[plot.crop].days;
}

export function cloneGarden(state: GardenState): GardenState {
  return {
    ...state,
    plots: state.plots.map((plot) => (plot ? { ...plot } : null)),
    harvests: { ...state.harvests },
  };
}

export function hasProgress(state: GardenState): boolean {
  return (
    state.day > 1 ||
    state.totalHarvested > 0 ||
    state.plots.some((plot) => plot !== null) ||
    state.coins !== START_COINS
  );
}

export function plantAt(state: GardenState, index: number, cropId: CropId): ActionResult {
  if (index < 0 || index >= PLOT_COUNT) return { state, ok: false, message: "Parcelle inconnue." };
  if (state.plots[index]) return { state, ok: false, message: "Cette parcelle est déjà occupée." };
  if (!isCropUnlocked(cropId, state.totalHarvested)) {
    const crop = CROPS[cropId];
    return { state, ok: false, message: `${crop.name} se débloque après ${crop.unlockAt} récoltes.` };
  }
  const crop = CROPS[cropId];
  if (state.coins < crop.seedCost) {
    return { state, ok: false, message: `Il manque ${crop.seedCost - state.coins} pièce(s) pour acheter une graine de ${crop.name.toLowerCase()}.` };
  }
  const next = cloneGarden(state);
  next.coins -= crop.seedCost;
  next.plots[index] = { crop: cropId, growth: 0, watered: false };
  return { state: next, ok: true, message: `${crop.name} planté. Arrosez la parcelle avant de dormir.` };
}

export function waterAt(state: GardenState, index: number): ActionResult {
  if (index < 0 || index >= PLOT_COUNT) return { state, ok: false, message: "Parcelle inconnue." };
  const plot = state.plots[index];
  if (!plot) return { state, ok: false, message: "Il n'y a rien à arroser ici." };
  const crop = CROPS[plot.crop];
  if (isReady(plot)) return { state, ok: false, message: `Le ${crop.name.toLowerCase()} est prêt à être récolté.` };
  if (plot.watered) return { state, ok: false, message: "Cette parcelle est déjà arrosée aujourd'hui." };
  if (state.waterLeft <= 0) return { state, ok: false, message: "L'arrosoir est vide. Dormez pour le remplir." };
  const next = cloneGarden(state);
  next.plots[index] = { ...plot, watered: true };
  next.waterLeft -= 1;
  return { state: next, ok: true, message: `${crop.name} arrosé. Il poussera cette nuit.` };
}

export function harvestAt(state: GardenState, index: number): ActionResult {
  if (index < 0 || index >= PLOT_COUNT) return { state, ok: false, message: "Parcelle inconnue." };
  const plot = state.plots[index];
  if (!plot) return { state, ok: false, message: "Cette parcelle est vide." };
  const crop = CROPS[plot.crop];
  if (!isReady(plot)) {
    return { state, ok: false, message: `${crop.name} pousse encore (${plot.growth}/${crop.days}).` };
  }
  const before = state.totalHarvested;
  const next = cloneGarden(state);
  next.coins += crop.sellPrice;
  next.harvests[plot.crop] += 1;
  next.totalHarvested += 1;
  next.plots[index] = null;
  const unlocked = CROP_ORDER.filter((id) => {
    const threshold = CROPS[id].unlockAt;
    return threshold > before && threshold <= next.totalHarvested;
  });
  const unlockText = unlocked.length
    ? ` ${unlocked.map((id) => CROPS[id].name).join(", ")} débloqué${unlocked.length > 1 ? "s" : ""} !`
    : "";
  return {
    state: next,
    ok: true,
    message: `Récolte : ${crop.name} vendu ${crop.sellPrice} pièces.${unlockText}`,
    unlocked,
    harvested: plot.crop,
  };
}

export function sleepDay(state: GardenState): ActionResult {
  const next = cloneGarden(state);
  let grown = 0;
  for (let i = 0; i < next.plots.length; i += 1) {
    const plot = next.plots[i];
    if (!plot) continue;
    if (plot.watered && plot.growth < CROPS[plot.crop].days) {
      plot.growth = Math.min(CROPS[plot.crop].days, plot.growth + 1);
      grown += 1;
    }
    plot.watered = false;
  }
  next.day += 1;
  next.waterLeft = WATER_PER_DAY;
  next.weather = weatherForDay(next.day, next.seed);
  if (next.weather === "pluie") {
    for (const plot of next.plots) {
      if (plot) plot.watered = true;
    }
  }
  const grownText = grown === 0 ? "" : grown === 1 ? "1 légume a poussé, " : `${grown} légumes ont poussé, `;
  const weatherText = next.weather === "pluie" ? "la pluie arrose le potager" : "grand soleil";
  return {
    state: next,
    ok: true,
    message: `Jour ${next.day} : ${grownText}${weatherText}, l'arrosoir est rempli.`,
  };
}
