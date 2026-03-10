import { useState } from 'react';
import { useMarketStore } from '../store/useMarketStore';
import { t } from '../lib/i18n';
import { X } from 'lucide-react';

export default function SettingsModal({ onClose }: { onClose: () => void }) {
  const { language, setLanguage, speedMultiplier, setSpeedMultiplier, time, setTime, displayCurrency, setDisplayCurrency } = useMarketStore();
  
  // For custom date input
  const [customDate, setCustomDate] = useState(new Date(time).toISOString().slice(0, 16));

  const handleSetTime = () => {
    const newTime = new Date(customDate).getTime();
    if (!isNaN(newTime)) {
      setTime(newTime);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center">
      <div className="bg-[#1C1C1E] border border-[#38383A] rounded-2xl w-full max-w-md p-6 shadow-2xl">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold">{t('settings', language)}</h2>
          <button onClick={onClose} className="text-[#8E8E93] hover:text-white bg-[#2C2C2E] rounded-full p-1">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-6">
          {/* Language */}
          <div>
            <label className="block text-sm text-[#8E8E93] mb-2">{t('language', language)}</label>
            <div className="flex bg-[#2C2C2E] p-1 rounded-lg">
              <button 
                onClick={() => setLanguage('en')}
                className={`flex-1 py-2 text-sm font-medium rounded-md transition-colors ${language === 'en' ? 'bg-[#38383A] text-white' : 'text-[#8E8E93] hover:text-white'}`}
              >
                English
              </button>
              <button 
                onClick={() => setLanguage('zh')}
                className={`flex-1 py-2 text-sm font-medium rounded-md transition-colors ${language === 'zh' ? 'bg-[#38383A] text-white' : 'text-[#8E8E93] hover:text-white'}`}
              >
                中文
              </button>
            </div>
          </div>

          {/* Currency */}
          <div>
            <label className="block text-sm text-[#8E8E93] mb-2">{t('currency', language)}</label>
            <div className="flex bg-[#2C2C2E] p-1 rounded-lg">
              {(['ENY', 'CNY', 'USD', 'EUR'] as const).map(c => (
                <button
                  key={c}
                  onClick={() => setDisplayCurrency(c)}
                  className={`flex-1 py-2 text-sm font-medium rounded-md transition-colors ${displayCurrency === c ? 'bg-[#38383A] text-white' : 'text-[#8E8E93] hover:text-white'}`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          {/* Speed */}
          <div>
            <label className="block text-sm text-[#8E8E93] mb-2">{t('simulation_speed', language)}</label>
            <div className="flex flex-col gap-2">
              {[
                { label: t('real_time', language), value: 1 },
                { label: t('fast', language), value: 3600 },
                { label: t('very_fast', language), value: 86400 }
              ].map(speed => (
                <button
                  key={speed.value}
                  onClick={() => setSpeedMultiplier(speed.value)}
                  className={`py-3 px-4 text-left text-sm font-medium rounded-xl transition-colors ${speedMultiplier === speed.value ? 'bg-[#34C759] text-black' : 'bg-[#2C2C2E] text-white hover:bg-[#38383A]'}`}
                >
                  {speed.label}
                </button>
              ))}
            </div>
          </div>

          {/* Custom Date */}
          <div>
            <label className="block text-sm text-[#8E8E93] mb-2">{t('custom_date', language)}</label>
            <div className="flex gap-2">
              <input 
                type="datetime-local" 
                value={customDate}
                onChange={(e) => setCustomDate(e.target.value)}
                className="flex-1 bg-[#2C2C2E] border border-[#38383A] rounded-xl px-4 py-2 text-white focus:outline-none focus:border-[#34C759]"
              />
              <button 
                onClick={handleSetTime}
                className="bg-[#38383A] text-white px-4 py-2 rounded-xl font-medium hover:bg-[#48484A] transition-colors"
              >
                {t('set_date', language)}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
