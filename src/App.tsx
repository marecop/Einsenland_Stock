import { useEffect, useState } from 'react';
import { useMarketStore } from './store/useMarketStore';
import { StockRow } from './components/StockRow';
import StockDetail from './components/StockDetail';
import { Search, Play, Pause, Settings, Info, AlertTriangle, Newspaper, ChevronLeft } from 'lucide-react';
import { t } from './lib/i18n';
import SettingsModal from './components/SettingsModal';
import InfoModal from './components/InfoModal';
import NewsModal from './components/NewsModal';
import AllStocksModal from './components/AllStocksModal';

export default function App() {
  const { stocks, time, isRunning, toggleSimulation, tick, language, events, watchlist, addToWatchlist } = useMarketStore();
  const [selectedSymbol, setSelectedSymbol] = useState<string>(watchlist[0] || stocks[0].symbol);
  const [showSettings, setShowSettings] = useState(false);
  const [showInfo, setShowInfo] = useState(false);
  const [showNews, setShowNews] = useState(false);
  const [showAllStocks, setShowAllStocks] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showListOnMobile, setShowListOnMobile] = useState(true);

  useEffect(() => {
    let interval: number;
    if (isRunning) {
      interval = window.setInterval(() => {
        tick();
      }, 1000); // Tick every 1 second real time
    }
    return () => clearInterval(interval);
  }, [isRunning, tick]);

  const dateStr = new Date(time).toLocaleDateString(language === 'zh' ? 'zh-CN' : 'en-US', {
    month: 'long', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit'
  });

  const latestEvent = events.length > 0 ? events[0] : null;
  const searchResults = searchQuery ? stocks.filter(s => s.symbol.toLowerCase().includes(searchQuery.toLowerCase()) || s.name.toLowerCase().includes(searchQuery.toLowerCase())).slice(0, 5) : [];

  return (
    <div className="flex h-screen bg-black text-white overflow-hidden font-sans selection:bg-[#34C759]/30">
      {/* Sidebar */}
      <div className={`${showListOnMobile ? 'flex' : 'hidden'} md:flex w-full md:w-80 bg-[#1C1C1E] border-r border-[#38383A] flex-col z-10 shadow-2xl shrink-0`}>
        <div className="p-6 pt-10 pb-4">
          <div className="flex justify-between items-center mb-1">
            <h1 className="text-3xl font-bold tracking-tight">{t('watchlist', language)}</h1>
            <div className="flex gap-2">
              <button onClick={() => setShowNews(true)} className="text-[#8E8E93] hover:text-white transition-colors">
                <Newspaper className="w-6 h-6" />
              </button>
              <button onClick={() => setShowSettings(true)} className="text-[#8E8E93] hover:text-white transition-colors">
                <Settings className="w-6 h-6" />
              </button>
            </div>
          </div>
          <div className="text-[#8E8E93] text-sm font-medium">{dateStr}</div>
        </div>
        
        <div className="px-6 pb-4 relative">
          <div className="bg-[#2C2C2E] rounded-xl p-2.5 text-[#8E8E93] text-sm flex items-center">
            <Search className="w-4 h-4 mr-2" />
            <input 
              type="text" 
              placeholder={t('search', language)} 
              className="bg-transparent outline-none w-full text-white"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
            />
          </div>
          {searchQuery && (
            <div className="absolute top-full left-6 right-6 mt-2 bg-[#2C2C2E] border border-[#38383A] rounded-xl shadow-xl z-50 overflow-hidden">
              {searchResults.map(s => (
                <div 
                  key={s.symbol} 
                  className="px-4 py-3 hover:bg-[#38383A] cursor-pointer flex justify-between items-center"
                  onClick={() => {
                    addToWatchlist(s.symbol);
                    setSelectedSymbol(s.symbol);
                    setSearchQuery('');
                    setShowListOnMobile(false);
                  }}
                >
                  <div>
                    <div className="font-semibold text-white">{s.symbol}</div>
                    <div className="text-xs text-[#8E8E93]">{s.name}</div>
                  </div>
                  <div className="text-xs text-[#8E8E93]">{s.currency}</div>
                </div>
              ))}
              <div 
                className="px-4 py-3 border-t border-[#38383A] text-center text-[#34C759] hover:bg-[#38383A] cursor-pointer text-sm font-medium"
                onClick={() => {
                  setShowAllStocks(true);
                  setSearchQuery('');
                }}
              >
                {language === 'zh' ? '查看所有公司' : 'View all companies'}
              </div>
            </div>
          )}
        </div>

        <div className="flex-1 overflow-y-auto">
          {stocks.filter(s => watchlist.includes(s.symbol)).map(stock => (
            <StockRow 
              key={stock.symbol} 
              stock={stock} 
              isSelected={selectedSymbol === stock.symbol}
              onClick={() => {
                setSelectedSymbol(stock.symbol);
                setShowListOnMobile(false);
              }} 
            />
          ))}
        </div>

        <div className="p-6 border-t border-[#38383A] bg-[#1C1C1E] flex gap-2">
          <button 
            onClick={toggleSimulation}
            className={`flex-1 py-3 rounded-xl font-semibold flex items-center justify-center gap-2 transition-colors ${isRunning ? 'bg-[#38383A] text-white hover:bg-[#48484A]' : 'bg-[#34C759] text-black hover:bg-[#34C759]/90'}`}
          >
            {isRunning ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
            {isRunning ? t('pause', language) : t('start', language)}
          </button>
          <button 
            onClick={() => setShowInfo(true)}
            className="w-12 flex items-center justify-center bg-[#2C2C2E] text-[#8E8E93] hover:text-white hover:bg-[#38383A] rounded-xl transition-colors"
          >
            <Info className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className={`${!showListOnMobile ? 'flex' : 'hidden'} md:flex flex-1 flex-col relative bg-black min-w-0`}>
        <div className="md:hidden flex items-center p-4 border-b border-[#38383A] bg-[#1C1C1E]">
          <button onClick={() => setShowListOnMobile(true)} className="flex items-center text-[#34C759]">
            <ChevronLeft className="w-6 h-6 mr-1" />
            <span className="font-medium">{language === 'zh' ? '返回列表' : 'Back to List'}</span>
          </button>
        </div>
        {/* Event Ticker */}
        {latestEvent && (
          <div className={`px-6 py-2 text-sm font-medium flex items-center gap-2 border-b border-[#38383A] ${latestEvent.impact >= 0 ? 'bg-[#34C759]/10 text-[#34C759]' : 'bg-[#FF3B30]/10 text-[#FF3B30]'}`}>
            <AlertTriangle className="w-4 h-4" />
            <span>[{new Date(latestEvent.time).toLocaleDateString()}] {latestEvent.description}</span>
          </div>
        )}
        
        {selectedSymbol && <StockDetail symbol={selectedSymbol} />}
      </div>

      {showSettings && <SettingsModal onClose={() => setShowSettings(false)} />}
      {showInfo && <InfoModal onClose={() => setShowInfo(false)} />}
      {showNews && <NewsModal onClose={() => setShowNews(false)} />}
      {showAllStocks && <AllStocksModal onClose={() => setShowAllStocks(false)} />}
    </div>
  );
}
