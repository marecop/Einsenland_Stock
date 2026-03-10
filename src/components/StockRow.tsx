import React from 'react';
import { Stock } from '../types';
import { formatPercent, EXCHANGE_RATES } from '../lib/utils';
import { useMarketStore } from '../store/useMarketStore';

export const StockRow: React.FC<{ stock: Stock, isSelected: boolean, onClick: () => void }> = ({ stock, isSelected, onClick }) => {
  const { language, displayCurrency } = useMarketStore();
  const rate = EXCHANGE_RATES[displayCurrency];
  const change = (stock.price - stock.prevClose) / stock.prevClose;
  const isPositive = change >= 0;
  
  return (
    <div 
      onClick={onClick}
      className={`flex items-center justify-between px-4 py-3 cursor-pointer border-b border-[#38383A]/50 hover:bg-[#2C2C2E] transition-colors ${isSelected ? 'bg-[#2C2C2E]' : ''}`}
    >
      <div>
        <div className="font-semibold text-lg">{stock.symbol}</div>
        <div className="text-[#8E8E93] text-xs truncate w-32">{stock.name}</div>
      </div>
      <div className="flex flex-col items-end">
        <div className="font-semibold">{(stock.price * rate).toFixed(2)}</div>
        <div className={`text-xs font-medium px-1.5 py-0.5 rounded-md mt-1 text-white ${isPositive ? 'bg-[#34C759]' : 'bg-[#FF3B30]'}`}>
          {isPositive ? '+' : ''}{formatPercent(change, language)}
        </div>
      </div>
    </div>
  );
}
