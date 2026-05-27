import React, { useState } from "react";
import { ProductionLine } from "../types";
import { Settings, RefreshCw, Zap, Flame, Thermometer, AlertTriangle, Cpu, Droplet } from "lucide-react";

interface LineCardProps {
  key?: any;
  line: ProductionLine;
  onAdjust: (lineId: string, controls: any) => void;
}

export default function LineCard({ line, onAdjust }: LineCardProps) {
  const [isAdjusting, setIsAdjusting] = useState(false);
  const [sliderValues, setSliderValues] = useState<any>({});

  // Initialize sliders with current control settings on click adjust
  const openAdjust = () => {
    setSliderValues({ ...line.controls });
    setIsAdjusting(!isAdjusting);
  };

  const handleSliderChange = (key: string, value: number) => {
    setSliderValues((prev: any) => ({ ...prev, [key]: value }));
  };

  const submitAdjustment = () => {
    onAdjust(line.id, sliderValues);
    setIsAdjusting(false);
  };

  // Render responsive graphics based on different line types
  const renderVisualSchematic = () => {
    if (line.id === "line-1") {
      // Mixing tank visual
      const speed = line.sensors.mixTemp || 15;
      const rmpSpeed = line.controls.stirringSpeed || 0;
      return (
        <div className="relative h-28 bg-slate-900 rounded-lg overflow-hidden flex items-center justify-around p-3 border border-slate-700/60" id="mix-schematic">
          {/* Mixing liquid tank background */}
          <div 
            className="absolute bottom-0 left-0 right-0 bg-sky-500/10 transition-all duration-500"
            style={{ height: `${line.sensors.tankLevel || 80}%` }}
          />
          {/* Rotating Impeller */}
          <div className="z-10 flex flex-col items-center">
            <div 
              className="w-14 h-14 rounded-full border-4 border-dashed border-sky-400 flex items-center justify-center transition-all duration-300"
              style={{ transform: `rotate(${rmpSpeed * 2}deg)`, animationDuration: rmpSpeed > 400 ? '0.5s' : rmpSpeed > 200 ? '1s' : '2s' }}
            >
              <StirrerIcon className="w-8 h-8 text-sky-400" />
            </div>
            <span className="text-[10px] text-sky-300 font-mono mt-1 font-bold">混合搅拌器</span>
          </div>
          {/* Sensor readouts inside visual */}
          <div className="z-10 text-right space-y-1">
            <div className="text-xs text-slate-400">电极 pH: <span className="font-mono text-emerald-400 font-semibold">{line.sensors.currentPH}</span></div>
            <div className="text-xs text-slate-400 font-medium">糖度 Brix: <span className="font-mono text-amber-400 font-semibold">{line.sensors.brixSugar}%</span></div>
            <div className="text-xs text-slate-400">设定冷却: <span className="font-mono text-cyan-400 font-semibold">{line.controls.coolingTemp}°C</span></div>
          </div>
        </div>
      );
    }

    if (line.id === "line-2") {
      // UHT Sterilizer system
      const temp = line.sensors.actualSterTemp || 135;
      const percent = Math.min(100, Math.max(0, ((temp - 100) / (145 - 100)) * 100));
      return (
        <div className="h-28 bg-slate-900 rounded-lg overflow-hidden flex flex-col justify-between p-3 border border-slate-700/60" id="uht-schematic">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <Flame className="w-4 h-4 text-rose-500 animate-pulse" />
              <span className="text-xs text-slate-300 font-medium">超高温传热环片</span>
            </div>
            <span className="text-[10px] bg-rose-500/10 text-rose-400 px-1.5 py-0.5 rounded font-mono border border-rose-500/20">高温高温</span>
          </div>

          <div className="w-full bg-slate-800 rounded-full h-4 relative overflow-hidden flex items-center px-1">
            <div 
              className="bg-gradient-to-r from-amber-500 to-rose-600 h-2.5 rounded-full transition-all duration-700" 
              style={{ width: `${percent}%` }}
            />
            <span className="absolute right-2 text-[9px] text-slate-300 font-mono">{temp}°C</span>
          </div>

          <div className="flex justify-between text-[11px] text-slate-400 font-mono">
            <span>流速: {line.sensors.inflowRate} L/h</span>
            <span>蒸汽压: {line.sensors.steamPressure} Bar</span>
          </div>
        </div>
      );
    }

    if (line.id === "line-3") {
      // Filling Machine
      return (
        <div className="h-28 bg-slate-900 rounded-lg overflow-hidden flex flex-col justify-between p-3 border border-slate-700/60" id="filling-schematic">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1">
              <Droplet className="w-3.5 h-3.5 text-blue-400 animate-bounce" />
              <span className="text-xs text-slate-300">无菌重力灌配嘴</span>
            </div>
            <span className="text-[10px] text-emerald-400 font-mono">封盖率: {line.sensors.cappingSuccessRate}%</span>
          </div>

          {/* Animated Bottling Row */}
          <div className="flex items-end justify-around h-10 border-b border-slate-700 pt-1">
            <div className="w-4 h-7 bg-sky-500/20 border border-sky-400/40 rounded-t flex flex-col justify-end">
              <div className="bg-sky-400/80 h-3 rounded-b-sm animate-pulse" />
            </div>
            <div className="w-4 h-7 bg-sky-500/20 border border-sky-400/40 rounded-t flex flex-col justify-end">
              <div className="bg-sky-400/80 h-4.5 rounded-b-sm animate-pulse" />
            </div>
            <div className="w-4 h-7 bg-sky-500/30 border border-sky-400/60 rounded-t flex flex-col justify-end animate-bounce">
              <div className="bg-sky-400 h-5 rounded-b-sm" />
            </div>
            <div className="w-4 h-7 bg-sky-500/20 border border-sky-400/40 rounded-t flex flex-col justify-end">
              <div className="bg-sky-400/80 h-5.5 rounded-b-sm" />
            </div>
          </div>

          <div className="flex justify-between text-[11px] text-slate-400 font-mono">
            <span>机组负荷: {line.sensors.actualSpeed} BPM</span>
            <span>真空压: {line.sensors.vacuumDetection} Bar</span>
          </div>
        </div>
      );
    }

    // Default packing Line 4
    return (
      <div className="h-28 bg-slate-900 rounded-lg overflow-hidden flex flex-col justify-between p-3 border border-slate-700/60" id="packing-schematic">
        <div className="flex items-center justify-between text-xs">
          <span className="text-slate-300">箱装成线系统</span>
          <span className="text-rose-400 font-mono font-bold">残次拦截: {line.sensors.rejectsCount}瓶</span>
        </div>

        <div className="relative w-full h-8 bg-slate-800 rounded flex items-center justify-center border-t border-b border-slate-700 overflow-hidden">
          {/* Conveyor grid moving effect */}
          <div className="absolute inset-0 flex items-center justify-around opacity-40 animate-pulse">
            <span className="text-slate-500">|</span>
            <span className="text-slate-500">|</span>
            <span className="text-slate-500">|</span>
            <span className="text-slate-500">|</span>
          </div>
          <span className="z-10 text-[10px] text-slate-300 font-mono bg-slate-950 px-2 py-0.5 rounded border border-slate-700">
            传送速率 {line.controls.conveyorSpeed} m/s
          </span>
        </div>

        <div className="flex justify-between text-[11px] text-slate-400 font-mono">
          <span>装箱效率: {line.sensors.boxingRate} 箱/分</span>
          <span>喷码质检率: {line.sensors.labelingAccuracy}%</span>
        </div>
      </div>
    );
  };

  const getStatusBadge = () => {
    switch (line.status) {
      case "Running":
        return <span className="inline-flex items-center gap-1 text-[11px] font-medium bg-emerald-500/10 text-emerald-400 px-2.5 py-1 rounded-full border border-emerald-500/20"><span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping-slow" />正常生产</span>;
      case "Standby":
        return <span className="inline-flex items-center gap-1 text-[11px] font-medium bg-amber-500/10 text-amber-400 px-2.5 py-1 rounded-full border border-amber-500/20">待机调试</span>;
      case "Maintenance":
        return <span className="inline-flex items-center gap-1 text-[11px] font-medium bg-blue-500/10 text-blue-400 px-2.5 py-1 rounded-full border border-blue-500/20">设备维保</span>;
      default:
        return <span className="inline-flex items-center gap-1 text-[11px] font-medium bg-rose-500/10 text-rose-400 px-2.5 py-1 rounded-full border border-rose-500/20">传感器异常</span>;
    }
  };

  return (
    <div className="bg-slate-800/90 rounded-2xl border border-slate-700/60 p-4 shadow-xl transition-all duration-300 hover:shadow-cyan-950/20 flex flex-col justify-between" id={`linecard-${line.id}`}>
      {/* Header */}
      <div>
        <div className="flex justify-between items-start gap-2 mb-2">
          <div className="flex items-center gap-2">
            <div className={`p-2 rounded-xl ${line.status === 'Running' ? 'bg-cyan-500/10 text-cyan-400' : 'bg-slate-700 text-slate-400'}`}>
              <Cpu className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-100 line-clamp-1">{line.name}</h3>
              <p className="text-[10px] text-slate-400 font-mono italic">#{line.id.toUpperCase()}</p>
            </div>
          </div>
          {getStatusBadge()}
        </div>

        {/* Visual telemetry */}
        <div className="my-3">
          {renderVisualSchematic()}
        </div>
      </div>

      {/* Adjust console slider/controls panel */}
      <div className="mt-2 pt-3 border-t border-slate-700/50">
        {isAdjusting ? (
          <div className="space-y-3 bg-slate-900/60 p-3 rounded-xl border border-slate-700">
            <div className="text-xs font-bold text-slate-300 flex items-center justify-between">
              <span>🎚️ 核心自控参数调节</span>
              <button onClick={() => setIsAdjusting(false)} className="text-[10px] text-rose-400 hover:underline">取消</button>
            </div>
            
            {/* Logic variables mapper */}
            {line.id === "line-1" && (
              <div className="space-y-2">
                <div>
                  <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                    <span>搅拌电机频率 (RPM)</span>
                    <span className="font-mono text-cyan-400">{sliderValues.stirringSpeed} U/min</span>
                  </div>
                  <input 
                    type="range" 
                    min="100" 
                    max="600" 
                    value={sliderValues.stirringSpeed || 300} 
                    onChange={(e) => handleSliderChange("stirringSpeed", parseInt(e.target.value))}
                    className="w-full accent-cyan-400 cursor-pointer h-1.5 bg-slate-700 rounded-lg"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                    <span>物料冷却靶温 (°C)</span>
                    <span className="font-mono text-cyan-400">{sliderValues.coolingTemp}°C</span>
                  </div>
                  <input 
                    type="range" 
                    min="4" 
                    max="25" 
                    step="0.5"
                    value={sliderValues.coolingTemp || 15} 
                    onChange={(e) => handleSliderChange("coolingTemp", parseFloat(e.target.value))}
                    className="w-full accent-cyan-400 cursor-pointer h-1.5 bg-slate-700 rounded-lg"
                  />
                </div>
              </div>
            )}

            {line.id === "line-2" && (
              <div className="space-y-2">
                <div>
                  <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                    <span>杀菌极温设限 (°C)</span>
                    <span className="font-mono text-cyan-400">{sliderValues.targetSterTemp}°C</span>
                  </div>
                  <input 
                    type="range" 
                    min="115" 
                    max="142" 
                    step="0.2"
                    value={sliderValues.targetSterTemp || 135} 
                    onChange={(e) => handleSliderChange("targetSterTemp", parseFloat(e.target.value))}
                    className="w-full accent-rose-500 cursor-pointer h-1.5 bg-slate-70s0 rounded-lg"
                  />
                </div>
              </div>
            )}

            {line.id === "line-3" && (
              <div className="space-y-2">
                <div>
                  <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                    <span>灌装机速率限流 (BPM)</span>
                    <span className="font-mono text-cyan-400">{sliderValues.targetSpeed} bpm</span>
                  </div>
                  <input 
                    type="range" 
                    min="100" 
                    max="350" 
                    value={sliderValues.targetSpeed || 200} 
                    onChange={(e) => handleSliderChange("targetSpeed", parseInt(e.target.value))}
                    className="w-full accent-cyan-400 cursor-pointer h-1.5 bg-slate-700 rounded-lg"
                  />
                </div>
              </div>
            )}

            {line.id === "line-4" && (
              <div className="space-y-2">
                <div>
                  <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                    <span>传输伺服调速 (m/s)</span>
                    <span className="font-mono text-cyan-400">{sliderValues.conveyorSpeed} m/s</span>
                  </div>
                  <input 
                    type="range" 
                    min="0.5" 
                    max="2.5" 
                    step="0.1"
                    value={sliderValues.conveyorSpeed || 1} 
                    onChange={(e) => handleSliderChange("conveyorSpeed", parseFloat(e.target.value))}
                    className="w-full accent-cyan-400 cursor-pointer h-1.5 bg-slate-700 rounded-lg"
                  />
                </div>
              </div>
            )}

            <button 
              onClick={submitAdjustment}
              className="w-full py-1.5 text-center text-xs font-semibold bg-cyan-500 text-slate-950 rounded-lg border border-cyan-400/20 active:bg-cyan-600 hover:bg-cyan-400 transition"
            >
              提交参数给PLC自控PLC下发
            </button>
          </div>
        ) : (
          <button 
            onClick={openAdjust}
            className="w-full h-8 flex items-center justify-center gap-1.5 text-xs text-slate-300 font-medium hover:text-cyan-400 hover:bg-slate-700/40 rounded-xl border border-transparent hover:border-slate-700/60 transition active:scale-[0.98]"
          >
            <Settings className="w-3.5 h-3.5" />
            核心PLC下发控制设定
          </button>
        )}
      </div>
    </div>
  );
}

// Custom simple helper inline icon to avoid package import complexities
function StirrerIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M12 2v20M5 12h14" />
      <circle cx="12" cy="12" r="3" fill="currentColor" />
    </svg>
  );
}
