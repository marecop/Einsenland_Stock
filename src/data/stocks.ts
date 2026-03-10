import { Stock } from '../types';

const generateStocks = (): Stock[] => {
  const sectors = ['Tech', 'Medical', 'Industry', 'Airlines', 'Finance', 'Consumer', 'Energy', 'Materials'];
  const currencies = ['ENY', 'USD', 'CNY', 'EUR'];
  const exchanges = { ENY: 'ESE', USD: 'NYSE', CNY: 'SSE', EUR: 'FSE' };
  
  const baseStocks: Stock[] = [
    { symbol: 'MEC', name: 'Marcus Elam Corporation', sector: 'Tech', price: 42.00, bid: 41.98, ask: 42.02, prevClose: 42.00, totalShares: 800000000, freeFloat: 240000000, mu: 0.06, sigma: 0.25, dailyVolume: 0, history: [], currency: 'ENY', exchange: 'ESE' },
    { symbol: 'EMD', name: 'Yellow Medical', sector: 'Medical', price: 25.00, bid: 24.99, ask: 25.01, prevClose: 25.00, totalShares: 1000000000, freeFloat: 400000000, mu: 0.04, sigma: 0.18, dailyVolume: 0, history: [], currency: 'ENY', exchange: 'ESE' },
    { symbol: 'TSIG', name: 'Tsing Shing Industry Corporation', sector: 'Industry', price: 18.00, bid: 17.99, ask: 18.01, prevClose: 18.00, totalShares: 1200000000, freeFloat: 360000000, mu: 0.03, sigma: 0.22, dailyVolume: 0, history: [], currency: 'ENY', exchange: 'ESE' },
    { symbol: 'YAI', name: 'Yellow Airlines', sector: 'Airlines', price: 9.00, bid: 8.99, ask: 9.01, prevClose: 9.00, totalShares: 2000000000, freeFloat: 600000000, mu: 0.02, sigma: 0.35, dailyVolume: 0, history: [], currency: 'ENY', exchange: 'ESE' },
  ];

  const generated: Stock[] = [];
  const prefixes = ['Global', 'Apex', 'Nexus', 'Quantum', 'Stellar', 'Nova', 'Prime', 'Vertex', 'Horizon', 'Pioneer', 'Summit', 'Zenith', 'Aura', 'Crest', 'Echo'];
  const suffixes = ['Corp', 'Inc', 'Ltd', 'Group', 'Holdings', 'Technologies', 'Solutions', 'Dynamics', 'Systems', 'Enterprises'];

  for (let i = 0; i < 50; i++) {
    const sector = sectors[Math.floor(Math.random() * sectors.length)];
    const currency = currencies[Math.floor(Math.random() * currencies.length)];
    const exchange = exchanges[currency as keyof typeof exchanges];
    const name = `${prefixes[Math.floor(Math.random() * prefixes.length)]} ${sector} ${suffixes[Math.floor(Math.random() * suffixes.length)]}`;
    const symbol = name.split(' ').map(w => w[0]).join('').toUpperCase() + (Math.floor(Math.random() * 900) + 100);
    const price = Math.round((Math.random() * 200 + 10) * 100) / 100;
    const totalShares = Math.floor(Math.random() * 5000000000 + 100000000);
    const freeFloat = Math.floor(totalShares * (Math.random() * 0.6 + 0.2));
    
    generated.push({
      symbol,
      name,
      sector,
      price,
      bid: price - 0.02,
      ask: price + 0.02,
      prevClose: price,
      totalShares,
      freeFloat,
      mu: Math.random() * 0.08 - 0.02,
      sigma: Math.random() * 0.3 + 0.1,
      dailyVolume: 0,
      history: [],
      currency,
      exchange
    });
  }

  const allStocks = [...baseStocks, ...generated];
  const now = Date.now();
  allStocks.forEach(s => {
    s.history = [{ time: now, price: s.price }];
  });

  return allStocks;
};

export const INITIAL_STOCKS = generateStocks();
