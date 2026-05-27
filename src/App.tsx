import React, { useState, useEffect } from "react";
import { FactoryState, ProductionLine, MaintenanceOrder } from "./types";
import LineCard from "./components/LineCard";
import InventoryPanel from "./components/InventoryPanel";
import AiConsole from "./components/AiConsole";
import { 
  Factory, 
  RotateCw, 
  TrendingUp, 
  Sparkles, 
  Wrench, 
  CheckCircle2, 
  AlertOctagon, 
  Activity, 
  Gauge, 
  PlusCircle, 
  Volume2, 
  VolumeX,
  FileSpreadsheet,
  Clock,
  Layers
} from "lucide-react";

export default function App() {
  const [state, setState] = useState<FactoryState | null>(null);
  const [loading, setLoading] = useState(true);
  const [pollingActive, setPollingActive] = useState(true);
  const [audioEnabled, setAudioEnabled] = useState(true);
  
  // New Repair Form States
  const [repairTitle, setRepairTitle] = useState("");
  const [repairArea, setRepairArea] = useState("灌装二氧化碳区");
  const [repairPriority, setRepairPriority] = useState<"High" | "Medium" | "Low">("Medium");
  const [dispatchStatus, setDispatchStatus] = useState<string | null>(null);
  
  // Configuration dialogs
  const [beverageSelector, setBeverageSelector] = useState("Cola");
  const [targetVolumeInput, setTargetVolumeInput] = useState(50000);
  const [actionMessage, setActionMessage] = useState<string | null>(null);

  // Play custom synthesized audio sound alerts matching B-End physical haptics
  const playBeep = (freq = 440, type: OscillatorType = "sine", duration = 0.15) => {
    if (!audioEnabled) return;
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      
      osc.type = type;
      osc.frequency.value = freq;
      
      gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + duration);
      
      osc.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      
      osc.start();
      osc.stop(audioCtx.currentTime + duration);
    } catch (e) {
      console.warn("Audio Context blocked or unsupported:", e);
    }
  };

  // Fetch Factory State From Backend
  const fetchState = async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const res = await fetch("/api/factory/state");
      const data = await res.json();
      if (data && data.factoryState) {
        setState(data.factoryState);
      }
    } catch (error) {
      console.error("Failed to query telemetry:", error);
    } finally {
      if (!silent) setLoading(false);
    }
  };

  // Setup periodic polling
  useEffect(() => {
    fetchState();
    
    let interval: any;
    if (pollingActive) {
      interval = setInterval(() => {
        fetchState(true);
      }, 3000);
    }
    return () => clearInterval(interval);
  }, [pollingActive]);

  // Adjust controls API
  const handleLineAdjust = async (lineId: string, updatedControls: any) => {
    playBeep(520, "triangle", 0.1);
    try {
      const res = await fetch("/api/factory/control", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lineId, controls: updatedControls })
      });
      const data = await res.json();
      if (data.success) {
        setActionMessage(`[PLC Command] ${data.message}`);
        setTimeout(() => setActionMessage(null), 4000);
        fetchState(true);
      }
    } catch (error) {
      console.error("Adjustment failed:", error);
    }
  };

  // Switch Active Beverage Product Profile
  const handleProductSwitch = async () => {
    playBeep(659, "sine", 0.35); // higher melody note
    try {
      const res = await fetch("/api/factory/control", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          activeBeverage: beverageSelector, 
          targetBatchVolume: Number(targetVolumeInput) 
        })
      });
      const data = await res.json();
      if (data.success) {
        setActionMessage(`[工段换洗与重组] ${data.message}`);
        setTimeout(() => setActionMessage(null), 5000);
        fetchState();
      }
    } catch (error) {
      console.error("Product profile reload failed:", error);
    }
  };

  // Log maintenance order
  const handleReportRepair = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!repairTitle.trim()) return;

    // Trigger physical factory klaxon sound alert
    playBeep(260, "sawtooth", 0.4); 
    setTimeout(() => playBeep(320, "sawtooth", 0.4), 200);

    try {
      const res = await fetch("/api/factory/log-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: repairTitle,
          area: repairArea,
          priority: repairPriority,
          commenter: "中控制台调度中心"
        })
      });
      const data = await res.json();
      if (data.success) {
        setDispatchStatus("🚨 生产预警维修工单已成功派遣至巡检端App！");
        setRepairTitle("");
        setTimeout(() => setDispatchStatus(null), 4000);
        fetchState(true);
      }
    } catch (error) {
      console.error("Repair report logging failed:", error);
    }
  };

  // Run AI expert prompt integration
  const runAiAnalysis = async (promptContext: string) => {
    playBeep(880, "sine", 0.08); // high pitch ping indicating agent activation
    try {
      const res = await fetch("/api/gemini/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ promptContext })
      });
      const data = await res.json();
      if (data.success) {
        return data.report;
      } else {
        throw new Error(data.error);
      }
    } catch (error: any) {
      console.error("Gemini model dispatch failure. Using offline expert heuristic simulation.", error);
      // Heuristic fallback logic for user experience in case of missing credential keys
      return `### 💡 【离线算法引擎专家推荐建议书】
因为未能检测到全局有效密钥，AI决策系统自动为您调配至离线饮料工艺启发式专家系统。针对当前生产品种及工序做出如下紧急预测：

1. **🏭 配料罐群工艺**: 当前搅拌转速偏高。对 ${beverageSelector} 物料，过高剪切力会破坏流体均一性。建议设定自控器搅拌转速为 420-450 RPM，使香精和原浆深度融合。
2. **🌡️ UHT节能诊断**: 现设定灭菌温区 136.8°C。通过PLC优化背压阀，可以开大排热回收装置阀口至 68%，此举将节省蒸汽使用量接近 12.5%。
3. **🚨 二氧化碳压强应对**: 二氧化碳处于红区。建议将灌装封口机速率降调 15% (即降至 210 BPM)，以减缓气蚀气沫外泄，并在接头密封件追加真空检测偏角值以便安全过渡。`;
    }
  };

  if (loading && !state) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-center items-center gap-4">
        <div className="relative">
          <div className="w-16 h-16 rounded-full border-4 border-cyan-500/10 border-t-cyan-400 animate-spin" />
          <Factory className="w-7 h-7 text-cyan-400 absolute inset-0 m-auto animate-pulse" />
        </div>
        <div className="text-center">
          <h2 className="text-lg font-bold font-display tracking-wide text-cyan-400">正在与饮料数智生产车间握手通信...</h2>
          <p className="text-xs text-slate-400 mt-1 font-mono">IIoT Edge Gateway Tunnel Establishing</p>
        </div>
      </div>
    );
  }

  const factory = state!;
  const completedVolumePercentage = Math.round((factory.producedBatchVolume / factory.targetBatchVolume) * 100);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans pb-12 selection:bg-cyan-500 selection:text-slate-950">
      
      {/* Visual background gradient grid lines fitting high-density industrial portals */}
      <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:24px_24px] opacity-25 pointer-events-none" />

      {/* Top Professional B-Side App Header */}
      <header className="sticky top-0 z-50 backdrop-blur-md bg-slate-950/85 border-b border-slate-800/80 px-4 py-3 sm:py-4 transition-all">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="p-2.5 bg-gradient-to-br from-cyan-500 to-teal-600 text-slate-950 rounded-xl shadow-lg shadow-cyan-500/10 flex items-center justify-center">
                <Factory className="w-5 sm:h-6 sm:w-6 h-5" />
              </div>
              <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-emerald-500 border-2 border-slate-950 rounded-full animate-pulse" />
            </div>

            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg sm:text-xl font-extrabold tracking-tight font-display text-slate-100 bg-clip-text text-transparent bg-gradient-to-r from-slate-100 to-slate-300">
                  饮料数智工厂中控掌上App
                </h1>
                <span className="text-[10px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded-full border border-slate-700/80 font-mono">
                  B端专业版 v4.2
                </span>
              </div>
              <p className="text-[11px] text-slate-400 flex items-center gap-1.5 mt-0.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse-live" />
                <span>快消品智能物联时序模拟同步中</span>
                <span className="text-slate-500">|</span>
                <Clock className="w-3.5 h-3.5 text-slate-500" />
                <span className="font-mono text-[10px] text-slate-500">2026-05-27 12:20 UTC</span>
              </p>
            </div>
          </div>

          {/* Quick Stats Summary & Polling Controls */}
          <div className="flex items-center flex-wrap gap-2.5 w-full md:w-auto self-stretch md:self-auto justify-between sm:justify-end">
            {/* Audio Toggle Beep Feedback */}
            <button 
              onClick={() => {
                setAudioEnabled(!audioEnabled);
                playBeep(440, "sine", 0.05);
              }}
              className={`p-2 rounded-xl border transition ${audioEnabled ? 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20 hover:bg-cyan-500/20' : 'bg-slate-800 text-slate-500 border-slate-700'}`}
              title={audioEnabled ? "声音警告广播开" : "声音警告广播关"}
            >
              {audioEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>

            {/* Polling controller */}
            <button
              onClick={() => {
                setPollingActive(!pollingActive);
                playBeep(480, "sine", 0.1);
              }}
              className={`text-xs px-3 py-2 rounded-xl font-medium border flex items-center gap-1.5 transition ${pollingActive ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20 hover:bg-emerald-500/25' : 'bg-slate-800 text-slate-400 border-slate-700 hover:bg-slate-700'}`}
            >
              <RotateCw className={`w-3.5 h-3.5 ${pollingActive ? 'animate-spin' : ''}`} style={{ animationDuration: '4s' }} />
              <span>{pollingActive ? "实时IIoT推送在线" : "点播监控模式"}</span>
            </button>

            <button
              onClick={() => fetchState()}
              className="text-xs font-semibold bg-slate-800 text-slate-200 border border-slate-700 hover:bg-slate-700 hover:text-white px-3 py-2 rounded-xl transition active:scale-95"
            >
              手动刷屏
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 mt-6 space-y-6">

        {/* Global Factory Alert banner if available */}
        {actionMessage && (
          <div className="bg-cyan-950/90 border border-cyan-500/30 text-cyan-300 p-3 sm:p-4 rounded-2xl flex items-center gap-3 text-xs sm:text-sm shadow-lg animate-pulse" id="global-alert-banner">
            <span className="p-1 px-2 rounded-lg bg-cyan-700 text-slate-950 font-bold font-mono text-[10px]">AGV/PLC</span>
            <div className="flex-1 font-mono">{actionMessage}</div>
            <button onClick={() => setActionMessage(null)} className="text-cyan-500 hover:text-white text-xs">✕</button>
          </div>
        )}

        {/* Hero Batch Summary & Dynamic Product Switching Cockpit */}
        <section className="bg-slate-900/90 border border-slate-800 rounded-3xl p-5 sm:p-6 shadow-2xl relative overflow-hidden" id="cockpit-station">
          <div className="absolute top-0 right-0 w-80 h-80 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            
            {/* Realtime KPIs info column */}
            <div className="lg:col-span-8 space-y-5">
              <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3">
                <div>
                  <span className="text-[10px] bg-sky-500/10 text-cyan-400 border border-cyan-500/20 px-2 py-1 rounded font-mono font-semibold uppercase tracking-wider">当前运行生产批次控制</span>
                  <div className="flex items-baseline gap-2.5 mt-1">
                    <h2 className="text-xl sm:text-2xl font-black font-display text-slate-100">{factory.batchId}</h2>
                    <span className="text-xs text-slate-400 font-mono">品种: <strong className="text-cyan-400 font-bold">{factory.activeBeverage}</strong></span>
                  </div>
                </div>

                {/* Industrial Overall Equipment Effectiveness (OEE) */}
                <div className="flex items-center gap-4 bg-slate-950 px-4 py-3 rounded-2xl border border-slate-800/80">
                  <div>
                    <span className="text-[10px] text-slate-400 block uppercase font-medium">工厂综合稼动率 (OEE)</span>
                    <span className="text-xl font-black font-mono text-emerald-400">{factory.oee}%</span>
                  </div>
                  <div className="p-2 bg-emerald-500/10 rounded-xl">
                    <TrendingUp className="w-5 h-5 text-emerald-400" />
                  </div>
                </div>
              </div>

              {/* Progress volume track */}
              <div className="space-y-2">
                <div className="flex justify-between items-end text-xs sm:text-sm">
                  <span className="text-slate-300 font-medium flex items-center gap-1.5">
                    <Gauge className="w-4 h-4 text-cyan-400" />
                    本批设定目标完成量: <span className="font-mono text-slate-100 font-bold">{factory.targetBatchVolume.toLocaleString()} Liters</span>
                  </span>
                  <span className="font-mono text-cyan-300 font-semibold bg-cyan-950/85 px-2 py-0.5 rounded border border-cyan-500/20">
                    装载比: {completedVolumePercentage}% ({factory.producedBatchVolume.toLocaleString()} L)
                  </span>
                </div>

                <div className="w-full bg-slate-950 h-3 rounded-full overflow-hidden p-0.5 border border-slate-800">
                  <div 
                    className="bg-gradient-to-r from-cyan-500 to-indigo-500 h-full rounded-full transition-all duration-1000 relative"
                    style={{ width: `${completedVolumePercentage}%` }}
                  >
                    {/* Glowing scanning water line effect */}
                    <div className="absolute right-0 top-0 bottom-0 w-2 bg-white/70 shadow-[0_0_10px_#fff] animate-pulse" />
                  </div>
                </div>

                <div className="flex justify-between text-[11px] text-slate-500 font-mono">
                  <span>车间进速: ~2.3 L/S 稳定充填中</span>
                  <span>预计下线封箱剩余: {Math.max(0, Math.floor((factory.targetBatchVolume - factory.producedBatchVolume) / 2.3 / 60))} 分钟</span>
                </div>
              </div>
            </div>

            {/* B-End Variable Recipe Profile Switch-over Controls */}
            <div className="lg:col-span-4 bg-slate-950/85 border border-slate-800 p-4 rounded-2xl space-y-4">
              <h3 className="text-xs font-extrabold text-slate-300 flex items-center gap-1.5 uppercase tracking-wide">
                <Layers className="w-4 h-4 text-cyan-400" />
                <span>智能变配方工序重构一键换产</span>
              </h3>

              <div className="space-y-3">
                {/* Selector */}
                <div>
                  <label className="text-[10px] text-slate-400 uppercase font-mono block mb-1">配料及工艺预设预设配方</label>
                  <select 
                    value={beverageSelector}
                    onChange={(e) => setBeverageSelector(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700/80 rounded-xl px-3 py-2 text-xs text-white focus:ring-1 focus:ring-cyan-500 focus:outline-none"
                  >
                    <option value="Cola">🥤 碳酸可乐 (高能效高气压参数)</option>
                    <option value="OrangeJuice">🍊 果肉橙汁 (低温高糖度混合工艺)</option>
                    <option value="GreenTea">🍵 无糖绿茶 (常温无菌杀菌灌装匹配)</option>
                    <option value="YogurtDrink">🍼 益生菌活性乳酸 (粘稠高搅拌阻尼)</option>
                  </select>
                </div>

                {/* Target liters slider */}
                <div>
                  <div className="flex justify-between text-[10px] text-slate-400 font-mono uppercase mb-1">
                    <span>物料目标总灌装设定吨位</span>
                    <span className="text-cyan-400 font-bold">{targetVolumeInput.toLocaleString()} L</span>
                  </div>
                  <input 
                    type="range" 
                    min="10000" 
                    max="100000" 
                    step="5000"
                    value={targetVolumeInput}
                    onChange={(e) => setTargetVolumeInput(Number(e.target.value))}
                    className="w-full accent-cyan-500 cursor-pointer h-1.5 bg-slate-800 rounded-lg"
                  />
                </div>

                <button 
                  onClick={handleProductSwitch}
                  className="w-full py-2 bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-slate-950 text-xs font-bold rounded-xl transition shadow-md shadow-cyan-950/30 active:scale-[0.97]"
                >
                  🚀 批准下发配方并在产清洗(3s)
                </button>
              </div>
            </div>

          </div>
        </section>

        {/* IIoT Sensors and Control Panel Grid */}
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-6 bg-cyan-500 rounded-full" />
            <h2 className="text-base sm:text-lg font-black tracking-tight font-display text-slate-100 flex items-center gap-2">
              <span>四核自控生产工艺时序孪生节点</span>
              <span className="text-xs font-normal text-slate-400 font-mono hidden sm:inline">(时序动态刷新 1.5s 偏量)</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4" id="lines-grid">
            {factory.lines.map((line) => (
              <LineCard 
                key={line.id} 
                line={line} 
                onAdjust={handleLineAdjust} 
              />
            ))}
          </div>
        </section>

        {/* Smart Material Stock & Carbon Energy */}
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-6 bg-purple-500 rounded-full" />
            <h2 className="text-base sm:text-lg font-black tracking-tight font-display text-slate-100">
              智能微仓与ESG双碳能效
            </h2>
          </div>
          <InventoryPanel 
            inventory={factory.inventory} 
            energy={factory.energyConsumption} 
            beverage={factory.activeBeverage} 
          />
        </section>

        {/* Gemini AI Expert Decision & Diagnostic Terminal (The main core feature) */}
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-6 bg-indigo-500 rounded-full" />
            <h2 className="text-base sm:text-lg font-black tracking-tight font-display text-slate-100">
              Gemini 数智大专家诊断交互控制台
            </h2>
          </div>
          <AiConsole 
            onRunAnalysis={runAiAnalysis} 
            activeBeverage={factory.activeBeverage} 
          />
        </section>

        {/* Downstream Quality & Fault Maintenance Dispatch */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="quality-maintenance-block">
          
          {/* Realtime Laboratory Quality Assurance test table */}
          <div className="lg:col-span-7 bg-slate-800/90 border border-slate-700/60 p-5 rounded-3xl shadow-xl space-y-4" id="quality-table-container">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-emerald-500/10 text-emerald-400 rounded-lg">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-100 text-sm sm:text-base">化验质检实时检测点 (FMCG QA)</h3>
                  <p className="text-xs text-slate-400">抽样间隔：30分钟/次</p>
                </div>
              </div>
              <span className="text-[10px] bg-emerald-500/15 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded font-mono">100% 合格率</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-700/50 text-slate-400">
                    <th className="py-2.5 pb-2 font-semibold">采样时间</th>
                    <th className="py-2.5 pb-2 font-semibold">测算指标</th>
                    <th className="py-2.5 pb-2 font-semibold text-right">标称阻尼/测得值</th>
                    <th className="py-2.5 pb-2 font-semibold text-right">工艺浮动标准</th>
                    <th className="py-2.5 pb-2 font-semibold text-right">判定状态</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-slate-300">
                  {factory.qualityTests.map((test) => (
                    <tr key={test.id} className="hover:bg-slate-900/20 transition-colors">
                      <td className="py-2.5 font-mono text-slate-400">{test.time}</td>
                      <td className="py-2.5 font-semibold text-slate-200">{test.parameter}</td>
                      <td className="py-2.5 text-right font-mono text-cyan-400 font-bold">{test.value}</td>
                      <td className="py-2.5 text-right font-mono text-slate-400">{test.deviation}</td>
                      <td className="py-2.5 text-right">
                        <span className="inline-block bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded text-[10px] font-mono font-medium">
                          {test.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            
            <p className="text-[10px] text-slate-500 font-mono italic">
              备注：智能中控已关联高光谱液相检测。发生偏异时PLC自动偏角校正，并由AI微调防泡真空压力。
            </p>
          </div>

          {/* Fault Dispatch Repair & Active Work orders */}
          <div className="lg:col-span-5 bg-slate-800/90 border border-slate-700/60 p-5 rounded-3xl shadow-xl flex flex-col justify-between space-y-5" id="maintenance-panel">
            
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="p-2 bg-amber-500/10 text-amber-400 rounded-lg">
                    <Wrench className="w-5 h-5 animate-pulse" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-100 text-sm sm:text-base">智能维保与警报派遣</h3>
                    <p className="text-xs text-slate-400">未关闭警报：{factory.maintenanceOrders.filter(o => o.status !== 'Completed').length} 件</p>
                  </div>
                </div>
                <span className="text-[10px] bg-rose-500/15 text-rose-400 border border-rose-500/20 px-2.5 py-1 rounded font-mono font-bold">工位急停备忘</span>
              </div>

              {/* Internal simple dispatch form */}
              <form onSubmit={handleReportRepair} className="bg-slate-900/60 p-3 rounded-2xl border border-slate-700/50 space-y-3">
                <p className="text-[10px] text-emerald-400 font-semibold flex items-center gap-1">
                  <span>🛠️ 快速派遣突发维检</span>
                </p>

                {dispatchStatus && (
                  <div className="text-[11px] bg-rose-950/80 border border-rose-500/30 text-rose-300 p-2 rounded-lg font-mono animate-bounce">
                    {dispatchStatus}
                  </div>
                )}

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[9px] text-slate-400 block mb-0.5 font-mono">发生异常工艺工序</label>
                    <select 
                      value={repairArea}
                      onChange={(e) => setRepairArea(e.target.value)}
                      className="w-full bg-slate-800 border border-slate-700 text-[11px] rounded p-1 text-slate-200 focus:outline-none"
                    >
                      <option value="原料调配混合罐区">LINE-1 混合罐群</option>
                      <option value="UHT灭菌主机区">LINE-2 UHT杀菌</option>
                      <option value="灌装二氧化碳区">LINE-3 灌装机舱</option>
                      <option value="自动后包箱装区">LINE-4 套标喷码</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[9px] text-slate-400 block mb-0.5 font-mono">紧急系数</label>
                    <select 
                      value={repairPriority}
                      onChange={(e) => setRepairPriority(e.target.value as any)}
                      className="w-full bg-slate-800 border border-slate-700 text-[11px] rounded p-1 text-slate-200 focus:outline-none"
                    >
                      <option value="High">🔴 高 (急需跟进停机风险)</option>
                      <option value="Medium">🟡 中 (存在少许气泡溢流)</option>
                      <option value="Low">🟢 低 (日常清洁添加机油)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <input 
                    type="text" 
                    value={repairTitle}
                    onChange={(e) => setRepairTitle(e.target.value)}
                    placeholder="如：检测到蒸汽排污密封圈有微漏水迹象"
                    className="w-full bg-slate-800 border border-slate-700 text-[11px] rounded p-1.5 px-2 text-slate-100 placeholder-slate-500 focus:ring-1 focus:ring-cyan-500 focus:outline-none"
                  />
                </div>

                <button 
                  type="submit"
                  disabled={!repairTitle.trim()}
                  className="w-full py-1.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 text-[11px] font-bold rounded-lg border border-rose-500/30 hover:border-rose-500/60 transition flex items-center justify-center gap-1 disabled:opacity-40"
                >
                  <PlusCircle className="w-3.5 h-3.5" />
                  上报异常故障并触发呼叫广播
                </button>
              </form>

              {/* Maintenance orders list */}
              <div className="space-y-2 max-h-[190px] overflow-y-auto pr-1">
                {factory.maintenanceOrders.map((order) => (
                  <div key={order.id} className="bg-slate-900/40 p-2.5 rounded-xl border border-slate-800 flex items-start justify-between gap-2.5 text-xs text-slate-300">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-1.5">
                        <span className={`inline-block w-1.5 h-1.5 rounded-full ${order.priority === 'High' ? 'bg-rose-500 animate-ping' : order.priority === 'Medium' ? 'bg-amber-400' : 'bg-emerald-400'}`} />
                        <strong className="text-slate-200 font-semibold">{order.title}</strong>
                      </div>
                      <p className="text-[10px] text-slate-400">{order.area} • 填报时间: {order.date}</p>
                      <p className="text-[10px] text-slate-400 italic">备注: {order.comment}</p>
                    </div>
                    <span className={`text-[9px] px-1.5 py-0.5 rounded font-mono ${order.status === 'Completed' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : order.status === 'Ongoing' ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20' : 'bg-rose-500/15 text-rose-400 border border-rose-500/20'}`}>
                      {order.status === 'Completed' ? "已修好" : order.status === 'Ongoing' ? "检修中" : "待指派"}
                    </span>
                  </div>
                ))}
              </div>

            </div>

          </div>

        </div>

      </main>

      {/* Industrial Footer */}
      <footer className="mt-12 text-center text-slate-600 border-t border-slate-900 pt-6 px-4">
        <p className="text-xs">快消饮品数智化中控大脑云融合控制台 — AI Studio Cloud Native Base</p>
        <p className="text-[10px] text-slate-700 font-mono mt-1">边缘节点标识: GW-FMCG-0A80AA73 | 信道状态: 正常</p>
      </footer>
    </div>
  );
}
