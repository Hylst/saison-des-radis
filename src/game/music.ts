/** Petite boucle d'ambiance du potager, jouee en Web Audio sur une gamme pentatonique. */
export interface MusicNote {
  step: number;
  freq: number;
  duration: number;
  velocity: number;
  bass?: number;
  chord?: number[];
  bird?: boolean;
}

const SCALE = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25];
export type MusicMood = "printemps" | "ete" | "automne" | "hiver";
const SEASON_BASS: Record<MusicMood, number> = {
  printemps: 130.81,
  ete: 146.83,
  automne: 116.54,
  hiver: 98.0,
};
const PATTERN = [0, 2, 4, 2, 1, 3, 5, 3, 0, 2, 4, 2, 3, 1, 2, 0];
const CHORDS: Record<number, number[]> = {
  0: [261.63, 329.63, 392.0],
  8: [293.66, 349.23, 440.0],
};

export const MUSIC_STEPS = PATTERN.length;
export const MUSIC_INTERVAL_MS = 780;

export function noteAt(step: number, mood: MusicMood = "printemps"): MusicNote {
  const index = ((step % MUSIC_STEPS) + MUSIC_STEPS) % MUSIC_STEPS;
  const degree = PATTERN[index];
  return {
    step: index,
    freq: SCALE[degree],
    duration: 1.15,
    velocity: index % 8 === 0 ? 0.05 : 0.032,
    bass: index % 4 === 0 ? SEASON_BASS[mood] ?? SEASON_BASS.printemps : undefined,
    chord: CHORDS[index],
    bird: index === 5 || index === 13,
  };
}
