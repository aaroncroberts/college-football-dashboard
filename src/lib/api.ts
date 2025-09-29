import { Game } from "@/types";

// Base URL should NOT include /v1 because we append paths directly.
const BASE_URL = "https://api.collegefootballdata.com";

async function fetcher(path: string, apiKey: string) {
  const key = apiKey?.trim() ?? "";
  const url = `${BASE_URL}${path.startsWith('/') ? path : `/${path}`}`;
  console.log(`Fetching ${url} with key length ${key.length}`);
  const res = await fetch(url, {
    headers: {
      Authorization: `Bearer ${key}`,
      Accept: "application/json",
    },
  });

  if (!res.ok) {
    console.error("API Error:", res.status, res.statusText);
    if (res.status === 401) {
      try {
        // Guard for Node test environment where localStorage is undefined
        if (typeof globalThis !== 'undefined' && 'localStorage' in globalThis) {
          (globalThis as unknown as { localStorage?: Storage }).localStorage?.removeItem("cfb-api-key");
        }
      } catch { /* ignore */ }
    }
    const error = new Error("An error occurred while fetching the data.");
    // @ts-expect-error augment error
    error.info = await res.json().catch(() => res.text());
    // @ts-expect-error augment error
    error.status = res.status;
    throw error;
  }

  const contentType = res.headers.get("content-type");
  if (contentType && contentType.includes("application/json")) {
    return res.json();
  }

  const text = await res.text();
  console.error("API response is not JSON:", text);
  const error = new Error("API response was not in JSON format.");
  // @ts-expect-error augment error
  error.info = text;
  // @ts-expect-error augment error
  error.status = res.status;
  throw error;
}

export async function getCalendar(year: number, apiKey: string) {
  return fetcher(`/calendar?year=${year}`, apiKey);
}

interface RawGame {
  id?: number;
  game_id?: number;
  gameId?: number;
  home_team?: string;
  home_team_name?: string;
  homeTeam?: string;
  away_team?: string;
  away_team_name?: string;
  awayTeam?: string;
}

export async function getGames(
  year: number,
  week: number,
  apiKey: string,
): Promise<Game[]> {
  const raw: RawGame[] = await fetcher(
    `/games?year=${year}&week=${week}`,
    apiKey,
  );
  return raw.map((g: RawGame) => ({
    id: Number(g.id ?? g.game_id ?? g.gameId ?? 0),
    home_team: g.home_team ?? g.home_team_name ?? g.homeTeam ?? "",
    away_team: g.away_team ?? g.away_team_name ?? g.awayTeam ?? "",
  }));
}

export async function getAdvancedBoxScore(gameId: number, apiKey: string) {
  try {
    return await fetcher(`/game/box/advanced?gameId=${gameId}`, apiKey);
  } catch (e) {
    const err = e as { status?: number };
    if (err.status === 400) {
      return null; // Not available
    }
    throw e;
  }
}

export async function getTeams(apiKey: string) {
  return fetcher(`/teams`, apiKey);
}

export async function getDrives(
  year: number,
  week: number,
  team: string,
  apiKey: string,
) {
  const raw = await fetcher(`/drives?year=${year}&week=${week}&team=${encodeURIComponent(team)}` , apiKey);
  // Attempt to normalize drives to include game_id when available.
  return Array.isArray(raw)
    ? raw.map((d) => ({
        ...d,
        game_id: d.game_id ?? d.gameId ?? d.id ?? undefined,
      }))
    : raw;
}

export async function getPlayStats(
  year: number,
  week: number,
  gameId: number,
  apiKey: string,
) {
  try {
    const raw = await fetcher(
      `/plays?year=${year}&week=${week}&gameId=${gameId}`,
      apiKey,
    );
    return Array.isArray(raw)
      ? raw.map((p) => ({
          ...p,
          game_id: p.game_id ?? p.gameId ?? gameId,
        }))
      : raw;
  } catch (e) {
    const err = e as { status?: number };
    if (err.status === 400) {
      return [];
    }
    throw e;
  }
}
