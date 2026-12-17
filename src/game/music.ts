/** Petite boucle d'ambiance du potager, jouee en Web Audio sur une gamme pentatonique. */
export interface MusicNote {
  step: number;
  freq: number;
  duration: number;
  velocity: number;
  bass?: number;
}

const SCALE = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25];
const BASS = 130.81;
const PATTERN = [0, 2, 4, 2, 1, 3, 5, 3, 0, 2, 4, 2, 3, 1, 2, 0];

export const MUSIC_STEPS = PATTERN.length;
export const MUSIC_INTERVAL_MS = 780;

export function noteAt(step: number): MusicNote {
  const index = ((step % MUSIC_STEPS) + MUSIC_STEPS) % MUSIC_STEPS;
  const degree = PATTERN[index];
  return {
    step: index,
    freq: SCALE[degree],
    duration: 1.15,
    velocity: index % 8 === 0 ? 0.05 : 0.032,
    bass: index % 4 === 0 ? BASS : undefined,
  };
}
