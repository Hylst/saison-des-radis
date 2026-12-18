import { useCallback, useEffect, useRef, useState } from "react";
import { CropIcon } from "./components/CropIcon";
import { Modal } from "./components/Modal";
import { PotagerAudio } from "./game/audio";
import {
  CAN_COSTS,
  CAN_MAX,
  CROPS,
  CROP_ORDER,
  JOURNAL_MAX,
  RECIPES,
  SEASON_NAMES,
  TROPHIES,
  buyUpgrade,
  claimQuest,
  cookRecipe,
  cropAgree,
  eventForDay,
  gardenAnimals,
  gardenLevel,
  goldenProgress,
  hasProgress,
  harvestAt,
  isCropUnlocked,
  isReady,
  objectiveText,
  pieces,
  plantAt,
  questList,
  recipeAgree,
  recipeProgress,
  seasonForDay,
  seasonPrime,
  seedCostFor,
  sleepDay,
  trophyList,
  waterAll,
  waterAt,
  waterCapacity,
  weatherForDay,
  type AnimalId,
  type CropId,
  type GardenState,
  type QuestId,
  type RecipeId,
} from "./game/garden";
import { defaultSave, loadSave, normalizeSave, persistSave, type SaveData } from "./game/save";
import { GAME_VERSION } from "./game/version";
import "./game.css";

type Screen = "menu" | "playing";

function SunIcon() {
  return (
    <svg className="sr-weather-icon" viewBox="0 0 32 32" aria-hidden>
      <circle cx="16" cy="16" r="7" fill="#f5b83d" />
      <g stroke="#e09a20" strokeWidth="2.4" strokeLinecap="round">
        <path d="M16 3v4M16 25v4M3 16h4M25 16h4M6.8 6.8l2.8 2.8M22.4 22.4l2.8 2.8M25.2 6.8l-2.8 2.8M9.6 22.4l-2.8 2.8" />
      </g>
    </svg>
  );
}

function RainIcon() {
  return (
    <svg className="sr-weather-icon" viewBox="0 0 32 32" aria-hidden>
      <path d="M9 18 a6 6 0 0 1 1 -11.8 a7 7 0 0 1 13.4 2.2 a5 5 0 0 1 -0.4 9.6 Z" fill="#b9c8d8" />
      <g stroke="#4f86b8" strokeWidth="2.2" strokeLinecap="round">
        <path d="M11 22l-2 5M17 22l-2 5M23 22l-2 5" />
      </g>
    </svg>
  );
}

function plotLabel(plot: GardenState["plots"][number], index: number, cropId?: CropId): string {
  if (!plot) return `Parcelle ${index + 1}, vide${cropId ? `, planter ${CROPS[cropId].name}` : ""}`;
  const crop = CROPS[plot.crop];
  if (isReady(plot)) return `Parcelle ${index + 1}, ${crop.name} ${cropAgree(plot.crop, "prêt", "prête")} à récolter`;
  return `Parcelle ${index + 1}, ${crop.name}, pousse ${plot.growth} sur ${crop.days}${plot.watered ? ", arrosée" : ", à arroser"}`;
}

const ANIMAL_LABELS: Record<AnimalId, string> = {
  chat: "Caresser le chat",
  oiseau: "Siffler avec l'oiseau",
  escargot: "Saluer l'escargot",
};

const ANIMAL_REPLIES: Record<AnimalId, string> = {
  chat: "Le chat ronronne et s'étire.",
  oiseau: "L'oiseau gazouille un merci.",
  escargot: "L'escargot rentre dans sa coquille.",
};

export default function App() {
  const [save, setSave] = useState<SaveData>(() => loadSave());
  const saveRef = useRef(save);
  const [screen, setScreen] = useState<Screen>("menu");
  const [selectedSeed, setSelectedSeed] = useState<CropId>("radis");
  const [message, setMessage] = useState("");
  const [goldenBurst, setGoldenBurst] = useState<{ key: number; amount: number } | null>(null);
  useEffect(() => {
    if (!goldenBurst) return;
    const timer = window.setTimeout(() => setGoldenBurst(null), 1800);
    return () => window.clearTimeout(timer);
  }, [goldenBurst]);
  const [askingNewSeason, setAskingNewSeason] = useState(false);
  const [showNotebook, setShowNotebook] = useState(false);
  const [night, setNight] = useState<number | null>(null);
  const [animalMood, setAnimalMood] = useState<Partial<Record<AnimalId, boolean>>>({});
  const newSeasonBtnRef = useRef<HTMLButtonElement | null>(null);
  const keepBtnRef = useRef<HTMLButtonElement | null>(null);
  const notebookBtnRef = useRef<HTMLButtonElement | null>(null);
  const nightLockRef = useRef(false);
  const audioRef = useRef<PotagerAudio | null>(null);

  if (!audioRef.current) audioRef.current = new PotagerAudio();

  const applySave = useCallback((next: SaveData) => {
    const clean = normalizeSave(next);
    saveRef.current = clean;
    setSave(clean);
    persistSave(clean);
  }, []);

  useEffect(() => {
    audioRef.current?.setEnabled(save.soundEnabled);
  }, [save.soundEnabled]);

  useEffect(() => {
    return () => audioRef.current?.dispose();
  }, []);

  const garden = save.garden;

  const applyGarden = useCallback(
    (next: GardenState) => {
      applySave({ ...saveRef.current, garden: next });
    },
    [applySave],
  );

  const toggleSound = () => {
    const next = normalizeSave({ ...saveRef.current, soundEnabled: !saveRef.current.soundEnabled });
    audioRef.current?.setEnabled(next.soundEnabled);
    applySave(next);
    audioRef.current?.click();
  };

  const toggleRelaxed = () => {
    const next = normalizeSave({ ...saveRef.current, relaxed: !saveRef.current.relaxed });
    applySave(next);
    audioRef.current?.click();
  };

  const startFresh = () => {
    applySave({
      ...defaultSave(),
      soundEnabled: saveRef.current.soundEnabled,
      relaxed: saveRef.current.relaxed,
    });
    setSelectedSeed("radis");
    setMessage("Jour 1 au potager. Choisissez une graine et plantez.");
    setScreen("playing");
    audioRef.current?.click();
    audioRef.current?.setWeather("soleil");
    audioRef.current?.setSeason("printemps");
    audioRef.current?.startMusic();
  };

  const continueSeason = () => {
    setMessage(garden.weather === "pluie" ? "Il pleut, le potager est arrosé." : "Bonjour au potager.");
    setScreen("playing");
    audioRef.current?.click();
    audioRef.current?.setWeather(garden.weather);
    audioRef.current?.setSeason(seasonForDay(garden.day));
    audioRef.current?.startMusic();
  };

  const goMenu = () => {
    audioRef.current?.click();
    setScreen("menu");
  };

  const closeNewSeason = useCallback(() => {
    setAskingNewSeason(false);
  }, []);

  const restartSeason = () => {
    setAskingNewSeason(false);
    startFresh();
  };

  const handleCook = (id: RecipeId) => {
    const result = cookRecipe(garden, id);
    setMessage(result.message);
    if (result.ok) {
      const gainedPlot = result.state.unlockedPlots > garden.unlockedPlots;
      applyGarden(result.state);
      if (gainedPlot) audioRef.current?.unlock();
      else audioRef.current?.cook();
    } else {
      audioRef.current?.error();
    }
  };

  const handleBuyCan = () => {
    const result = buyUpgrade(garden, "can");
    setMessage(result.message);
    if (result.ok) {
      applyGarden(result.state);
      audioRef.current?.unlock();
    } else {
      audioRef.current?.error();
    }
  };

  const handleClaim = (id: QuestId) => {
    const result = claimQuest(garden, id);
    setMessage(result.message);
    if (result.ok) {
      applyGarden(result.state);
      audioRef.current?.unlock();
    } else {
      audioRef.current?.error();
    }
  };

  const handleAnimal = (animal: AnimalId) => {
    setMessage(ANIMAL_REPLIES[animal]);
    setAnimalMood((mood) => ({ ...mood, [animal]: true }));
    audioRef.current?.click();
  };

  const handleSelectSeed = (cropId: CropId) => {
    if (!isCropUnlocked(cropId, garden.totalHarvested)) return;
    setSelectedSeed(cropId);
    const crop = CROPS[cropId];
    setMessage(
      `${crop.name} ${cropAgree(cropId, "sélectionné", "sélectionnée")} : touchez une parcelle vide pour semer (${pieces(seedCostFor(garden, cropId))}).`,
    );
    audioRef.current?.click();
  };

  const handlePlot = (index: number) => {
    const plot = garden.plots[index];
    if (!plot) {
      const result = plantAt(garden, index, selectedSeed);
      setMessage(result.message);
      if (result.ok) {
        applyGarden(result.state);
        audioRef.current?.plant();
      } else {
        audioRef.current?.error();
      }
      return;
    }
    if (isReady(plot)) {
      const result = harvestAt(garden, index);
      setMessage(result.message);
      if (result.ok) {
        applyGarden(result.state);
        if (result.golden) {
          setGoldenBurst({ key: Date.now(), amount: result.state.coins - garden.coins });
          audioRef.current?.goldenHarvest();
        } else if (result.unlocked?.length) audioRef.current?.unlock();
        else audioRef.current?.harvest();
      }
      return;
    }
    const result = waterAt(garden, index);
    setMessage(result.message);
    if (result.ok) {
      applyGarden(result.state);
      audioRef.current?.water();
    } else {
      audioRef.current?.error();
    }
  };

  const handleWaterAll = () => {
    const result = waterAll(garden);
    setMessage(result.message);
    if (result.ok) {
      applyGarden(result.state);
      audioRef.current?.water();
    } else {
      audioRef.current?.error();
    }
  };

  const handleSleep = () => {
    if (nightLockRef.current) return;
    nightLockRef.current = true;
    const result = sleepDay(garden);
    applyGarden(result.state);
    setMessage(result.message);
    audioRef.current?.sleep();
    audioRef.current?.setWeather(result.state.weather);
    audioRef.current?.setSeason(seasonForDay(result.state.day));
    setNight(result.state.day);
  };

  useEffect(() => {
    // La transition de nuit est purement decorative : n'importe quel geste la passe,
    // sans laisser le geste atteindre les commandes du potager.
    if (night === null) return;
    const dismiss = () => setNight(null);
    const dismissKey = (event: KeyboardEvent) => {
      if (event.key === "Enter" || event.key === " ") event.preventDefault();
      event.stopPropagation();
      dismiss();
    };
    document.addEventListener("pointerdown", dismiss, { once: true, capture: true });
    document.addEventListener("keydown", dismissKey, { once: true, capture: true });
    const timer = window.setTimeout(dismiss, 900);
    return () => {
      document.removeEventListener("pointerdown", dismiss, { capture: true });
      document.removeEventListener("keydown", dismissKey, { capture: true });
      window.clearTimeout(timer);
      nightLockRef.current = false;
    };
  }, [night]);

  const hasSaveProgress = hasProgress(garden);
  const readyRecipes = RECIPES.filter((recipe) => {
    const progress = recipeProgress(garden, recipe);
    return progress.ready && !progress.done;
  }).length;
  const trophies = trophyList(garden);
  const earnedTrophies = trophies.filter((trophy) => trophy.earned).length;
  const canCost = garden.upgrades.can < CAN_MAX ? CAN_COSTS[garden.upgrades.can] : null;
  const season = seasonForDay(garden.day);
  const tomorrowSeason = seasonForDay(garden.day + 1);
  const animals = gardenAnimals(garden);
  const prime = seasonPrime(garden);
  const dayEvent = eventForDay(garden.day, garden.seed);
  const level = gardenLevel(garden);
  const golden = goldenProgress(garden.totalHarvested);
  const soundLabel = save.soundEnabled ? "Couper le son" : "Activer le son";

  if (screen === "menu") {
    return (
      <main className="sr-app sr-menu">
        <div className="sr-sun" aria-hidden />
        <div className="sr-hill" aria-hidden />
        <div className="sr-clouds" aria-hidden>
          <span className="sr-cloud one" />
          <span className="sr-cloud two" />
        </div>
        <header className="sr-menu-head">
          <p className="sr-kicker">Potager tranquille, jour après jour</p>
          <h1>La Saison des Radis</h1>
          <p className="sr-tagline">Le potager qui se la joue tranquille.</p>
        </header>
        <img
          className="sr-menu-art"
          src={`${import.meta.env.BASE_URL}images/menu-potager.webp`}
          alt=""
          width={768}
          height={384}
        />
        <p className="sr-intro">
          Six parcelles au départ, un arrosoir de trois gouttes par jour et des graines qui poussent pendant la
          nuit. Plantez, arrosez, dormez, récoltez : chaque récolte rapporte des pièces et débloque de
          nouveaux légumes.
        </p>
        <div className="sr-actions">
          {hasSaveProgress ? (
            <>
              <button type="button" className="sr-btn primary" onClick={continueSeason}>
                Continuer la saison
              </button>
              <button
                type="button"
                className="sr-btn"
                ref={newSeasonBtnRef}
                onClick={() => setAskingNewSeason(true)}
              >
                Nouvelle saison
              </button>
            </>
          ) : (
            <button type="button" className="sr-btn primary" onClick={startFresh}>
              Commencer la saison
            </button>
          )}
        </div>
        {askingNewSeason && (
          <Modal
            title="Nouvelle saison ?"
            description={`La saison en cours sera effacée : jour ${garden.day}, ${garden.totalHarvested} récolte${garden.totalHarvested > 1 ? "s" : ""}, ${pieces(garden.coins)}.`}
            tone="alertdialog"
            onClose={closeNewSeason}
            returnFocusRef={newSeasonBtnRef}
            initialFocusRef={keepBtnRef}
          >
            <div className="sr-dialog-actions">
              <button type="button" className="sr-btn primary" ref={keepBtnRef} onClick={closeNewSeason}>
                Garder ma saison
              </button>
              <button type="button" className="sr-btn" onClick={restartSeason}>
                Repartir de zéro
              </button>
            </div>
          </Modal>
        )}
        {hasSaveProgress && (
          <p className="sr-menu-summary">
            Jour {garden.day}, {garden.totalHarvested} récolte{garden.totalHarvested > 1 ? "s" : ""}, {pieces(garden.coins)}
          </p>
        )}
        <section className="sr-menu-meta" aria-label="Options">
          <button type="button" className="sr-btn small" onClick={toggleSound}>
            {soundLabel}
          </button>
          <button
            type="button"
            className="sr-btn small"
            aria-pressed={save.relaxed}
            title="Masque l'objectif et les quêtes du jour"
            onClick={toggleRelaxed}
          >
            Mode détente
          </button>
        </section>
        <p className="sr-version" data-testid="game-version">
          Version {GAME_VERSION}
        </p>
        <footer className="sr-credit">
          Créé par Geoffroy Streit (Hylst), avec l'aide d'une IA. Graphismes générés par IA.
        </footer>
      </main>
    );
  }

  return (
    <main className={`sr-app sr-game${garden.weather === "pluie" ? " rain" : ""}`} data-season={season}>
      {garden.weather === "soleil" && (
        <div className="sr-butterflies" aria-hidden>
          <span className="sr-butterfly one" />
          <span className="sr-butterfly two" />
        </div>
      )}
      <div className={`sr-season-deco ${season}`} aria-hidden>
        <span />
        <span />
        <span />
        <span />
      </div>
      {night !== null && (
        <div className="sr-night" aria-hidden>
          <span className="sr-night-moon" />
          <span>La nuit passe... Jour {night}</span>
        </div>
      )}
      <header className="sr-head">
        <button type="button" className="sr-btn small" onClick={goMenu}>
          Menu
        </button>
        <div className="sr-title">
          <h1>La Saison des Radis</h1>
          <p>
            {garden.weather === "pluie" ? <RainIcon /> : <SunIcon />}
            Jour {garden.day} · {SEASON_NAMES[season]} · {garden.weather === "pluie" ? "Pluie" : "Soleil"}
          </p>
        </div>
        <button type="button" className="sr-btn small" onClick={toggleSound}>
          {soundLabel}
        </button>
      </header>

      <div className="sr-stats">
        <span className="sr-stat">
          Pièces <b data-testid="coins">{garden.coins}</b>
        </span>
        <span className="sr-stat">
          Arrosoir <b data-testid="water-left">{garden.waterLeft}/{waterCapacity(garden)}</b>
        </span>
        <span className="sr-stat">
          Récoltes <b data-testid="harvest-count">{garden.totalHarvested}</b>
        </span>
        <span className="sr-stat sr-level" data-testid="garden-level">
          Niv. {level.level} · {level.title}
        </span>
      </div>

      {garden.totalHarvested > 0 && (
        <section className="sr-harvests" aria-label="Récoltes par légume">
          {CROP_ORDER.filter((id) => garden.harvests[id] > 0).map((id) => (
            <span key={id} className="sr-harvest" data-harvest={id}>
              {CROPS[id].name} <b>{garden.harvests[id]}</b>
            </span>
          ))}
        </section>
      )}

      <p className="sr-tomorrow">
        Demain : {tomorrowSeason !== season ? `${SEASON_NAMES[tomorrowSeason]}, ` : ""}
        {weatherForDay(garden.day + 1, garden.seed) === "pluie" ? "Pluie" : "Soleil"}
      </p>

      <div className="sr-bonuses">
        <span className="sr-bonus" data-prime={prime.join(",")}>
          Prime de saison : {prime.map((id) => CROPS[id].name).join(", ")} +50 %
        </span>
        {dayEvent && (
          <span className="sr-bonus event" data-event={dayEvent.id}>
            {dayEvent.name} : {dayEvent.short}
          </span>
        )}
        <span className="sr-bonus golden" data-testid="golden-progress">
          Récolte dorée : {golden.done}/{golden.every}
        </span>
      </div>

      {!save.relaxed && (
        <>
          <p className="sr-objective">{objectiveText(garden)}</p>

          <section className="sr-quests" aria-label="Quêtes du jour">
            {questList(garden).map((quest) => (
              <div
                key={quest.id}
                className="sr-quest"
                data-quest={quest.id}
                data-done={quest.done}
                data-claimed={quest.claimed}
              >
                <span className="sr-quest-text">{quest.label}</span>
                <span className="sr-quest-count">
                  {quest.count}/{quest.target}
                </span>
                <button
                  type="button"
                  className="sr-btn tiny"
                  disabled={!quest.done || quest.claimed}
                  aria-label={
                    quest.claimed
                      ? `${quest.label}, quête réclamée`
                      : `${quest.label}, réclamer ${quest.reward} pièces`
                  }
                  onClick={() => handleClaim(quest.id)}
                >
                  {quest.claimed ? "Reçue" : `+${quest.reward}`}
                </button>
              </div>
            ))}
          </section>
        </>
      )}

      <div className="sr-water-row">
        <button
          type="button"
          className="sr-btn small sr-water-all"
          data-testid="water-all"
          onClick={handleWaterAll}
        >
          Arroser tout
        </button>
        <span className="sr-water-hint">Une goutte par parcelle assoiffée</span>
      </div>

      <section className={`sr-plots${garden.unlockedPlots > 6 ? " wide" : ""}`} aria-label="Parcelles du potager">
        {garden.plots.slice(0, garden.unlockedPlots).map((plot, index) => {
          const ready = plot ? isReady(plot) : false;
          const crop = plot ? CROPS[plot.crop] : null;
          const stage = !plot ? "" : ready ? "ready" : plot.growth === 0 ? "seed" : "sprout";
          const scale = plot ? (ready ? 1 : 0.52 + 0.42 * (plot.growth / CROPS[plot.crop].days)) : 1;
          return (
            <button
              key={index}
              type="button"
              className={`sr-plot ${plot ? "planted" : "empty"} ${ready ? "ready" : ""} ${plot?.watered && !ready ? "watered" : ""}`}
              data-plot-index={index}
              data-crop={plot?.crop ?? ""}
              data-stage={stage}
              data-growth={plot ? String(plot.growth) : ""}
              data-watered={plot?.watered ? "true" : "false"}
              data-ready={ready ? "true" : "false"}
              aria-label={plotLabel(plot, index, plot ? undefined : selectedSeed)}
              onClick={() => handlePlot(index)}
            >
              <span className="sr-plot-ground" aria-hidden />
              {plot && crop ? (
                <>
                  {stage === "seed" ? (
                    <span className="sr-seedling" aria-hidden />
                  ) : (
                    <CropIcon crop={plot.crop} scale={scale} ready={ready} />
                  )}
                  <span className="sr-plot-label">
                    {crop.name} {ready ? `${cropAgree(plot.crop, "prêt", "prête")} !` : `${plot.growth}/${crop.days}`}
                  </span>
                  {plot.watered && !ready && <span className="sr-drop" aria-hidden>💧</span>}
                </>
              ) : (
                <span className="sr-plot-empty">
                  <span aria-hidden>+</span>
                  Parcelle {index + 1}
                </span>
              )}
            </button>
          );
        })}
      </section>

      <section className="sr-seeds" aria-label="Graines disponibles">
        {CROP_ORDER.map((cropId) => {
          const crop = CROPS[cropId];
          const unlocked = isCropUnlocked(cropId, garden.totalHarvested);
          const selected = selectedSeed === cropId;
          return (
            <button
              key={cropId}
              type="button"
              className={`sr-seed ${selected ? "selected" : ""} ${unlocked ? "" : "locked"}`}
              data-seed={cropId}
              data-unlocked={unlocked ? "true" : "false"}
              disabled={!unlocked}
              aria-label={unlocked ? `${crop.name}, graine ${pieces(seedCostFor(garden, cropId))}, pousse en ${crop.days} jours` : `${crop.name}, ${cropAgree(cropId, "débloqué", "débloquée")} après ${crop.unlockAt} récoltes`}
              aria-pressed={selected}
              onClick={() => handleSelectSeed(cropId)}
            >
              <span className="sr-seed-icon">
                <CropIcon crop={cropId} scale={0.62} />
              </span>
              <span className="sr-seed-text">
                <b>{crop.name}</b>
                <small>{unlocked ? `${pieces(seedCostFor(garden, cropId))} · ${crop.days} j` : `${crop.unlockAt} récoltes`}</small>
              </span>
            </button>
          );
        })}
      </section>

      {animals.length > 0 && (
        <div className="sr-animals">
          {animals.map((animal) => (
            <button
              key={animal}
              type="button"
              className="sr-animal"
              data-animal={animal}
              data-mood={animalMood[animal] ? "heureux" : "calme"}
              aria-label={ANIMAL_LABELS[animal]}
              onClick={() => handleAnimal(animal)}
            >
              <span className={`sr-animal-body ${animal}`} aria-hidden />
              {animalMood[animal] && (
                <span className="sr-animal-heart" aria-hidden>
                  ♥
                </span>
              )}
            </button>
          ))}
        </div>
      )}

      {goldenBurst && (
        <p className="sr-golden-burst" key={goldenBurst.key} role="status">
          +{goldenBurst.amount} pièces dorées
        </p>
      )}

      <div className="sr-bottom">
        <div className="sr-bottom-actions">
          <button type="button" className="sr-btn primary sr-sleep" onClick={handleSleep}>
            Dormir
          </button>
          <button
            type="button"
            className="sr-btn"
            ref={notebookBtnRef}
            onClick={() => setShowNotebook(true)}
          >
            Carnet
            {readyRecipes > 0 && (
              <span className="sr-badge" aria-hidden>
                {readyRecipes}
              </span>
            )}
          </button>
        </div>
        <p className="sr-message" role="status" aria-live="polite">
          {message || "Choisissez une graine puis touchez une parcelle vide."}
        </p>
      </div>

      {showNotebook && (
        <Modal
          title="Carnet de recettes"
          description="Cuisinez vos récoltes cumulées : chaque recette donne des pièces, et certaines ouvrent une parcelle."
          onClose={() => setShowNotebook(false)}
          returnFocusRef={notebookBtnRef}
        >
          <ul className="sr-recipes">
            {RECIPES.map((recipe) => {
              const progress = recipeProgress(garden, recipe);
              const recipeCoins = recipe.coins + (dayEvent?.id === "fete" ? 5 : 0);
              return (
                <li
                  key={recipe.id}
                  className="sr-recipe"
                  data-recipe={recipe.id}
                  data-ready={progress.ready}
                  data-done={progress.done}
                >
                  <div className="sr-recipe-head">
                    <img
                      className="sr-recipe-img"
                      src={`${import.meta.env.BASE_URL}images/recettes/${recipe.id}.webp`}
                      alt=""
                      width={48}
                      height={48}
                      loading="lazy"
                    />
                    <div className="sr-recipe-title">
                      <b>{recipe.name}</b>
                      <span>
                        {recipeCoins} pièces{recipe.plot ? " + 1 parcelle" : ""}
                      </span>
                    </div>
                  </div>
                  <p className="sr-recipe-needs">
                    {progress.parts.map((part) => `${CROPS[part.crop].name} ${part.have}/${part.need}`).join(" · ")}
                  </p>
                  <button
                    type="button"
                    className="sr-btn small"
                    disabled={!progress.ready || progress.done}
                    aria-label={
                      progress.done
                        ? `${recipe.name}, déjà ${recipeAgree(recipe, "préparé", "préparée")}`
                        : progress.ready
                          ? `Préparer ${recipe.name}`
                          : `${recipe.name}, ingrédients manquants`
                    }
                    onClick={() => handleCook(recipe.id)}
                  >
                    {progress.done ? recipeAgree(recipe, "Fait", "Faite") : "Préparer"}
                  </button>
                </li>
              );
            })}
          </ul>

          <h3 className="sr-section-title">
            Journal de saison <span>{garden.journal.length}/{JOURNAL_MAX}</span>
          </h3>
          {garden.journal.length === 0 ? (
            <p className="sr-journal-empty">Le journal s'écrit après chaque nuit.</p>
          ) : (
            <ul className="sr-journal">
              {[...garden.journal].reverse().map((entry) => (
                <li key={entry.day} data-journal={entry.day}>
                  <b>Jour {entry.day}</b>
                  <span>
                    {entry.weather === "pluie" ? "Pluie" : "Soleil"} · {entry.grown} pousse
                    {entry.grown > 1 ? "s" : ""} · {entry.harvested} récolte
                    {entry.harvested > 1 ? "s" : ""}
                  </span>
                </li>
              ))}
            </ul>
          )}

          <h3 className="sr-section-title">
            Trophées <span>{earnedTrophies}/{TROPHIES.length}</span>
          </h3>
          <ul className="sr-trophies">
            {trophies.map((trophy) => (
              <li key={trophy.id} className="sr-trophy" data-trophy={trophy.id} data-earned={trophy.earned}>
                <span className="sr-trophy-mark" aria-hidden>
                  {trophy.earned ? "★" : "☆"}
                </span>
                <span className="sr-trophy-text">
                  <b>{trophy.name}</b>
                  <small>{trophy.hint}</small>
                </span>
              </li>
            ))}
          </ul>

          <h3 className="sr-section-title">Boutique du potager</h3>
          <div className="sr-shop-row">
            <button
              type="button"
              className="sr-btn small"
              disabled={canCost === null || garden.coins < canCost}
              aria-label={
                canCost === null
                  ? "Arrosoir, déjà au maximum"
                  : `Arrosoir +1 goutte, ${canCost} pièces`
              }
              onClick={handleBuyCan}
            >
              Arrosoir +1 goutte ({canCost === null ? "au maximum" : `${canCost} pièces`})
            </button>
            <span className="sr-shop-level">
              Niveau {garden.upgrades.can}/{CAN_MAX}
            </span>
          </div>

          <div className="sr-dialog-actions">
            <button type="button" className="sr-btn" onClick={() => setShowNotebook(false)}>
              Fermer
            </button>
          </div>
        </Modal>
      )}
    </main>
  );
}
