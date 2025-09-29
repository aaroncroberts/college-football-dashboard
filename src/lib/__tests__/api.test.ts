import { describe, it, beforeEach, afterAll, assert } from "node:test";
import { getTeams, getCalendar, getGames, getAdvancedBoxScore } from "../api";

// Minimal Response polyfill for node.
class MockResponse {
  constructor(
    public body: unknown,
    public status: number,
    public statusText: string = "",
    public headers = {},
  ) {}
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

interface LastFetch {
  url: string;
  init?: RequestInit;
}

// Helper to build a fetch mock that returns different responses based on URL.
function createMockFetch(
  mockData: Record<
    string,
    { body: unknown; status: number; statusText?: string }
  >,
) {
  return async (
    input: RequestInfo,
    init?: RequestInit,
  ): Promise<MockResponse> => {
    const url = typeof input === "string" ? input : input.url;
    const key = Object.keys(mockData).find((k) => url.includes(k));
    const res = key
      ? mockData[key]
      : { body: { error: "Not found" }, status: 404 };
    // Capture headers for assertion if needed.
    // @ts-expect-error: Using globalThis for test inspection
    globalThis.lastFetch = { url, init };
    return new MockResponse(res.body, res.status, res.statusText);
  };
}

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
const mockDataUnauthorized = {
  "/teams": {
    body: { error: "Unauthorized" },
    status: 401,
    statusText: "Unauthorized",
  },
};
const mockDataBadRequest = {
  "/calendar": {
    body: { error: "Bad Request" },
    status: 400,
    statusText: "Bad Request",
  },
};

let originalFetch: typeof globalThis.fetch;

describe("API data tier", () => {
  beforeEach(() => {
    // Default to success responses unless overridden in individual tests.
    originalFetch = globalThis.fetch;
    globalThis.fetch = createMockFetch(mockDataSuccess);
  });
  afterAll(() => {
    globalThis.fetch = originalFetch;
  });

  it("should fetch teams successfully", async () => {
    const teams = await getTeams("testKey");
    assert.equal(Array.isArray(teams), true);
    assert.equal(teams.length, 2);
    assert.match(teams[0].school, /Alabama/);
    // Verify Authorization header
    const last = (globalThis as { lastFetch: LastFetch }).lastFetch;
    assert.equal(last.init?.headers?.Authorization, "Bearer testKey");
  });

  it("should throw error on unauthorized teams request", async () => {
    globalThis.fetch = createMockFetch(mockDataUnauthorized);
    try {
      await getTeams("badKey");
      assert.fail("Expected error to be thrown");
    } catch (err: unknown) {
      assert.instanceOf(err, Error);
      assert.equal((err as Error & { status: number }).status, 401);
      assert.match(
        (err as Error & { info: { error: string } }).info.error,
        /Unauthorized/,
      );
    }
  });

  it("should fetch advanced box score successfully", async () => {
    const boxScore = await getAdvancedBoxScore(123, "testKey");
    assert.equal(Array.isArray(boxScore.teams), true);
    assert.equal(boxScore.teams[0].team_id, 1);
    const last = (globalThis as { lastFetch: LastFetch }).lastFetch;
    assert.equal(last.init?.headers?.Authorization, "Bearer testKey");
  });

  it("should throw error on bad request for calendar", async () => {
    globalThis.fetch = createMockFetch(mockDataBadRequest);
    try {
      await getCalendar(2024, "testKey");
      assert.fail("Expected error to be thrown");
    } catch (err: unknown) {
      assert.instanceOf(err, Error);
      assert.equal((err as Error & { status: number }).status, 400);
      assert.match(
        (err as Error & { info: { error: string } }).info.error,
        /Bad Request/,
      );
    }
  });

  it("should fetch calendar successfully", async () => {
    const calendar = await getCalendar(2024, "testKey");
    assert.equal(calendar.length, 1);
    assert.match(calendar[0].seasonType, /regular/);
  });

  it("should fetch games successfully", async () => {
    const games = await getGames(2024, 1, "testKey");
    assert.equal(games.length, 1);
    assert.equal(games[0].home_team, "Alabama");
  });

  // New test for mapping with alternate property names
  it("should map games with alternate property names", async () => {
    const altGamesMock = [
      {
        game_id: 202,
        home_team_name: "Texas",
        away_team_name: "Kansas",
        id: 202,
      },
    ];
    globalThis.fetch = createMockFetch({
      "/games": { body: altGamesMock, status: 200 },
    });
    const games = await getGames(2024, 1, "testKey");
    assert.equal(games.length, 1);
    assert.equal(games[0].home_team, "Texas");
    assert.equal(games[0].away_team, "Kansas");
  });
});
