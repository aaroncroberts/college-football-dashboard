export interface Week {
  season: number;
  week: number;
  seasonType: string;
  firstGameStart: string;
  lastGameStart: string;
}

export interface Game {
  id: number;
  home_team: string;
  away_team: string;
}

export interface Team {
  id: number;
  school: string;
  mascot: string;
  abbreviation: string;
  alt_name_1: string;
  alt_name_2: string;
  alt_name_3: string;
  classification: string;
  conference: string;
  division: string;
  color: string;
  alt_color: string;
  logos: string[];
}

export interface BoxScore {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  teams: any[];
}

export interface Drive {
  id: string; // drive_id
  offense: string;
  start_yardline: number;
  game_id?: number; // used for filtering if needed
}

export interface Play {
  id: string;
  play_text: string;
  game_id?: number;
}
