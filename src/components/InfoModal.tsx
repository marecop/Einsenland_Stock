import { useMarketStore } from '../store/useMarketStore';
import { t } from '../lib/i18n';
import { X, Info } from 'lucide-react';

export default function InfoModal({ onClose }: { onClose: () => void }) {
  const { language } = useMarketStore();

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-[#1C1C1E] border border-[#38383A] rounded-2xl w-full max-w-2xl p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6 sticky top-0 bg-[#1C1C1E] pb-2 border-b border-[#38383A]">
          <div className="flex items-center gap-2">
            <Info className="w-6 h-6 text-[#34C759]" />
            <h2 className="text-2xl font-bold">
              {language === 'zh' ? '世界观与交易规则' : 'Worldview & Trading Rules'}
            </h2>
          </div>
          <button onClick={onClose} className="text-[#8E8E93] hover:text-white bg-[#2C2C2E] rounded-full p-1">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-6 text-[#D1D1D6] leading-relaxed">
          <section>
            <h3 className="text-xl font-semibold text-white mb-2">
              {language === 'zh' ? '埃森兰 (Einsenland)' : 'Einsenland'}
            </h3>
            <p>
              {language === 'zh' 
                ? '埃森兰是一个高度发达的虚拟经济体。这里的金融市场极度活跃，科技、医疗、工业和航空等行业蓬勃发展。' 
                : 'Einsenland is a highly developed virtual economy. Its financial markets are extremely active, with booming sectors in technology, healthcare, industry, and aviation.'}
            </p>
          </section>

          <section>
            <h3 className="text-xl font-semibold text-white mb-2">
              {language === 'zh' ? '核心机构' : 'Core Institutions'}
            </h3>
            <ul className="list-disc pl-5 space-y-2">
              <li>
                <strong className="text-white">ESE (Einsenland Stock Exchange)</strong>: 
                {language === 'zh' ? ' 埃森兰证券交易所，全境最大的股票交易中心。' : ' The largest stock trading center in the territory.'}
              </li>
              <li>
                <strong className="text-white">EFA (Einsenland Financial Authority)</strong>: 
                {language === 'zh' ? ' 埃森兰金融管理局，负责监管市场，发布宏观经济数据。' : ' The regulatory body responsible for market oversight and macroeconomic data.'}
              </li>
              <li>
                <strong className="text-white">ECC (Einsenland Clearing Corporation)</strong>: 
                {language === 'zh' ? ' 埃森兰结算公司，负责所有交易的清算与交收。' : ' Responsible for the clearing and settlement of all trades.'}
              </li>
            </ul>
          </section>

          <section>
            <h3 className="text-xl font-semibold text-white mb-2">
              {language === 'zh' ? '货币：埃森元 (ENY)' : 'Currency: Einsener Yuen (ENY)'}
            </h3>
            <p>
              {language === 'zh' 
                ? '市场唯一流通货币为埃森元（Einsener Yuen，代码：ENY）。它与现实世界中的美元或任何其他货币无关。' 
                : 'The sole circulating currency in the market is the Einsener Yuen (Code: ENY). It is not related to the US Dollar or any other real-world currency.'}
            </p>
          </section>

          <section>
            <h3 className="text-xl font-semibold text-white mb-2">
              {language === 'zh' ? '交易机制' : 'Trading Mechanism'}
            </h3>
            <ul className="list-disc pl-5 space-y-2">
              <li>
                <strong className="text-white">{language === 'zh' ? 'T+0 交易' : 'T+0 Trading'}</strong>: 
                {language === 'zh' ? ' 允许日内回转交易，买入的股票可以立即卖出。' : ' Day trading is allowed; purchased stocks can be sold immediately.'}
              </li>
              <li>
                <strong className="text-white">{language === 'zh' ? '买卖价差 (Bid/Ask Spread)' : 'Bid/Ask Spread'}</strong>: 
                {language === 'zh' ? ' 市场做市商提供流动性，买入需按卖方报价（Ask）成交，卖出需按买方报价（Bid）成交。流动性越好的股票价差越小。' : ' Market makers provide liquidity. Buys execute at the Ask price, sells at the Bid price. Higher liquidity means tighter spreads.'}
              </li>
              <li>
                <strong className="text-white">{language === 'zh' ? '涨跌幅限制' : 'Price Limits'}</strong>: 
                {language === 'zh' ? ' 每日价格波动限制为前一交易日收盘价的 ±10%。' : ' Daily price fluctuations are limited to ±10% of the previous close.'}
              </li>
              <li>
                <strong className="text-white">{language === 'zh' ? '交易税费' : 'Trading Fees'}</strong>: 
                {language === 'zh' ? ' 交易所手续费 0.02%，结算费 0.005%，卖方印花税 0.05%。' : ' Exchange Fee 0.02%, Clearing Fee 0.005%, Stamp Duty 0.05% (Sell only).'}
              </li>
            </ul>
          </section>

          <section>
            <h3 className="text-xl font-semibold text-white mb-2">
              {language === 'zh' ? '随机事件 (Random Events)' : 'Random Events'}
            </h3>
            <p>
              {language === 'zh' 
                ? '市场中会极小概率（< 0.1%）发生突发事件，分为宏观（Macro）、行业（Industry）和公司（Company）三个级别。这些事件会瞬间对股价产生巨大的正向或负向冲击。请密切关注界面上方的事件播报。' 
                : 'Sudden events occur with a very low probability (< 0.1%) in the market, categorized into Macro, Industry, and Company levels. These events instantly cause significant positive or negative impacts on stock prices. Watch the event ticker at the top of the interface.'}
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
