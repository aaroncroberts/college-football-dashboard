/* eslint-disable @typescript-eslint/no-require-imports */
const { describe, it, beforeEach, afterAll, assert } = require("node:test");
const {
  getTeams,
  getCalendar,
  getGames,
  getAdvancedBoxScore,
} = require("../api");

// Minimal Response polyfill for Node
class MockResponse {
  constructor(body, status, statusText = "", headers = {}) {
    this.body = body;
    this.status = status;
    this.statusText = statusText;
    this.headers = headers;
  }
  async json() {
    return this.body;
  }
  async text() {
    return typeof this.body === "string"
      ? this.body
      : JSON.stringify(this.body);
  }
  get ok() {
    return this.status >= 200 && this.status < 300;
  }
}

// Helper to build a fetch mock that returns different responses based on URL
function createMockFetch(mockData) {
  return async (input, init) => {
    const url = typeof input === "string" ? input : input.url;
    const key = Object.keys(mockData).find((k) => url.includes(k));
    const res = key
      ? mockData[key]
      : { body: { error: "Not found" }, status: 404 };
    global.lastFetch = { url, init };
    return new MockResponse(res.body, res.status, res.statusText);
  };
}

// Test data
const teamsMock = [
  {
    id: 1,
    school: "University of Alabama",
    abbreviation: "ALB",
    mascots: "Crimson Tide",
    logos: ["logo1.png"],
  },
  {
    id: 2,
    school: "University of Ohio State",
    abbreviation: "OSU",
    mascots: "Buckeyes",
    logos: ["logo2.png"],
  },
];
const boxScoreMock = {
  teams: [
    { team_id: 1, school: "Alabama", points: 30 },
    { team_id: 2, school: "Ohio State", points: 24 },
  ],
};
const calendarMock = [
  {
    season: 2024,
    week: 1,
    seasonType: "regular",
    firstGameStart: "2024-09-01T18:00:00Z",
    lastGameStart: "2024-09-01T21:00:00Z",
  },
];
const gamesMock = [{ id: 101, home_team: "Alabama", away_team: "Ohio State" }];

const mockDataSuccess = {
  "/teams": { body: teamsMock, status: 200 },
  "/calendar": { body: calendarMock, status: 200 },
  "/games": { body: gamesMock, status: 200 },
  "/game/box/advanced": { body: boxScoreMock, status: 200 },
};

let originalFetch;

describe("API model binding and safe property access", () => {
  beforeEach(() => {
    originalFetch = global.fetch;
    global.fetch = createMockFetch(mockDataSuccess);
  });

  afterAll(() => {
    global.fetch = originalFetch;
  });

  it("teams model contains required properties", async () => {
    const teams = await getTeams("testKey");
    assert.ok(Array.isArray(teams));
    teams.forEach((t) => {
      assert.match(t.id, /^\d+$/);
      assert.match(t.school, /Alabama|Ohio State/);
      assert.match(t.abbreviation, /ALB|OSU/);
      assert.ok(Array.isArray(t.logos));
    });
  });

  it("boxScore model contains required properties", async () => {
    const boxScore = await getAdvancedBoxScore(123, "testKey");
    assert.ok(Array.isArray(boxScore.teams));
    boxScore.teams.forEach((t) => {
      assert.match(t.team_id, /^\d+$/);
      assert.match(t.school, /Alabama|Ohio State/);
      assert.match(t.points, /^\d+$/);
    });
  });

  it("calendar model contains required properties", async () => {
    const calendar = await getCalendar(2024, "testKey");
    assert.ok(Array.isArray(calendar));
    calendar.forEach((w) => {
      assert.match(w.season, /^\d{4}$/);
      assert.match(w.week, /^\d+$/);
      assert.match(w.seasonType, /regular|postseason/);
      assert.match(w.firstGameStart, /T/);
    });
  });

  it("games model contains required properties", async () => {
    const games = await getGames(2024, 1, "testKey");
    assert.ok(Array.isArray(games));
    games.forEach((g) => {
      assert.match(g.id, /^\d+$/);
      assert.match(g.home_team, /Alabama|Ohio State/);
      assert.match(g.away_team, /Alabama|Ohio State/);
    });
  });

  it("safe property access works when nested property missing", async () => {
    // Mock an advanced box score with an empty teams array
    global.fetch = createMockFetch({
      "/game/box/advanced": { body: { teams: [] }, status: 200 },
    });
    const boxScore = await getAdvancedBoxScore(999, "testKey");
    assert.ok(Array.isArray(boxScore.teams));
    assert.strictEqual(boxScore.teams.length, 0);
    // Accessing nested property should not throw
    const firstPoints = boxScore.teams[0]?.points;
    assert.strictEqual(firstPoints, undefined);
  });

  it("Authorization header is sent with the API key", async () => {
    const teams = await getTeams("mySecretKey");
    assert.ok(teams);
    const last = global.lastFetch;
    assert.strictEqual(last.init?.headers?.Authorization, "Bearer mySecretKey");
  });

  it("Accept header is set to application/json", async () => {
    const teams = await getTeams("myKey");
    assert.ok(teams);
    const last = global.lastFetch;
    assert.strictEqual(last.init?.headers?.Accept, "application/json");
  });
});
