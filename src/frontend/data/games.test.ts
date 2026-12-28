import { describe, expect, it } from "vitest";
import { findGame, groupGamesByCategory, isInMenu, resolveGameStabilityStatus } from "./games";

describe("game registry", () => {
  it.each([
    ["bubble-pop", "/games/bubble-pop"],
    ["who-is-this", "/games/who-is-this"],
  ])("keeps archived compatibility entry %s routable but hidden from menus", (gameId, route) => {
    const game = findGame(gameId);

    expect(game?.route).toBe(route);
    expect(game && resolveGameStabilityStatus(game)).toBe("archived");
    expect(game?.tags).toContain("hidden-from-menu");
    expect(groupGamesByCategory().flatMap((group) => group.games)).not.toContainEqual(game);
  });

  it("shows unreleased games only in test builds from develop", () => {
    for (const id of [
      "pony-wants",
      "repeat-pony",
      "column-math",
      "pony-dance",
      "brush-teeth",
      "feed-pony",
      "comb-pony",
      "pony-housekeeper",
    ]) {
      const game = findGame(id)!;
      expect(game.tags).toContain("unreleased");
      expect(isInMenu(game, false)).toBe(false);
      expect(isInMenu(game, true)).toBe(true);
      const inMenu = (show: boolean) =>
        groupGamesByCategory(undefined, { showUnreleased: show }).flatMap((group) => group.games);
      expect(inMenu(false)).not.toContainEqual(game);
      expect(inMenu(true)).toContainEqual(game);
      // Still routable by link in every build.
      expect(game.route).toBe(`/games/${id}`);
    }
    // Old compatibility entries stay out of every menu.
    expect(isInMenu(findGame("bubble-pop")!, true)).toBe(false);
  });

  it("keeps reading and action-task copy aligned with the games", () => {
    const choosePicture = findGame("choose-picture");
    const objectAction = findGame("object-action");

    expect(choosePicture?.description).toContain("Прочитай слово");
    expect(choosePicture?.description).toContain("название цели не озвучивается");
    expect(choosePicture?.description).not.toContain("Слушай");
    expect(choosePicture?.skills).toEqual(["vocabulary", "choice", "visual-search"]);
    expect(objectAction).toMatchObject({
      title: "Покажи действие",
      selfDescription: "Покажи названное действие.",
    });
  });

  it("describes functional AAC choices as valid communication", () => {
    const miniDialog = findGame("mini-dialog");
    const socialPhrases = findGame("social-phrases");

    // Testers' scheme (2026-11-08): Mira speaks, the child picks the polite reply.
    expect(miniDialog?.description).toContain("привет, пока, спасибо или пожалуйста");
    // Testers (2026-11-08): a board of everyday phrases with pictures.
    expect(socialPhrases?.description).toContain("Любая карточка — сообщение");
  });

  it("records TypeWord as a guided choice between large letter buttons", () => {
    expect(findGame("type-word")).toMatchObject({
      description:
        "Собирай короткие слова по одной букве, каждый раз выбирая следующую из 2–4 крупных кнопок.",
      minTargetSizePx: 120,
    });
  });

  it("keeps WhoIsThis copy aligned with its MatchSame compatibility target", () => {
    const matchSame = findGame("match-same");
    const whoIsThis = findGame("who-is-this");

    expect(whoIsThis).toMatchObject({
      title: matchSame?.title,
      description: matchSame?.description,
      selfDescription: matchSame?.selfDescription,
      category: matchSame?.category,
      icon: matchSame?.icon,
      skills: matchSame?.skills,
      status: matchSame?.status,
      recommendedSessionSeconds: matchSame?.recommendedSessionSeconds,
      minTargetSizePx: matchSame?.minTargetSizePx,
      defaultDwellMs: matchSame?.defaultDwellMs,
    });
  });
});
