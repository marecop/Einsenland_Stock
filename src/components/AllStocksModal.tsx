import { X, Plus, Check } from 'lucide-react';
import { useMarketStore } from '../store/useMarketStore';
import { formatPercent } from '../lib/utils';

export default function AllStocksModal({ onClose }: { onClose: () => void }) {
  const { stocks, language, watchlist, addToWatchlist, removeFromWatchlist } = useMarketStore();

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-[#1C1C1E] border border-[#38383A] rounded-2xl w-full max-w-4xl p-6 shadow-2xl max-h-[90vh] flex flex-col">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold">
            {language === 'zh' ? '所有公司' : 'All Companies'}
          </h2>
          <button onClick={onClose} className="text-[#8E8E93] hover:text-white bg-[#2C2C2E] rounded-full p-1">
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <div className="overflow-y-auto flex-1">
          <table className="w-full text-left border-collapse">
            <thead className="sticky top-0 bg-[#1C1C1E] z-10">
              <tr className="text-[#8E8E93] text-sm border-b border-[#38383A]">
                <th className="pb-3 font-medium">{language === 'zh' ? '代码' : 'Symbol'}</th>
                <th className="pb-3 font-medium">{language === 'zh' ? '名称' : 'Name'}</th>
                <th className="pb-3 font-medium">{language === 'zh' ? '涨跌' : 'Change'}</th>
                <th className="pb-3 font-medium">{language === 'zh' ? '行业' : 'Sector'}</th>
                <th className="pb-3 font-medium">{language === 'zh' ? '货币' : 'Currency'}</th>
                <th className="pb-3 font-medium text-right">{language === 'zh' ? '操作' : 'Action'}</th>
              </tr>
            </thead>
            <tbody>
              {stocks.map(stock => {
                const change = (stock.price - stock.prevClose) / stock.prevClose;
                const isPositive = change >= 0;
                const inWatchlist = watchlist.includes(stock.symbol);
                
                return (
                  <tr key={stock.symbol} className="border-b border-[#38383A]/50 hover:bg-[#2C2C2E] transition-colors">
                    <td className="py-3 font-semibold">{stock.symbol}</td>
                    <td className="py-3 text-sm">{stock.name}</td>
                    <td className={`py-3 text-sm font-medium ${isPositive ? 'text-[#34C759]' : 'text-[#FF3B30]'}`}>
                      {isPositive ? '+' : ''}{formatPercent(change, language)}
                    </td>
                    <td className="py-3 text-sm text-[#8E8E93]">{stock.sector}</td>
                    <td className="py-3 text-sm text-[#8E8E93]">{stock.currency}</td>
                    <td className="py-3 text-right">
                      <button 
                        onClick={() => inWatchlist ? removeFromWatchlist(stock.symbol) : addToWatchlist(stock.symbol)}
                        className={`p-1.5 rounded-md transition-colors ${inWatchlist ? 'bg-[#38383A] text-[#8E8E93]' : 'bg-[#34C759]/20 text-[#34C759] hover:bg-[#34C759]/30'}`}
                      >
                        {inWatchlist ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
