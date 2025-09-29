import { describe, it, before } from "node:test";
import * as assert from "node:assert";
import {
  getTeams,
  getCalendar,
  getGames,
  getAdvancedBoxScore,
  getDrives,
  getPlayStats,
} from "../api";
import { Game, Week } from "@/types";

// This test suite runs against the live College Football Data API.
// It requires a valid API key to be set as an environment variable.
const apiKey = process.env.CFB_API_KEY;

// Skip tests if API key is not provided.
const test = apiKey ? it : it.skip;

describe("API Integration Tests (Live)", () => {
  let game: Game | undefined;

  before(async () => {
    if (apiKey) {
      // Fetch a valid game to use in tests that require it.
      const games = await getGames(2023, 1, apiKey);
      if (games.length > 0) {
        game = games[0];
      }
    }
  });

  test("should fetch calendar for a given year", async () => {
    const calendar: Week[] = await getCalendar(2023, apiKey!);
    assert.ok(Array.isArray(calendar), "Calendar should be an array");
    assert.ok(calendar.length > 0, "Calendar should not be empty");
    const week1 = calendar.find((c) => c.week === 1);
    assert.strictEqual(week1?.season, 2023, "Season should be 2023");
  });

  test("should fetch games for a given year and week", async () => {
    const games = await getGames(2023, 1, apiKey!);
    assert.ok(Array.isArray(games), "Games should be an array");
    assert.ok(games.length > 0, "Games array should not be empty");
    const firstGame = games[0];
    assert.ok(firstGame.id, "Game should have an id");
    assert.ok(firstGame.home_team, "Game should have a home_team");
    assert.ok(firstGame.away_team, "Game should have an away_team");
  });

  test("should fetch all teams", async () => {
    const teams = await getTeams(apiKey!);
    assert.ok(Array.isArray(teams), "Teams should be an array");
    assert.ok(teams.length > 0, "Teams array should not be empty");
    const firstTeam = teams[0];
    assert.ok(firstTeam.id, "Team should have an id");
    assert.ok(firstTeam.school, "Team should have a school name");
  });

  test("should attempt advanced box score (may be unavailable)", async () => {
    assert.ok(game?.id, "A valid gameId must be available");
    const boxScore = await getAdvancedBoxScore(game!.id, apiKey!);
    if (boxScore === null) {
      console.warn("Advanced box score not available for this game (400 response) – skipping deeper checks");
      return; // treat as soft pass
    }
    assert.ok(boxScore.teams, "Box score should have teams when available");
  });

  test("should fetch drives for a game", async () => {
    assert.ok(game, "A valid game object must be available to run this test");
    const drives = await getDrives(2023, 1, game!.home_team, apiKey!);
    assert.ok(Array.isArray(drives), "Drives should be an array");
    assert.ok(drives.length > 0, "Drives array should not be empty");
    const firstDrive = drives[0];
    assert.ok(firstDrive.id, "Drive should have an id");
    assert.ok(
      [game!.home_team, game!.away_team].includes(firstDrive.offense),
      "Offense should be one of the participating teams",
    );
  });

  test("should fetch play stats for a game (may be empty if unavailable)", async () => {
    assert.ok(game?.id, "A valid gameId must be available to run this test");
    const plays = await getPlayStats(2023, 1, game!.id, apiKey!);
    assert.ok(Array.isArray(plays), "Plays should be an array");
    if (plays.length === 0) {
      console.warn("No play data returned for this game – treating as soft pass");
      return;
    }
    const firstPlay = plays[0];
    assert.ok(
      firstPlay.id !== undefined && firstPlay.id !== null,
      "Play should have an id",
    );
  });
});
