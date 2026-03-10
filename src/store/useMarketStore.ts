import { create } from 'zustand';
import { Stock, Portfolio, MarketEvent, Order } from '../types';
import { INITIAL_STOCKS } from '../data/stocks';
import { EXCHANGE_RATES } from '../lib/utils';

const BASE_MARKET_CAP = INITIAL_STOCKS.reduce((acc, s) => acc + s.price * s.freeFloat, 0);

interface MarketState {
  language: 'en' | 'zh';
  displayCurrency: 'ENY' | 'CNY' | 'USD' | 'EUR';
  speedMultiplier: number;
  stocks: Stock[];
  index: number;
  indexHistory: { time: number; price: number }[];
  portfolio: Portfolio;
  events: MarketEvent[];
  orders: Order[];
  time: number;
  isRunning: boolean;
  watchlist: string[];
  setLanguage: (lang: 'en' | 'zh') => void;
  setDisplayCurrency: (currency: 'ENY' | 'CNY' | 'USD' | 'EUR') => void;
  setSpeedMultiplier: (speed: number) => void;
  setTime: (time: number) => void;
  tick: () => void;
  toggleSimulation: () => void;
  placeOrder: (symbol: string, type: 'BUY' | 'SELL', shares: number) => void;
  addToWatchlist: (symbol: string) => void;
  removeFromWatchlist: (symbol: string) => void;
}

function randomNormal() {
  let u = 0, v = 0;
  while(u === 0) u = Math.random();
  while(v === 0) v = Math.random();
  return Math.sqrt( -2.0 * Math.log( u ) ) * Math.cos( 2.0 * Math.PI * v );
}

export const useMarketStore = create<MarketState>((set, get) => ({
  language: 'en',
  displayCurrency: 'ENY',
  speedMultiplier: 1, // 1x real time by default
  stocks: INITIAL_STOCKS,
  index: 1000,
  indexHistory: [{ time: Date.now(), price: 1000 }],
  portfolio: {
    cash: 1000000, // 1M ENY
    holdings: {},
  },
  events: [],
  orders: [],
  time: Date.now(),
  isRunning: false,
  watchlist: JSON.parse(localStorage.getItem('watchlist') || 'null') || ['MEC', 'EMD', 'TSIG', 'YAI'],

  setLanguage: (lang) => set({ language: lang }),
  setDisplayCurrency: (currency) => set({ displayCurrency: currency }),
  setSpeedMultiplier: (speed) => set({ speedMultiplier: speed }),
  setTime: (time) => set({ time }),

  toggleSimulation: () => set((state) => ({ isRunning: !state.isRunning })),

  addToWatchlist: (symbol) => set((state) => {
    if (state.watchlist.includes(symbol)) return state;
    const newWatchlist = [...state.watchlist, symbol];
    localStorage.setItem('watchlist', JSON.stringify(newWatchlist));
    return { watchlist: newWatchlist };
  }),

  removeFromWatchlist: (symbol) => set((state) => {
    const newWatchlist = state.watchlist.filter(s => s !== symbol);
    localStorage.setItem('watchlist', JSON.stringify(newWatchlist));
    return { watchlist: newWatchlist };
  }),

  placeOrder: (symbol, type, shares) => {
    const state = get();
    const stock = state.stocks.find(s => s.symbol === symbol);
    if (!stock || shares <= 0) return;

    const executionPrice = type === 'BUY' ? stock.ask : stock.bid;
    const valueInNative = shares * executionPrice;
    
    // Convert to ENY for portfolio deduction
    const rateToENY = 1 / EXCHANGE_RATES[stock.currency];
    const valueInENY = valueInNative * rateToENY;
    
    const exchangeFee = valueInENY * 0.0002;
    const clearingFee = valueInENY * 0.00005;
    const stampDuty = type === 'SELL' ? valueInENY * 0.0005 : 0;
    const totalFeesENY = exchangeFee + clearingFee + stampDuty;

    const portfolio = { ...state.portfolio };
    const holdings = { ...portfolio.holdings };
    const currentHolding = holdings[symbol] || { symbol, shares: 0, avgPrice: 0 };

    let status: 'FILLED' | 'REJECTED' = 'REJECTED';

    if (type === 'BUY') {
      const totalCostENY = valueInENY + totalFeesENY;
      if (portfolio.cash >= totalCostENY) {
        portfolio.cash -= totalCostENY;
        const newTotalShares = currentHolding.shares + shares;
        // avgPrice is stored in ENY
        const newAvgPriceENY = ((currentHolding.shares * currentHolding.avgPrice) + totalCostENY) / newTotalShares;
        holdings[symbol] = { symbol, shares: newTotalShares, avgPrice: newAvgPriceENY };
        status = 'FILLED';
      }
    } else {
      if (currentHolding.shares >= shares) {
        const totalRevenueENY = valueInENY - totalFeesENY;
        portfolio.cash += totalRevenueENY;
        const newTotalShares = currentHolding.shares - shares;
        if (newTotalShares === 0) {
          delete holdings[symbol];
        } else {
          holdings[symbol] = { ...currentHolding, shares: newTotalShares };
        }
        status = 'FILLED';
      }
    }

    if (status === 'FILLED') {
      set({
        portfolio: { ...portfolio, holdings },
        orders: [{ id: Math.random().toString(36).substr(2, 9), symbol, type, shares, price: executionPrice, status, time: state.time }, ...state.orders].slice(0, 100)
      });
    }
  },

  tick: () => {
    const state = get();
    const simulatedDeltaMs = 1000 * state.speedMultiplier;
    const newTime = state.time + simulatedDeltaMs;
    const dt_years = simulatedDeltaMs / (252 * 86400000); // Trading years
    
    const newEvents: MarketEvent[] = [];
    
    // Adjust probabilities based on delta time. 
    // Original probabilities were per day (86400000 ms).
    const probScale = simulatedDeltaMs / 86400000;

    let macroImpact = 0;
    if (Math.random() < 0.0001 * probScale) {
      macroImpact = (Math.random() * 0.045 + 0.015) * (Math.random() > 0.5 ? 1 : -1);
      newEvents.push({
        id: Math.random().toString(36).substr(2, 9),
        time: newTime,
        type: 'MACRO',
        impact: macroImpact,
        description: `Macro event: ${macroImpact > 0 ? 'Positive' : 'Negative'} economic data released.`
      });
    }

    const industryImpacts: Record<string, number> = {};
    const sectors = [...new Set(state.stocks.map(s => s.sector))];
    sectors.forEach(sector => {
      if (Math.random() < 0.0005 * probScale) {
        const impact = (Math.random() * 0.08 + 0.02) * (Math.random() > 0.5 ? 1 : -1);
        industryImpacts[sector] = impact;
        newEvents.push({
          id: Math.random().toString(36).substr(2, 9),
          time: newTime,
          type: 'INDUSTRY',
          target: sector,
          impact,
          description: `Industry event for ${sector}: ${impact > 0 ? 'Favorable' : 'Unfavorable'} regulations.`
        });
      }
    });

    const newStocks = state.stocks.map(stock => {
      let companyImpact = 0;
      if (Math.random() < 0.001 * probScale) {
        companyImpact = (Math.random() * 0.15 + 0.05) * (Math.random() > 0.5 ? 1 : -1);
        newEvents.push({
          id: Math.random().toString(36).substr(2, 9),
          time: newTime,
          type: 'COMPANY',
          target: stock.symbol,
          impact: companyImpact,
          description: `Company news for ${stock.symbol}: ${companyImpact > 0 ? 'Earnings beat' : 'Earnings miss'}.`
        });
      }

      const mu_dt = Math.log(1 + stock.mu) * dt_years;
      const sigma_dt = stock.sigma * Math.sqrt(dt_years);
      const epsilon = randomNormal();
      const liquidity_impact_factor = 1 / (1 + Math.log10(stock.freeFloat));
      const k_liquidity = liquidity_impact_factor * 0.5;
      const order_imbalance = randomNormal() * 0.05 * liquidity_impact_factor;

      const totalEventImpact = macroImpact + (industryImpacts[stock.sector] || 0) + companyImpact;
      const event_impact = totalEventImpact !== 0 ? Math.log(1 + totalEventImpact) : 0;

      const r = mu_dt + sigma_dt * epsilon + k_liquidity * order_imbalance + event_impact;
      let newPrice = stock.price * Math.exp(r);

      // Limit to +/- 10% of prevClose
      const maxPrice = stock.prevClose * 1.10;
      const minPrice = stock.prevClose * 0.90;
      newPrice = Math.max(minPrice, Math.min(maxPrice, newPrice));
      newPrice = Math.round(newPrice * 100) / 100;

      // Calculate Bid/Ask Spread based on liquidity
      const spreadPct = 0.001 + (1 - liquidity_impact_factor) * 0.005; // 0.1% to 0.6% spread
      const halfSpread = (newPrice * spreadPct) / 2;
      
      // Add market noise from simulated traders
      const traderNoise = (Math.random() - 0.5) * 0.002;
      newPrice = newPrice * (1 + traderNoise);
      
      let bid = Math.round((newPrice - halfSpread) * 100) / 100;
      let ask = Math.round((newPrice + halfSpread) * 100) / 100;
      
      // Ensure bid/ask don't cross and are at least 0.01 apart
      if (ask <= bid) ask = bid + 0.01;

      // Simulate trading volume
      const volumeSpike = Math.floor(Math.random() * (stock.freeFloat * 0.00005));
      const newVolume = (stock.dailyVolume || 0) + volumeSpike;

      // Update prevClose if a new day has started
      const oldDate = new Date(state.time).getDate();
      const newDate = new Date(newTime).getDate();
      const prevClose = oldDate !== newDate ? stock.price : stock.prevClose;
      const dailyVolume = oldDate !== newDate ? 0 : newVolume;

      // Keep history manageable (e.g., last 1000 points)
      const history = [...stock.history, { time: newTime, price: newPrice }];
      if (history.length > 1000) history.shift();

      return {
        ...stock,
        price: newPrice,
        bid,
        ask,
        prevClose,
        dailyVolume,
        history
      };
    });

    const currentMarketCap = newStocks.reduce((acc, s) => acc + s.price * s.freeFloat, 0);
    const newIndex = (currentMarketCap / BASE_MARKET_CAP) * 1000;
    
    const indexHistory = [...state.indexHistory, { time: newTime, price: newIndex }];
    if (indexHistory.length > 1000) indexHistory.shift();

    set({
      stocks: newStocks,
      index: newIndex,
      indexHistory,
      time: newTime,
      events: [...newEvents, ...state.events].slice(0, 50)
    });
  }
}));
