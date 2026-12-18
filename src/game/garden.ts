export type CropId =
  | "radis"
  | "laitue"
  | "carotte"
  | "tomate"
  | "courge"
  | "poireau"
  | "concombre"
  | "aubergine";
export type Weather = "soleil" | "pluie";
export type Season = "printemps" | "ete" | "automne" | "hiver";
export type AnimalId = "chat" | "oiseau" | "escargot";

export const SEASONS: Season[] = ["printemps", "ete", "automne", "hiver"];
export const SEASON_DAYS = 8;

export const SEASON_NAMES: Record<Season, string> = {
  printemps: "Printemps",
  ete: "Été",
  automne: "Automne",
  hiver: "Hiver",
};

export interface CropDef {
  id: CropId;
  name: string;
  days: number;
  seedCost: number;
  sellPrice: number;
  unlockAt: number;
  /** Article defini, pour accorder les textes : « le radis », « la laitue », « l'aubergine ». */
  article: "le" | "la" | "l'";
  /** Genre du legume, pour accorder participes et pronoms. */
  fem: boolean;
}

export const CROP_ORDER: CropId[] = [
  "radis",
  "laitue",
  "carotte",
  "tomate",
  "courge",
  "poireau",
  "concombre",
  "aubergine",
];

export const CROPS: Record<CropId, CropDef> = {
  radis: { id: "radis", name: "Radis", days: 2, seedCost: 1, sellPrice: 4, unlockAt: 0, article: "le", fem: false },
  laitue: { id: "laitue", name: "Laitue", days: 3, seedCost: 2, sellPrice: 7, unlockAt: 0, article: "la", fem: true },
  carotte: { id: "carotte", name: "Carotte", days: 4, seedCost: 3, sellPrice: 11, unlockAt: 2, article: "la", fem: true },
  tomate: { id: "tomate", name: "Tomate", days: 5, seedCost: 4, sellPrice: 16, unlockAt: 4, article: "la", fem: true },
  courge: { id: "courge", name: "Courge", days: 6, seedCost: 6, sellPrice: 24, unlockAt: 6, article: "la", fem: true },
  poireau: { id: "poireau", name: "Poireau", days: 7, seedCost: 8, sellPrice: 32, unlockAt: 10, article: "le", fem: false },
  concombre: { id: "concombre", name: "Concombre", days: 3, seedCost: 3, sellPrice: 9, unlockAt: 5, article: "le", fem: false },
  aubergine: { id: "aubergine", name: "Aubergine", days: 6, seedCost: 7, sellPrice: 26, unlockAt: 8, article: "l'", fem: true },
};

/** Article defini accorde au genre du legume : « le radis », « la laitue », « l'aubergine ». */
export function cropWithArticle(id: CropId): string {
  const crop = CROPS[id];
  const name = crop.name.toLowerCase();
  return crop.article === "l'" ? `l'${name}` : `${crop.article} ${name}`;
}

/** Accorde un mot au genre du legume : « planté » ou « plantée ». */
export function cropAgree(id: CropId, masculin: string, feminin: string): string {
  return CROPS[id].fem ? feminin : masculin;
}

function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** « 1 pièce », « 6 pièces » : évite le « pièce(s) » des messages. */
export function pieces(count: number): string {
  return `${count} pièce${count > 1 ? "s" : ""}`;
}

export const BASE_PLOTS = 6;
export const MAX_PLOTS = 8;
export const WATER_PER_DAY = 3;
export const START_COINS = 10;
export const DEFAULT_SEED = 20261215;
export const SEASON_GOAL = 30;
export const GOLDEN_EVERY = 7;

export const CAN_MAX = 3;
export const CAN_COSTS = [20, 40, 80];
export type UpgradeId = "can";

export interface Upgrades {
  can: number;
}

export type TrophyId =
  | "premiere-recolte"
  | "jardinier"
  | "grande-recolte"
  | "cuisinier"
  | "carnet-plein"
  | "potager-plein"
  | "collection"
  | "saisonnier";

export interface TrophyDef {
  id: TrophyId;
  name: string;
  hint: string;
}

export const TROPHIES: TrophyDef[] = [
  { id: "premiere-recolte", name: "Première récolte", hint: "Récolter un premier légume." },
  { id: "jardinier", name: "Jardinier", hint: "Récolter dix légumes." },
  { id: "grande-recolte", name: "Grande récolte", hint: "Atteindre trente récoltes." },
  { id: "cuisinier", name: "Cuisinier", hint: "Préparer trois recettes." },
  { id: "carnet-plein", name: "Carnet plein", hint: "Préparer toutes les recettes du carnet." },
  { id: "potager-plein", name: "Potager au complet", hint: "Ouvrir les huit parcelles." },
  { id: "collection", name: "Collection", hint: "Récolter les huit légumes." },
  { id: "saisonnier", name: "Saisonnier", hint: "Atteindre le trentième jour." },
];

export type RecipeId = "salade" | "soupe" | "ratatouille" | "tarte" | "panier" | "gaspacho" | "moussaka" | "veloute";

export interface RecipeDef {
  id: RecipeId;
  name: string;
  needs: Partial<Record<CropId, number>>;
  coins: number;
  plot?: boolean;
  /** Article defini, pour accorder les textes : « la salade », « le gaspacho ». */
  article: "la" | "le";
  /** Genre du nom de la recette, pour accorder participes et adjectifs. */
  fem: boolean;
}

export const RECIPES: RecipeDef[] = [
  { id: "salade", name: "Salade croquante", needs: { radis: 2, laitue: 1 }, coins: 6, article: "la", fem: true },
  { id: "soupe", name: "Soupe de carottes", needs: { carotte: 2, laitue: 1 }, coins: 12, plot: true, article: "la", fem: true },
  { id: "ratatouille", name: "Ratatouille d'été", needs: { tomate: 2, courge: 1 }, coins: 22, article: "la", fem: true },
  { id: "tarte", name: "Tarte à la courge", needs: { courge: 3, tomate: 1 }, coins: 30, article: "la", fem: true },
  { id: "panier", name: "Panier garni", needs: { radis: 2, laitue: 2, carotte: 2, tomate: 2, courge: 2 }, coins: 40, plot: true, article: "le", fem: false },
  { id: "gaspacho", name: "Gaspacho du potager", needs: { concombre: 2, tomate: 1 }, coins: 18, article: "le", fem: false },
  { id: "moussaka", name: "Moussaka verte", needs: { aubergine: 2, courge: 1, tomate: 1 }, coins: 34, article: "la", fem: true },
  { id: "veloute", name: "Velouté de poireaux", needs: { poireau: 2, carotte: 1 }, coins: 28, article: "le", fem: false },
];

/** Article defini accorde au nom de la recette : « la salade croquante », « le gaspacho du potager ». */
export function recipeWithArticle(recipe: RecipeDef): string {
  return `${recipe.article} ${recipe.name.toLowerCase()}`;
}

/** Accorde un mot au genre du nom de la recette : « préparé » ou « préparée ». */
export function recipeAgree(recipe: RecipeDef, masculin: string, feminin: string): string {
  return recipe.fem ? feminin : masculin;
}

export interface Plot {
  crop: CropId;
  growth: number;
  watered: boolean;
}

export type QuestId = "recolter" | "arroser" | "planter" | "cuisiner";

export interface QuestDef {
  id: QuestId;
  label: string;
  target: number;
  reward: number;
}

export const QUESTS: Record<QuestId, QuestDef> = {
  recolter: { id: "recolter", label: "Récolter 3 légumes", target: 3, reward: 6 },
  arroser: { id: "arroser", label: "Arroser 3 parcelles", target: 3, reward: 4 },
  planter: { id: "planter", label: "Planter 3 graines", target: 3, reward: 4 },
  cuisiner: { id: "cuisiner", label: "Préparer une recette", target: 1, reward: 8 },
};

export const QUEST_ORDER: QuestId[] = ["recolter", "arroser", "planter", "cuisiner"];

/** Compteurs de la journée, remis à zéro à chaque nuit. */
export interface Today {
  harvested: number;
  watered: number;
  planted: number;
  cooked: number;
  claimed: QuestId[];
}

export function emptyToday(): Today {
  return { harvested: 0, watered: 0, planted: 0, cooked: 0, claimed: [] };
}

export function isQuestId(value: unknown): value is QuestId {
  return typeof value === "string" && (QUEST_ORDER as string[]).includes(value);
}

export type Harvests = Record<CropId, number>;

/** Une ligne du journal : le bilan d'une journée terminée. */
export interface DayEntry {
  day: number;
  weather: Weather;
  grown: number;
  harvested: number;
}

export const JOURNAL_MAX = 30;

export interface GardenState {
  day: number;
  coins: number;
  waterLeft: number;
  weather: Weather;
  plots: (Plot | null)[];
  unlockedPlots: number;
  upgrades: Upgrades;
  harvests: Harvests;
  totalHarvested: number;
  recipes: RecipeId[];
  today: Today;
  journal: DayEntry[];
  seed: number;
}

export interface ActionResult {
  state: GardenState;
  ok: boolean;
  message: string;
  unlocked?: CropId[];
  harvested?: CropId;
  golden?: boolean;
}

export function isCropId(value: unknown): value is CropId {
  return typeof value === "string" && (CROP_ORDER as string[]).includes(value);
}

export function isRecipeId(value: unknown): value is RecipeId {
  return typeof value === "string" && RECIPES.some((recipe) => recipe.id === value);
}

function emptyHarvests(): Harvests {
  return Object.fromEntries(CROP_ORDER.map((id) => [id, 0])) as Harvests;
}

export function createGarden(seed = DEFAULT_SEED): GardenState {
  return {
    day: 1,
    coins: START_COINS,
    waterLeft: WATER_PER_DAY,
    weather: "soleil",
    plots: Array.from({ length: MAX_PLOTS }, () => null),
    unlockedPlots: BASE_PLOTS,
    upgrades: { can: 0 },
    harvests: emptyHarvests(),
    totalHarvested: 0,
    recipes: [],
    today: emptyToday(),
    journal: [],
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
  const rainChance = { printemps: 0.3, ete: 0.15, automne: 0.4, hiver: 0.35 }[seasonForDay(day)];
  return rng() < rainChance ? "pluie" : "soleil";
}

/** Les saisons tournent toutes les huit jours, en boucle. */
export function seasonForDay(day: number): Season {
  const index = Math.floor((Math.max(1, day) - 1) / SEASON_DAYS) % SEASONS.length;
  return SEASONS[index];
}

export function isCropUnlocked(cropId: CropId, totalHarvested: number): boolean {
  return totalHarvested >= CROPS[cropId].unlockAt;
}

export function waterCapacity(state: GardenState): number {
  return WATER_PER_DAY + state.upgrades.can;
}

export function buyUpgrade(state: GardenState, id: UpgradeId): ActionResult {
  const level = state.upgrades.can;
  if (id !== "can") return { state, ok: false, message: "Amélioration inconnue." };
  if (level >= CAN_MAX) return { state, ok: false, message: "L'arrosoir est déjà au maximum." };
  const cost = CAN_COSTS[level];
  if (state.coins < cost) {
    return { state, ok: false, message: `Il manque ${pieces(cost - state.coins)} pour améliorer l'arrosoir.` };
  }
  const next = cloneGarden(state);
  next.coins -= cost;
  next.upgrades = { ...next.upgrades, can: level + 1 };
  next.waterLeft += 1;
  return { state: next, ok: true, message: `Arrosoir amélioré : ${waterCapacity(next)} gouttes par jour.` };
}

function trophyEarned(state: GardenState, id: TrophyId): boolean {
  switch (id) {
    case "premiere-recolte":
      return state.totalHarvested >= 1;
    case "jardinier":
      return state.totalHarvested >= 10;
    case "grande-recolte":
      return goalReached(state);
    case "cuisinier":
      return state.recipes.length >= 3;
    case "carnet-plein":
      return state.recipes.length >= RECIPES.length;
    case "potager-plein":
      return state.unlockedPlots >= MAX_PLOTS;
    case "collection":
      return CROP_ORDER.every((crop) => state.harvests[crop] > 0);
    case "saisonnier":
      return state.day >= 30;
  }
}

export function trophyList(state: GardenState): (TrophyDef & { earned: boolean })[] {
  return TROPHIES.map((trophy) => ({ ...trophy, earned: trophyEarned(state, trophy.id) }));
}

export function goalReached(state: GardenState): boolean {
  return state.totalHarvested >= SEASON_GOAL;
}

/** Ligne d'objectif du potager : prochaine graine, grande recolte ou saison accomplie. */
export function objectiveText(state: GardenState): string {
  const next = nextLockedCrop(state.totalHarvested);
  if (next) {
    return `Objectif : ${next.unlockAt} récoltes pour débloquer ${cropWithArticle(next.id)} (${state.totalHarvested}/${next.unlockAt}).`;
  }
  if (!goalReached(state)) {
    return `Toutes les graines sont débloquées. Objectif : ${SEASON_GOAL} récoltes pour la Grande récolte (${state.totalHarvested}/${SEASON_GOAL}).`;
  }
  return "Grande récolte atteinte : le potager est à vous.";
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
    upgrades: { ...state.upgrades },
    harvests: { ...state.harvests },
    recipes: [...state.recipes],
    today: { ...state.today, claimed: [...state.today.claimed] },
    journal: state.journal.map((entry) => ({ ...entry })),
  };
}

function plotError(state: GardenState, index: number): string | null {
  if (index < 0 || index >= MAX_PLOTS) return "Parcelle inconnue.";
  if (index >= state.unlockedPlots) return "Cette parcelle est encore verrouillée.";
  return null;
}

export interface RecipePart {
  crop: CropId;
  have: number;
  need: number;
}

export interface RecipeProgress {
  parts: RecipePart[];
  ready: boolean;
  done: boolean;
}

export function recipeProgress(state: GardenState, recipe: RecipeDef): RecipeProgress {
  const parts = CROP_ORDER.filter((crop) => recipe.needs[crop]).map((crop) => ({
    crop,
    have: state.harvests[crop],
    need: recipe.needs[crop] ?? 0,
  }));
  return {
    parts,
    ready: parts.every((part) => part.have >= part.need),
    done: state.recipes.includes(recipe.id),
  };
}

export function cookRecipe(state: GardenState, id: RecipeId): ActionResult {
  const recipe = RECIPES.find((entry) => entry.id === id);
  if (!recipe) return { state, ok: false, message: "Recette inconnue." };
  const progress = recipeProgress(state, recipe);
  if (progress.done) {
    return { state, ok: false, message: `${recipe.name} est déjà ${recipeAgree(recipe, "préparé", "préparée")}.` };
  }
  if (!progress.ready) {
    return { state, ok: false, message: `Il manque des ingrédients pour ${recipeWithArticle(recipe)}.` };
  }
  const bonus = eventForDay(state.day, state.seed)?.id === "fete" ? 5 : 0;
  const next = cloneGarden(state);
  next.recipes = [...next.recipes, id];
  next.coins += recipe.coins + bonus;
  next.today.cooked += 1;
  let plotText = "";
  if (recipe.plot && next.unlockedPlots < MAX_PLOTS) {
    next.unlockedPlots += 1;
    plotText = " Une nouvelle parcelle est ouverte !";
  }
  return {
    state: next,
    ok: true,
    message: `${recipe.name} ${recipeAgree(recipe, "préparé", "préparée")} : ${recipe.coins + bonus} pièces.${plotText}`,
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
  const plotIssue = plotError(state, index);
  if (plotIssue) return { state, ok: false, message: plotIssue };
  if (state.plots[index]) return { state, ok: false, message: "Cette parcelle est déjà occupée." };
  if (!isCropUnlocked(cropId, state.totalHarvested)) {
    const crop = CROPS[cropId];
    return { state, ok: false, message: `${crop.name} se débloque après ${crop.unlockAt} récoltes.` };
  }
  const crop = CROPS[cropId];
  const seedCost = seedCostFor(state, cropId);
  if (state.coins < seedCost) {
    return { state, ok: false, message: `Il manque ${pieces(seedCost - state.coins)} pour acheter une graine de ${crop.name.toLowerCase()}.` };
  }
  const next = cloneGarden(state);
  next.coins -= seedCost;
  next.plots[index] = { crop: cropId, growth: 0, watered: false };
  next.today.planted += 1;
  return {
    state: next,
    ok: true,
    message: `${capitalize(cropWithArticle(cropId))} est ${cropAgree(cropId, "planté", "plantée")}. Arrosez la parcelle avant de dormir.`,
  };
}

export function waterAt(state: GardenState, index: number): ActionResult {
  const plotIssue = plotError(state, index);
  if (plotIssue) return { state, ok: false, message: plotIssue };
  const plot = state.plots[index];
  if (!plot) return { state, ok: false, message: "Il n'y a rien à arroser ici." };
  if (isReady(plot)) {
    return {
      state,
      ok: false,
      message: `${capitalize(cropWithArticle(plot.crop))} est ${cropAgree(plot.crop, "prêt", "prête")} à être ${cropAgree(plot.crop, "récolté", "récoltée")}.`,
    };
  }
  if (plot.watered) return { state, ok: false, message: "Cette parcelle est déjà arrosée aujourd'hui." };
  if (state.waterLeft <= 0) return { state, ok: false, message: "L'arrosoir est vide. Dormez pour le remplir." };
  const next = cloneGarden(state);
  next.plots[index] = { ...plot, watered: true };
  next.waterLeft -= 1;
  next.today.watered += 1;
  return {
    state: next,
    ok: true,
    message: `${capitalize(cropWithArticle(plot.crop))} est ${cropAgree(plot.crop, "arrosé", "arrosée")} : ${cropAgree(plot.crop, "il", "elle")} poussera cette nuit.`,
  };
}

/** Arrose d'un geste toutes les parcelles assoiffees, dans la limite de l'arrosoir. */
export function waterAll(state: GardenState): ActionResult {
  const thirst = state.plots
    .map((plot, index) => ({ plot, index }))
    .filter((entry) => entry.plot && !isReady(entry.plot) && !entry.plot.watered);
  if (thirst.length === 0) {
    return { state, ok: false, message: "Aucune parcelle plantée n'a soif aujourd'hui." };
  }
  if (state.waterLeft <= 0) {
    return { state, ok: false, message: "L'arrosoir est vide. Dormez pour le remplir." };
  }
  const next = cloneGarden(state);
  let watered = 0;
  for (const entry of thirst) {
    if (next.waterLeft <= 0) break;
    next.plots[entry.index] = { ...entry.plot!, watered: true };
    next.waterLeft -= 1;
    next.today.watered += 1;
    watered += 1;
  }
  const rest = thirst.length - watered;
  const message =
    rest > 0
      ? `${watered} parcelle${watered > 1 ? "s" : ""} arrosée${watered > 1 ? "s" : ""}, l'arrosoir est vide : ${rest} attend${rest > 1 ? "ent" : ""} demain.`
      : `${watered} parcelle${watered > 1 ? "s" : ""} arrosée${watered > 1 ? "s" : ""}.`;
  return { state: next, ok: true, message };
}

/** Progression vers la prochaine recolte doree : 0/7 juste apres une doree, 6/7 juste avant. */
export function goldenProgress(totalHarvested: number): { done: number; every: number } {
  return { done: ((totalHarvested % GOLDEN_EVERY) + GOLDEN_EVERY) % GOLDEN_EVERY, every: GOLDEN_EVERY };
}

export function harvestAt(state: GardenState, index: number): ActionResult {
  const plotIssue = plotError(state, index);
  if (plotIssue) return { state, ok: false, message: plotIssue };
  const plot = state.plots[index];
  if (!plot) return { state, ok: false, message: "Cette parcelle est vide." };
  const crop = CROPS[plot.crop];
  if (!isReady(plot)) {
    return { state, ok: false, message: `${crop.name} pousse encore (${plot.growth}/${crop.days}).` };
  }
  const before = state.totalHarvested;
  const basePrice = sellPriceFor(state, plot.crop);
  // Toute septieme recolte est doree : moitie de bonus en plus.
  const golden = (before + 1) % GOLDEN_EVERY === 0;
  const price = golden ? basePrice + Math.ceil(basePrice * 0.5) : basePrice;
  const next = cloneGarden(state);
  next.coins += price;
  next.harvests[plot.crop] += 1;
  next.totalHarvested += 1;
  next.today.harvested += 1;
  next.plots[index] = null;
  const unlocked = CROP_ORDER.filter((id) => {
    const threshold = CROPS[id].unlockAt;
    return threshold > before && threshold <= next.totalHarvested;
  });
  const unlockText = unlocked.length
    ? ` ${unlocked
        .map((id) =>
          unlocked.length > 1
            ? CROPS[id].name
            : `${CROPS[id].name} ${cropAgree(id, "débloqué", "débloquée")}`,
        )
        .join(", ")}${unlocked.length > 1 ? " débloqués" : ""} !`
    : "";
  return {
    state: next,
    ok: true,
    message: golden
      ? `Récolte dorée : ${crop.name} ${cropAgree(plot.crop, "vendu", "vendue")} ${price} pièces !${unlockText}`
      : `Récolte : ${crop.name} ${cropAgree(plot.crop, "vendu", "vendue")} ${price} pièces.${unlockText}`,
    unlocked,
    harvested: plot.crop,
    golden,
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
  next.today = emptyToday();
  next.journal = [
    ...next.journal,
    { day: state.day, weather: state.weather, grown, harvested: state.today.harvested },
  ].slice(-JOURNAL_MAX);
  next.waterLeft = waterCapacity(next);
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

/** Deux quetes tirees au sort par jour, de facon deterministe pour une saison donnee. */
export function dailyQuestIds(state: GardenState): QuestId[] {
  const rng = mulberry32((state.seed + state.day * 131) >>> 0);
  const first = Math.floor(rng() * QUEST_ORDER.length);
  let second = Math.floor(rng() * (QUEST_ORDER.length - 1));
  if (second >= first) second += 1;
  return [QUEST_ORDER[first], QUEST_ORDER[second]];
}

export function questCount(state: GardenState, id: QuestId): number {
  switch (id) {
    case "recolter":
      return state.today.harvested;
    case "arroser":
      return state.today.watered;
    case "planter":
      return state.today.planted;
    case "cuisiner":
      return state.today.cooked;
  }
}

export interface QuestState extends QuestDef {
  count: number;
  done: boolean;
  claimed: boolean;
}

export function questList(state: GardenState): QuestState[] {
  return dailyQuestIds(state).map((id) => {
    const def = QUESTS[id];
    const count = Math.min(def.target, questCount(state, id));
    return { ...def, count, done: count >= def.target, claimed: state.today.claimed.includes(id) };
  });
}

export function claimQuest(state: GardenState, id: QuestId): ActionResult {
  if (!dailyQuestIds(state).includes(id)) {
    return { state, ok: false, message: "Cette quête n'est pas celle du jour." };
  }
  const quest = questList(state).find((entry) => entry.id === id)!;
  if (quest.claimed) return { state, ok: false, message: "Quête déjà réclamée." };
  if (!quest.done) return { state, ok: false, message: "La quête n'est pas encore terminée." };
  const next = cloneGarden(state);
  next.coins += quest.reward;
  next.today.claimed = [...next.today.claimed, id];
  return { state: next, ok: true, message: `Quête terminée : +${quest.reward} pièces.` };
}

/** Petites présences décoratives du potager : le chat fidèle, l'oiseau des récoltes, l'escargot de pluie. */
export function gardenAnimals(state: GardenState): AnimalId[] {
  const animals: AnimalId[] = [];
  if (state.day >= 4) animals.push("chat");
  if (state.plots.some((plot) => plot !== null && isReady(plot))) animals.push("oiseau");
  if (state.weather === "pluie") animals.push("escargot");
  return animals;
}

/** Les deux legumes favoris de chaque saison, vendus moitie plus cher. */
export const SEASON_PRIMES: Record<Season, CropId[]> = {
  printemps: ["radis", "laitue"],
  ete: ["tomate", "concombre"],
  automne: ["courge", "aubergine"],
  hiver: ["poireau", "carotte"],
};

export function seasonPrime(state: GardenState): CropId[] {
  return SEASON_PRIMES[seasonForDay(state.day)];
}

export type EventId = "marche" | "fete" | "vente";

export interface DayEvent {
  id: EventId;
  name: string;
  label: string;
  short: string;
}

export const EVENT_ORDER: EventId[] = ["marche", "fete", "vente"];

export const EVENTS: Record<EventId, { name: string; label: string; short: string }> = {
  marche: { name: "Marché aux graines", label: "Les graines coûtent 1 pièce de moins aujourd'hui.", short: "-1 pièce sur les graines" },
  fete: { name: "Fête des recettes", label: "Chaque recette préparée rapporte 5 pièces de plus.", short: "+5 pièces par recette" },
  vente: { name: "Vente au marché", label: "Chaque récolte rapporte 2 pièces de plus.", short: "+2 pièces par récolte" },
};

/** Un evenement par jour, environ un jour sur deux, deterministe pour une saison donnee. */
export function eventForDay(day: number, seed: number): DayEvent | null {
  const rng = mulberry32((seed + day * 733) >>> 0);
  if (rng() >= 0.45) return null;
  const id = EVENT_ORDER[Math.floor(rng() * EVENT_ORDER.length)];
  return { id, ...EVENTS[id] };
}

export function seedCostFor(state: GardenState, cropId: CropId): number {
  const discount = eventForDay(state.day, state.seed)?.id === "marche" ? 1 : 0;
  return Math.max(1, CROPS[cropId].seedCost - discount);
}

export function sellPriceFor(state: GardenState, cropId: CropId): number {
  const base = CROPS[cropId].sellPrice;
  const prime = seasonPrime(state).includes(cropId) ? Math.ceil(base * 0.5) : 0;
  const bonus = eventForDay(state.day, state.seed)?.id === "vente" ? 2 : 0;
  return base + prime + bonus;
}

export interface GardenLevel {
  level: number;
  title: string;
  next: number | null;
}

const LEVEL_STEPS = [0, 5, 12, 20, 30, 50, 80];
const LEVEL_TITLES = [
  "Apprenti jardinier",
  "Petite main",
  "Jardinier",
  "Main verte",
  "Maître du potager",
  "Légende des radis",
  "Grand sage des courges",
];

export function gardenLevel(state: GardenState): GardenLevel {
  let index = 0;
  for (let i = 0; i < LEVEL_STEPS.length; i += 1) {
    if (state.totalHarvested >= LEVEL_STEPS[i]) index = i;
  }
  return { level: index + 1, title: LEVEL_TITLES[index], next: LEVEL_STEPS[index + 1] ?? null };
}
