import React, { useState, useMemo } from 'react';
import { useMarketStore } from '../store/useMarketStore';
import { formatCurrency, formatPercent, formatNumber, EXCHANGE_RATES } from '../lib/utils';
import { t } from '../lib/i18n';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Tooltip } from 'recharts';

const TIMEFRAMES = ['1D', '1W', '1M', '3M', '6M', 'YTD', '1Y', '2Y', '5Y', '10Y', 'ALL'] as const;
type Timeframe = typeof TIMEFRAMES[number];

export default function StockDetail({ symbol }: { symbol: string }) {
  const { stocks, language, time, portfolio, placeOrder, displayCurrency } = useMarketStore();
  const stock = stocks.find(s => s.symbol === symbol);
  const [timeframe, setTimeframe] = useState<Timeframe>('1D');
  const [tradeMode, setTradeMode] = useState<'BUY' | 'SELL' | null>(null);
  const [shares, setShares] = useState('');

  if (!stock) return null;

  const rate = EXCHANGE_RATES[displayCurrency];
  const change = (stock.price - stock.prevClose) / stock.prevClose;
  const isPositive = change >= 0;
  const color = isPositive ? '#34C759' : '#FF3B30';

  // Filter history based on timeframe
  const filteredHistory = useMemo(() => {
    const now = time;
    let cutoff = 0;
    const DAY = 86400000;
    switch (timeframe) {
      case '1D': cutoff = now - DAY; break;
      case '1W': cutoff = now - 7 * DAY; break;
      case '1M': cutoff = now - 30 * DAY; break;
      case '3M': cutoff = now - 90 * DAY; break;
      case '6M': cutoff = now - 180 * DAY; break;
      case 'YTD': 
        const d = new Date(now);
        d.setMonth(0, 1);
        d.setHours(0, 0, 0, 0);
        cutoff = d.getTime();
        break;
      case '1Y': cutoff = now - 365 * DAY; break;
      case '2Y': cutoff = now - 2 * 365 * DAY; break;
      case '5Y': cutoff = now - 5 * 365 * DAY; break;
      case '10Y': cutoff = now - 10 * 365 * DAY; break;
      case 'ALL': cutoff = 0; break;
    }
    return stock.history.filter(h => h.time >= cutoff);
  }, [stock.history, timeframe, time]);

  const chartData = filteredHistory.map(h => ({
    time: h.time,
    price: h.price
  }));

  const minPrice = chartData.length > 0 ? Math.min(...chartData.map(d => d.price)) : stock.price;
  const maxPrice = chartData.length > 0 ? Math.max(...chartData.map(d => d.price)) : stock.price;

  const handleTrade = () => {
    const numShares = parseInt(shares, 10);
    if (numShares > 0 && tradeMode) {
      placeOrder(symbol, tradeMode, numShares);
      setTradeMode(null);
      setShares('');
    }
  };

  const holding = portfolio.holdings[symbol];

  return (
    <div className="flex-1 overflow-y-auto p-8 max-w-5xl mx-auto w-full">
      {/* Header */}
      <div className="mb-6 flex justify-between items-end">
        <div>
          <div className="flex items-baseline gap-3">
            <h1 className="text-4xl font-bold">{stock.symbol}</h1>
            <h2 className="text-xl text-[#8E8E93]">{stock.name}</h2>
          </div>
          <div className="text-[#8E8E93] text-sm mt-1">ESE • {displayCurrency}</div>
        </div>
        <div className="text-right flex items-baseline gap-3">
          <span className="text-4xl font-bold">{(stock.price * rate).toFixed(2)}</span>
          <span className={`text-xl font-medium ${isPositive ? 'text-[#34C759]' : 'text-[#FF3B30]'}`}>
            {isPositive ? '+' : ''}{((stock.price - stock.prevClose) * rate).toFixed(2)}
          </span>
        </div>
      </div>

      {/* Timeframe Selector */}
      <div className="flex gap-2 mb-4 overflow-x-auto pb-2 scrollbar-hide">
        {TIMEFRAMES.map(tf => (
          <button
            key={tf}
            onClick={() => setTimeframe(tf)}
            className={`px-4 py-1.5 text-sm font-medium rounded-full transition-colors whitespace-nowrap ${timeframe === tf ? 'bg-[#38383A] text-white' : 'text-[#8E8E93] hover:text-white'}`}
          >
            {t(tf as any, language)}
          </button>
        ))}
      </div>

      {/* Chart */}
      <div className="h-80 w-full mb-2">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 5, right: 0, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={color} stopOpacity={0.3}/>
                <stop offset="95%" stopColor={color} stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid stroke="#38383A" vertical={true} horizontal={true} />
            <XAxis 
              dataKey="time" 
              stroke="#8E8E93" 
              fontSize={12} 
              tickFormatter={(timeVal) => {
                const d = new Date(timeVal);
                if (timeframe === '1D') return d.getHours().toString();
                return d.toLocaleDateString(language === 'zh' ? 'zh-CN' : 'en-US', { month: 'short', day: 'numeric' });
              }}
              tickMargin={10}
              minTickGap={30}
              axisLine={false}
              tickLine={false}
            />
            <YAxis 
              domain={['dataMin', 'dataMax']} 
              orientation="right" 
              stroke="#8E8E93" 
              fontSize={12}
              tickFormatter={(val) => (val * rate).toFixed(2)}
              axisLine={false}
              tickLine={false}
              tickCount={5}
              width={60}
            />
            <Tooltip 
              contentStyle={{ backgroundColor: '#1C1C1E', border: '1px solid #38383A', borderRadius: '8px', color: '#fff' }}
              itemStyle={{ color: '#fff' }}
              labelFormatter={(label) => new Date(label).toLocaleString(language === 'zh' ? 'zh-CN' : 'en-US')}
              formatter={(value: number) => [(value * rate).toFixed(2), 'Price']}
            />
            <Area type="monotone" dataKey="price" stroke={color} fillOpacity={1} fill="url(#colorPrice)" strokeWidth={2} isAnimationActive={false} />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Stats Grid - Apple Style */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm mb-10 border-t border-b border-[#38383A] py-4">
        <div className="space-y-2 md:border-r border-[#38383A] pr-4">
          <div className="flex justify-between"><span className="text-[#8E8E93]">Bid</span><span className="font-medium">{formatCurrency(stock.bid * rate, language, displayCurrency)}</span></div>
          <div className="flex justify-between"><span className="text-[#8E8E93]">Ask</span><span className="font-medium">{formatCurrency(stock.ask * rate, language, displayCurrency)}</span></div>
          <div className="flex justify-between"><span className="text-[#8E8E93]">{t('open', language)}</span><span className="font-medium">{formatCurrency(stock.prevClose * rate, language, displayCurrency)}</span></div>
        </div>
        <div className="space-y-2 md:border-r border-[#38383A] pr-4 pl-0 md:pl-4">
          <div className="flex justify-between"><span className="text-[#8E8E93]">{t('high', language)}</span><span className="font-medium">{formatCurrency(maxPrice * rate, language, displayCurrency)}</span></div>
          <div className="flex justify-between"><span className="text-[#8E8E93]">{t('low', language)}</span><span className="font-medium">{formatCurrency(minPrice * rate, language, displayCurrency)}</span></div>
          <div className="flex justify-between"><span className="text-[#8E8E93]">{t('vol', language)}</span><span className="font-medium">{formatNumber(stock.dailyVolume || 0, language)}</span></div>
        </div>
        <div className="space-y-2 md:border-r border-[#38383A] pr-4 pl-0 md:pl-4">
          <div className="flex justify-between"><span className="text-[#8E8E93]">{t('pe', language)}</span><span className="font-medium">{(stock.price / (stock.price * 0.05)).toFixed(2)}</span></div>
          <div className="flex justify-between"><span className="text-[#8E8E93]">{t('mkt_cap', language)}</span><span className="font-medium">{formatCurrency(stock.price * stock.totalShares * rate, language, displayCurrency, true)}</span></div>
          <div className="flex justify-between"><span className="text-[#8E8E93]">{t('52w_high', language)}</span><span className="font-medium">{formatCurrency(stock.price * 1.2 * rate, language, displayCurrency)}</span></div>
        </div>
        <div className="space-y-2 pl-0 md:pl-4">
          <div className="flex justify-between"><span className="text-[#8E8E93]">{t('52w_low', language)}</span><span className="font-medium">{formatCurrency(stock.price * 0.8 * rate, language, displayCurrency)}</span></div>
          <div className="flex justify-between"><span className="text-[#8E8E93]">{t('avg_vol', language)}</span><span className="font-medium">{formatNumber(stock.totalShares * 0.015, language)}</span></div>
          <div className="flex justify-between"><span className="text-[#8E8E93]">{t('yield', language)}</span><span className="font-medium">1.25%</span></div>
        </div>
      </div>

      {/* Trading & Portfolio */}
      <div className="bg-[#1C1C1E] rounded-2xl p-6 mb-10">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-bold">{t('portfolio', language)}</h3>
          <div className="flex gap-2">
            <button onClick={() => setTradeMode('BUY')} className="bg-[#34C759] text-white px-6 py-2 rounded-full font-semibold hover:bg-[#34C759]/90 transition-colors">
              {t('buy', language)}
            </button>
            <button onClick={() => setTradeMode('SELL')} className="bg-[#FF3B30] text-white px-6 py-2 rounded-full font-semibold hover:bg-[#FF3B30]/90 transition-colors">
              {t('sell', language)}
            </button>
          </div>
        </div>

        {tradeMode && (
          <div className="bg-[#2C2C2E] p-4 rounded-xl mb-6">
            <h4 className="font-semibold mb-4">{t(tradeMode === 'BUY' ? 'buy' : 'sell', language)} {stock.symbol}</h4>
            <div className="flex gap-4 items-end">
              <div className="flex-1">
                <label className="block text-xs text-[#8E8E93] mb-1">{t('shares', language)}</label>
                <input 
                  type="number" 
                  value={shares}
                  onChange={(e) => setShares(e.target.value)}
                  className="w-full bg-[#1C1C1E] border border-[#38383A] rounded-lg px-4 py-2 text-white focus:outline-none focus:border-[#34C759]"
                  placeholder="0"
                />
              </div>
              <div className="flex-1 pb-2">
                <div className="text-xs text-[#8E8E93]">{t('estimated_value', language)} ({tradeMode === 'BUY' ? 'Ask' : 'Bid'})</div>
                <div className="font-semibold">
                  {formatCurrency((parseInt(shares) || 0) * (tradeMode === 'BUY' ? stock.ask : stock.bid) * rate, language, displayCurrency)}
                  {displayCurrency !== 'ENY' && (
                    <span className="text-xs text-[#8E8E93] ml-2 font-normal">
                      (≈ {formatCurrency((parseInt(shares) || 0) * (tradeMode === 'BUY' ? stock.ask : stock.bid), language, 'ENY')})
                    </span>
                  )}
                </div>
              </div>
              <div className="flex gap-2">
                <button onClick={() => setTradeMode(null)} className="px-4 py-2 rounded-lg text-[#8E8E93] hover:text-white">
                  {t('cancel', language)}
                </button>
                <button onClick={handleTrade} className={`px-6 py-2 rounded-lg font-semibold text-white ${tradeMode === 'BUY' ? 'bg-[#34C759]' : 'bg-[#FF3B30]'}`}>
                  {t('confirm', language)}
                </button>
              </div>
            </div>
          </div>
        )}

        {holding ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <div className="text-xs text-[#8E8E93] mb-1">{t('shares', language)}</div>
              <div className="font-semibold">{formatNumber(holding.shares, language)}</div>
            </div>
            <div>
              <div className="text-xs text-[#8E8E93] mb-1">{t('avg_price', language)}</div>
              <div className="font-semibold">{formatCurrency(holding.avgPrice * rate, language, displayCurrency)}</div>
            </div>
            <div>
              <div className="text-xs text-[#8E8E93] mb-1">{t('market_value', language)}</div>
              <div className="font-semibold">{formatCurrency(holding.shares * stock.price * rate, language, displayCurrency)}</div>
            </div>
            <div>
              <div className="text-xs text-[#8E8E93] mb-1">{t('unrealized_pnl', language)}</div>
              <div className={`font-semibold ${stock.price >= holding.avgPrice ? 'text-[#34C759]' : 'text-[#FF3B30]'}`}>
                {formatPercent((stock.price - holding.avgPrice) / holding.avgPrice, language)}
              </div>
            </div>
          </div>
        ) : (
          <div className="text-[#8E8E93] text-sm">{t('no_positions', language)}</div>
        )}
      </div>
    </div>
  );
}
