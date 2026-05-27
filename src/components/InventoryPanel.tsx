import React from "react";
import { InventoryItem, EnergyConsumption } from "../types";
import { Package, Battery, Trash2, ShieldAlert, CircleAlert, Sparkles, ShoppingCart } from "lucide-react";

interface InventoryPanelProps {
  inventory: InventoryItem[];
  energy: EnergyConsumption;
  beverage: string;
}

export default function InventoryPanel({ inventory, energy, beverage }: InventoryPanelProps) {
  // Translate beverage key to friendly label
  const getProductLabel = () => {
    switch (beverage) {
      case "Cola": return "经典碳酸可乐";
      case "OrangeJuice": return "果肉鲜橙汁";
      case "GreenTea": return "无糖焙茶绿茶";
      case "YogurtDrink": return "益生菌活性乳酸饮品";
      default: return beverage;
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="inventory-energy-container">
      {/* Dynamic Inventory */}
      <div className="lg:col-span-7 bg-slate-800/90 rounded-2xl border border-slate-700/60 p-5 shadow-xl" id="inventory-card">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-purple-500/15 text-purple-400 rounded-xl">
              <Package className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-100 text-sm sm:text-base">智能物理物料仓储备蓄</h3>
              <p className="text-xs text-slate-400">适配当前生产品种: <span className="text-cyan-400 font-semibold">{getProductLabel()}</span></p>
            </div>
          </div>
          <span className="text-[11px] text-purple-400 font-mono flex items-center gap-1 bg-purple-500/10 px-2 py-0.5 rounded border border-purple-500/20">
            <Sparkles className="w-3 h-3 text-purple-400 animate-pulse" /> 实时重估
          </span>
        </div>

        <div className="space-y-3.5 max-h-[380px] overflow-y-auto pr-1">
          {inventory.map((item) => {
            const ratio = (item.quantity / (item.minThreshold * 4)) * 100;
            const cappedRatio = Math.min(100, Math.max(5, ratio));
            const isLow = item.quantity <= item.minThreshold;

            return (
              <div key={item.id} className="bg-slate-900/40 rounded-xl p-3 border border-slate-700/50 flex flex-col justify-between" id={`inv-item-${item.id}`}>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs sm:text-sm font-semibold text-slate-200 flex items-center gap-1.5">
                    {item.name}
                    {isLow && (
                      <span className="flex items-center gap-1 bg-amber-500/10 border border-amber-500/30 px-1.5 py-0.5 rounded text-[10px] text-amber-400 font-mono animate-pulse">
                        <CircleAlert className="w-3 h-3 text-amber-400" /> 库存预警
                      </span>
                    )}
                  </span>
                  <span className="text-xs sm:text-sm font-bold text-slate-300 font-mono bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
                    {item.quantity.toLocaleString()} <span className="text-[10px] text-slate-400 font-light">{item.unit}</span>
                  </span>
                </div>

                {/* Progress bar representing safely margin */}
                <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden relative">
                  <div 
                    className={`h-full rounded-full transition-all duration-700 ${isLow ? "bg-gradient-to-r from-red-500 to-amber-500" : "bg-gradient-to-r from-purple-500 to-indigo-500"}`}
                    style={{ width: `${cappedRatio}%` }}
                  />
                  {/* Minimum safety watermark ticker */}
                  <div 
                    className="absolute top-0 bottom-0 w-0.5 bg-rose-500/70 z-10"
                    style={{ left: `${(item.minThreshold / (item.minThreshold * 4)) * 100}%` }}
                    title={`最低防爆警界水位: ${item.minThreshold}`}
                  />
                </div>

                <div className="flex justify-between items-center text-[10px] text-slate-400 mt-1.5 font-mono">
                  <span>安全防爆水位: {item.minThreshold} {item.unit}</span>
                  <span className={isLow ? "text-amber-400 font-medium" : "text-slate-500"}>
                    {isLow ? "AI建议：立即一键自动补充输料订单" : "配给状态: 标准储备"}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Dynamic Carbon Energy Telemetry */}
      <div className="lg:col-span-5 bg-slate-800/90 rounded-2xl border border-slate-700/60 p-5 shadow-xl flex flex-col justify-between" id="energy-card">
        <div>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-emerald-500/15 text-emerald-400 rounded-xl">
                <Battery className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-slate-100 text-sm sm:text-base">双碳与ESG智慧能源监控</h3>
                <p className="text-xs text-slate-400">瞬时能耗时序负荷反馈</p>
              </div>
            </div>
            <span className="text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded font-mono">标准能效</span>
          </div>

          <p className="text-xs text-slate-300 leading-relaxed mb-4 bg-slate-900/50 p-3 rounded-xl border border-slate-700/50">
            🌳 本批次已采用 <strong className="text-emerald-400 font-bold">全智能错峰变频能效寻优系统</strong>。通过PLC控制，蒸汽余热回收率达 <span className="font-mono text-emerald-400 font-bold">34.2%</span>，碳排量比传统工艺减少约 <span className="font-mono text-emerald-400 font-bold">18.5%</span>。
          </p>

          {/* Core Load Meters */}
          <div className="space-y-4">
            {/* Electricity */}
            <div className="space-y-1">
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-300 font-medium">⚡ 动力电力负荷率 (kWh/h)</span>
                <span className="font-mono text-emerald-400 font-bold text-sm">{energy.electricity} kWh</span>
              </div>
              <div className="h-6 bg-slate-950 rounded-lg overflow-hidden relative flex items-center px-2">
                <div 
                  className="bg-gradient-to-r from-emerald-500/30 to-emerald-400/80 h-4 rounded transition-all duration-700"
                  style={{ width: `${Math.min(100, (energy.electricity / 600) * 100)}%` }}
                />
                <span className="absolute right-3 text-[10px] text-emerald-400 font-mono">峰值限定: 600</span>
              </div>
            </div>

            {/* Steam water */}
            <div className="space-y-1">
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-300 font-medium">💨 UHT高温加热饱和蒸汽压力 (t/h)</span>
                <span className="font-mono text-cyan-400 font-bold text-sm">{energy.steam} t</span>
              </div>
              <div className="h-6 bg-slate-950 rounded-lg overflow-hidden relative flex items-center px-2">
                <div 
                  className="bg-gradient-to-r from-cyan-500/30 to-cyan-400/80 h-4 rounded transition-all duration-700"
                  style={{ width: `${Math.min(100, (energy.steam / 5) * 100)}%` }}
                />
                <span className="absolute right-3 text-[10px] text-cyan-400 font-mono">峰值限定: 5.0</span>
              </div>
            </div>

            {/* Clean water consumption */}
            <div className="space-y-1">
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-300 font-medium">💧 冲洗与纯水配制净流量 (m³/h)</span>
                <span className="font-mono text-sky-400 font-bold text-sm">{energy.water} m³</span>
              </div>
              <div className="h-6 bg-slate-950 rounded-lg overflow-hidden relative flex items-center px-2">
                <div 
                  className="bg-gradient-to-r from-sky-500/30 to-sky-400/80 h-4 rounded transition-all duration-700"
                  style={{ width: `${Math.min(100, (energy.water / 20) * 100)}%` }}
                />
                <span className="absolute right-3 text-[10px] text-sky-400 font-mono">峰值限定: 20</span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-5 pt-3 border-t border-slate-700/50 flex items-center justify-between text-[11px] text-slate-400 bg-slate-900/20 p-2.5 rounded-xl border border-slate-700/30">
          <span>工厂碳能耗评级: <strong className="text-emerald-400 font-bold">双碳精益A级</strong></span>
          <span>检测时间: 刚才实时同步</span>
        </div>
      </div>
    </div>
  );
}
