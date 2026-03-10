import { X, AlertTriangle, TrendingUp, TrendingDown, Info } from 'lucide-react';
import { useMarketStore } from '../store/useMarketStore';

export default function NewsModal({ onClose }: { onClose: () => void }) {
  const { events, language } = useMarketStore();

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-[#1C1C1E] border border-[#38383A] rounded-2xl w-full max-w-2xl p-6 shadow-2xl max-h-[90vh] flex flex-col">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold">
            {language === 'zh' ? '市场新闻' : 'Market News'}
          </h2>
          <button onClick={onClose} className="text-[#8E8E93] hover:text-white bg-[#2C2C2E] rounded-full p-1">
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <div className="overflow-y-auto flex-1 space-y-4 pr-2">
          {events.length === 0 ? (
            <div className="text-center text-[#8E8E93] py-10">
              {language === 'zh' ? '暂无新闻' : 'No news yet'}
            </div>
          ) : (
            events.map(event => (
              <div key={event.id} className="bg-[#2C2C2E] rounded-xl p-4 border border-[#38383A]">
                <div className="flex justify-between items-start mb-2">
                  <div className="flex items-center gap-2">
                    {event.type === 'MACRO' ? <AlertTriangle className="w-5 h-5 text-yellow-500" /> : 
                     event.type === 'INDUSTRY' ? <Info className="w-5 h-5 text-blue-500" /> :
                     event.impact >= 0 ? <TrendingUp className="w-5 h-5 text-[#34C759]" /> : 
                     <TrendingDown className="w-5 h-5 text-[#FF3B30]" />}
                    <span className="font-semibold text-white">
                      {event.type === 'MACRO' ? (language === 'zh' ? '宏观经济' : 'Macro Economy') : 
                       event.type === 'INDUSTRY' ? `${language === 'zh' ? '行业' : 'Industry'}: ${event.target}` : 
                       `${language === 'zh' ? '公司' : 'Company'}: ${event.target}`}
                    </span>
                  </div>
                  <span className="text-xs text-[#8E8E93]">
                    {new Date(event.time).toLocaleString(language === 'zh' ? 'zh-CN' : 'en-US')}
                  </span>
                </div>
                <p className="text-[#D1D1D6] text-sm leading-relaxed">
                  {event.description}
                </p>
                <div className={`text-xs font-medium mt-3 inline-block px-2 py-1 rounded ${event.impact >= 0 ? 'bg-[#34C759]/10 text-[#34C759]' : 'bg-[#FF3B30]/10 text-[#FF3B30]'}`}>
                  {language === 'zh' ? '影响' : 'Impact'}: {(event.impact * 100).toFixed(2)}%
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
