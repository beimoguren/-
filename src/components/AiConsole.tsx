import React, { useState, useEffect } from "react";
import { Sparkles, Terminal, MessageSquareCode, Paperclip, Send, BrainCircuit, Play, CheckCircle } from "lucide-react";

interface AiConsoleProps {
  onRunAnalysis: (userInput: string) => Promise<string>;
  activeBeverage: string;
}

export default function AiConsole({ onRunAnalysis, activeBeverage }: AiConsoleProps) {
  const [userInput, setUserInput] = useState("");
  const [report, setReport] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);
  const [terminalLogs, setTerminalLogs] = useState<string[]>([]);
  const [logIndex, setLogIndex] = useState(0);

  // Suggested preset industrial questions
  const presetPrompts = [
    {
      title: "🍯 配料糖度优化",
      prompt: `我们正在生产 [${activeBeverage}]，请帮我分析调配罐的糖度(Brix)以及pH传感器，是否需要微调搅拌电机转速或改变辅料补入预设值？`
    },
    {
      title: "⚡ ESG错峰能效方案",
      prompt: "当前的电力和蒸汽瞬时负荷波动，请分析并给出一份如何利用UHT高温段余热交换，并在谷电时段自动加满中转灌水的错峰降本建议？"
    },
    {
      title: "🚨 气体供给不足对策",
      prompt: `车间警报系统警告：二氧化碳库存低于最低安全红线！在原料二氧化碳补给物流车到货前，我们应如何降温、维持何种压力比以保证碳酸起泡口感？`
    }
  ];

  // Simulated professional B-End PLC data convergence feedback logs
  const simulationLogs = [
    "📡 IIoT 边缘网关数据握手成功 (100% 数据归集完毕).",
    "📊 正在采集罐群 [LINE-1] 温度、pH、Brix 变频探针实测曲线...",
    "🌡️ 正在抓取 [LINE-2] 蒸汽背压、瞬时高热交换比及流速系数...",
    "🍾 校验 [LINE-3] 灌装阀脉冲偏差及压盖负压值，并排除泡沫溢出因子...",
    "📦 后包系统 [LINE-4] 废料喷码机高保真排错...",
    "🧠 数据集汇聚完成！正在构建快消行业知识大图模型...",
    "🚀 已通过 Gemini 3.5-Flash 全局寻优核心工业算法，正在输出深度诊断建议报告..."
  ];

  // Dynamic log printing effect on loading
  useEffect(() => {
    let timer: any;
    if (isLoading && logIndex < simulationLogs.length) {
      timer = setTimeout(() => {
        setTerminalLogs(prev => [...prev, simulationLogs[logIndex]]);
        setLogIndex(prev => prev + 1);
      }, 750);
    }
    return () => clearTimeout(timer);
  }, [isLoading, logIndex]);

  const triggerAnalysis = async (text: string) => {
    if (!text.trim()) return;
    setIsLoading(true);
    setTerminalLogs([`🤖 启动 AI 数智大脑专家诊断 - 当前行业: 快消饮品灌装`]);
    setLogIndex(0);
    setReport("");
    
    try {
      const result = await onRunAnalysis(text);
      // Wait slightly to finish terminal display if needed
      setTimeout(() => {
        setReport(result);
        setIsLoading(false);
      }, 3500); // matching simulated steps
    } catch {
      setReport("🤖 系统后台提示：请先在【安全机密Secrets】面板配置有效的 GEMINI_API_KEY。若尚无该环境密钥，本控制中控台将自动回溯备用本地算法为您生成离线仿真诊断建议书。");
      setIsLoading(false);
    }
  };

  const handleSend = () => {
    if (!userInput.trim()) return;
    triggerAnalysis(userInput);
    setUserInput("");
  };

  return (
    <div className="bg-slate-800/90 rounded-2xl border border-slate-700/60 p-5 shadow-xl flex flex-col gap-6" id="ai-advisor-panel">
      {/* Dynamic Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pb-4 border-b border-slate-700/60">
        <div className="flex items-center gap-2.5">
          <div className="p-2.5 bg-cyan-500/10 text-cyan-400 rounded-2xl border border-cyan-400/20 animate-pulse-live">
            <BrainCircuit className="w-5.5 h-5.5 text-cyan-400" />
          </div>
          <div>
            <h3 className="font-bold text-slate-100 flex items-center gap-1.5 text-sm sm:text-base">
              <span>Gemini 3.5 FMCG 数智AI大专家</span>
            </h3>
            <p className="text-xs text-indigo-300">IIoT 工业网关多核传感数据实时自学习</p>
          </div>
        </div>
        <span className="text-[11px] font-mono text-cyan-400 bg-cyan-950 px-2.5 py-1 rounded-full border border-cyan-500/20 flex items-center gap-1">
          ● 专家大脑在线 (已联网)
        </span>
      </div>

      {/* Recommended Fast Access Prompt Buttons */}
      <div>
        <h4 className="text-xs font-semibold text-slate-300 mb-2.5">🎯 推荐智能研判切片 (点击快速测算):</h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {presetPrompts.map((p, idx) => (
            <button
              key={idx}
              onClick={() => triggerAnalysis(p.prompt)}
              disabled={isLoading}
              className="text-left bg-slate-900/40 p-3 rounded-xl border border-slate-700/50 hover:border-cyan-400/50 hover:bg-slate-900/80 transition text-xs leading-relaxed text-slate-300 flex flex-col justify-between h-24 hover:shadow-lg disabled:opacity-50 disabled:pointer-events-none active:scale-[0.98]"
            >
              <strong className="text-cyan-400 font-bold mb-1 block">{p.title}</strong>
              <span className="line-clamp-2 text-slate-400 text-[11px]">{p.prompt}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Core Terminal & Dialogue Viewer */}
      <div className="flex-1 bg-slate-950 rounded-xl border border-slate-800 p-4 min-h-[220px] flex flex-col justify-between" id="terminal-screen">
        {isLoading ? (
          <div className="space-y-2 font-mono text-xs text-cyan-300/90 leading-relaxed overflow-y-auto max-h-[210px]">
            <div className="flex items-center gap-2 text-cyan-400 font-bold border-b border-slate-900 pb-1.5 mb-2">
              <Terminal className="w-4 h-4 animate-spin text-cyan-400" />
              <span>IIoT实时生产线多维网关汇集监控终端</span>
            </div>
            {terminalLogs.map((log, i) => (
              <div key={i} className="flex items-start gap-1 p-0.5 animate-pulse">
                <span className="text-slate-500">{">"}</span>
                <span>{log}</span>
              </div>
            ))}
          </div>
        ) : report ? (
          <div className="overflow-y-auto pr-1 text-slate-200 text-xs sm:text-sm leading-relaxed max-h-[300px]">
            <div className="flex items-center gap-1.5 text-cyan-400 font-bold text-xs border-b border-slate-900 pb-2 mb-3">
              <CheckCircle className="w-4 h-4 text-cyan-400" />
              <span>智能车间优化方案诊断完毕</span>
            </div>
            {/* Render markdown style nicely */}
            <div className="space-y-3 prose prose-invert max-w-none text-slate-300 text-xs sm:text-sm">
              {report.split("\n").map((line, idx) => {
                const cleanLine = line.trim();
                if (cleanLine.startsWith("###")) {
                  return <h4 key={idx} className="text-xs sm:text-sm font-bold text-cyan-400 pt-1 flex items-center gap-1">{cleanLine.replace("###", "")}</h4>;
                }
                if (cleanLine.startsWith("##") || cleanLine.startsWith("#")) {
                  return <h3 key={idx} className="text-sm sm:text-base font-bold text-cyan-400 pt-2 border-b border-slate-800 pb-1">{cleanLine.replace(/#+|#/, "")}</h3>;
                }
                if (cleanLine.startsWith("-") || cleanLine.startsWith("*")) {
                  return <li key={idx} className="ml-4 list-disc text-[11px] sm:text-xs text-slate-300">{cleanLine.substring(1).trim()}</li>;
                }
                if (cleanLine.match(/^\d+\./)) {
                  return <div key={idx} className="pl-2 border-l-2 border-cyan-500/40 text-xs text-slate-300 my-1">{cleanLine}</div>;
                }
                return cleanLine ? <p key={idx} className="text-[11px] sm:text-xs leading-relaxed mb-1.5">{cleanLine}</p> : <div key={idx} className="h-2" />;
              })}
            </div>
          </div>
        ) : (
          <div className="text-slate-500 flex flex-col items-center justify-center p-8 text-center flex-1">
            <MessageSquareCode className="w-12 h-12 text-slate-700 mb-2.5 animate-bounce-slow" />
            <h5 className="text-xs font-bold text-slate-400">数智AI专家大脑待命中</h5>
            <p className="text-[11px] text-slate-500 mt-1 max-w-sm">
              点击上方磁贴，或在下方输入框自由提问本批次灌装阀振动、杀菌回流热压阀控制或出厂口感糖度(Brix)指标，AI将在极短时间内提供排障与节能优化报告。
            </p>
          </div>
        )}
      </div>

      {/* Manual User Input Dialogue */}
      <div className="flex items-center gap-2.5 bg-slate-900/60 p-2 rounded-xl border border-slate-700/50">
        <input
          type="text"
          value={userInput}
          disabled={isLoading}
          onChange={(e) => setUserInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") handleSend();
          }}
          placeholder="✍️ 输入自定义诊断指令，如：检查当前灌装线残次率原因并制定对策"
          className="flex-1 bg-transparent text-xs text-slate-100 placeholder-slate-500 focus:outline-none px-2 py-1.5 py-2 disabled:opacity-50"
        />
        <button
          onClick={handleSend}
          disabled={isLoading || !userInput.trim()}
          className="bg-cyan-500 text-slate-950 px-3 py-1.5 sm:px-4 sm:py-2 rounded-lg text-xs font-semibold flex items-center gap-1 hover:bg-cyan-400 active:scale-95 disabled:opacity-40 disabled:pointer-events-none transition"
        >
          <Send className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">下发</span>
        </button>
      </div>
    </div>
  );
}
