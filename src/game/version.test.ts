import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { GAME_VERSION } from "./version";

describe("version du jeu", () => {
  it("suit package.json et le format semver", () => {
    const pkg = JSON.parse(readFileSync(new URL("../../package.json", import.meta.url), "utf8")) as { version: string };
    expect(GAME_VERSION).toBe(pkg.version);
    expect(GAME_VERSION).toMatch(/^\d+\.\d+\.\d+$/);
  });
});
