export interface Stock {
  symbol: string;
  name: string;
  sector: string;
  price: number;
  bid: number;
  ask: number;
  prevClose: number;
  totalShares: number;
  freeFloat: number;
  mu: number;
  sigma: number;
  dailyVolume: number;
  history: { time: number; price: number }[];
  currency: string;
  exchange: string;
}

export interface PortfolioItem {
  symbol: string;
  shares: number;
  avgPrice: number;
}

export interface Portfolio {
  cash: number;
  holdings: Record<string, PortfolioItem>;
}

export interface MarketEvent {
  id: string;
  time: number;
  type: 'MACRO' | 'INDUSTRY' | 'COMPANY';
  target?: string;
  impact: number;
  description: string;
}

export interface Order {
  id: string;
  symbol: string;
  type: 'BUY' | 'SELL';
  shares: number;
  price: number;
  status: 'FILLED' | 'REJECTED';
  time: number;
}
