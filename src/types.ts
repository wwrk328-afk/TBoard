export interface MarketData {
  Timestamp: string;
  Open: string;
  High: string;
  Low: string;
  Close: string;
  Volume: string;
  Trend?: string;
  NetChange?: string;
  [key: string]: any;
}

export interface SRLevel {
  price: number;
  count: number;
}

export interface MarketResponse {
  data: MarketData[];
  srLevels: SRLevel[];
}

export type Timeframe = "2h" | "30m" | "3m";

export interface DashboardState {
  timeframe: Timeframe;
  setTimeframe: (tf: Timeframe) => void;
}
