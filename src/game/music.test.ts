import { describe, expect, it } from "vitest";
import { MUSIC_INTERVAL_MS, MUSIC_STEPS, noteAt } from "./music";

describe("musique du potager", () => {
  it("boucle sur un motif deterministe", () => {
    expect(MUSIC_STEPS).toBeGreaterThan(8);
    expect(noteAt(0)).toEqual(noteAt(MUSIC_STEPS));
    expect(noteAt(0)).toEqual(noteAt(MUSIC_STEPS * 3));
    expect(MUSIC_INTERVAL_MS).toBeGreaterThan(400);
    expect(MUSIC_INTERVAL_MS).toBeLessThan(2000);
  });

  it("garde des notes douces et une basse par mesure", () => {
    for (let step = 0; step < MUSIC_STEPS; step += 1) {
      const note = noteAt(step);
      expect(note.freq).toBeGreaterThan(200);
      expect(note.freq).toBeLessThan(900);
      expect(note.duration).toBeGreaterThan(0.5);
      expect(note.velocity).toBeGreaterThan(0);
      expect(note.velocity).toBeLessThanOrEqual(0.06);
      expect(note.bass !== undefined).toBe(step % 4 === 0);
    }
  });

  it("adapte la basse a la saison sans sortir des bornes douces", () => {
    const moods = ["printemps", "ete", "automne", "hiver"] as const;
    const basses = moods.map((mood) => noteAt(0, mood).bass);
    expect(new Set(basses).size).toBe(4);
    for (const mood of moods) {
      for (let step = 0; step < MUSIC_STEPS; step += 1) {
        const note = noteAt(step, mood);
        expect(note.freq).toBeGreaterThan(200);
        expect(note.freq).toBeLessThan(900);
        if (note.bass !== undefined) {
          expect(note.bass).toBeGreaterThan(60);
          expect(note.bass).toBeLessThan(200);
        }
      }
    }
  });

  it("pose un accord par mesure et un pepiement regulier", () => {
    expect(noteAt(0).chord).toHaveLength(3);
    expect(noteAt(8).chord).toHaveLength(3);
    expect(noteAt(1).chord).toBeUndefined();
    expect(noteAt(5).bird).toBe(true);
    expect(noteAt(13).bird).toBe(true);
    expect(noteAt(1).bird).toBeFalsy();
  });
});
