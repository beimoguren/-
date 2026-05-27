import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini Client
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

// Mock Database / Factory State
const factoryState = {
  activeBeverage: "Cola", // OrangeJuice, GreenTea, YogurtDrink, Cola
  targetBatchVolume: 50000, // Liters
  producedBatchVolume: 34210, // Liters
  batchId: "BATCH-20260527-04",
  oee: 89.4, // Overal Equipment Effectiveness
  energyConsumption: {
    electricity: 452.8, // kWh per hour
    water: 12.4, // m³ per hour
    steam: 3.2, // Tons per hour
  },
  inventory: [
    { id: "inv-1", name: "浓缩原汁 (Base Juice/Syrup)", quantity: 2400, unit: "kg", minThreshold: 500, status: "Normal" },
    { id: "inv-2", name: "原糖/甜味剂 (Sugar/Sweetener)", quantity: 5100, unit: "kg", minThreshold: 1000, status: "Normal" },
    { id: "inv-3", name: "食品香精添加剂 (Flavorings)", quantity: 380, unit: "kg", minThreshold: 100, status: "Normal" },
    { id: "inv-4", name: "二氧化碳 (CO2 Gas)", quantity: 180, unit: "kg", minThreshold: 300, status: "Low" }, // Low to trigger smart alert!
    { id: "inv-5", name: "高密度聚酯瓶坯 (PET Preforms)", quantity: 120000, unit: "pcs", minThreshold: 20000, status: "Normal" },
    { id: "inv-6", name: "包装标签与纸箱 (Labels & Cartons)", quantity: 85000, unit: "pcs", minThreshold: 15000, status: "Normal" }
  ],
  lines: [
    {
      id: "line-1",
      name: "原料调配混合罐群 (Blend & Mix Tank Group)",
      status: "Running", // Running, Standby, Maintenance, Error
      controls: {
        stirringSpeed: 420, // RPM, range: 0-600
        coolingTemp: 14.5, // °C, range: 4-25
        pressureRatio: 2.1, // Bar, carbonation/mixing pressure
      },
      sensors: {
        mixTemp: 14.8, // °C
        currentPH: 2.8, // standard acidic for soft beverages
        brixSugar: 11.2, // Brix % (percentage of sugar weight in liquid)
        tankLevel: 82.5, // %
      }
    },
    {
      id: "line-2",
      name: "超高温超瞬时杀菌系统 (UHT Sterilizer System)",
      status: "Running",
      controls: {
        targetSterTemp: 137.0, // °C
        holdTime: 4.0, // seconds
      },
      sensors: {
        actualSterTemp: 136.8, // °C
        steamPressure: 3.4, // Bar
        inflowRate: 8500, // Liters/hour
      }
    },
    {
      id: "line-3",
      name: "高速无菌灌装封口机 (Filling & Capping Line)",
      status: "Running",
      controls: {
        targetSpeed: 240, // Bottles per minute (BPM)
        fillVolume: 500, // ml
      },
      sensors: {
        actualSpeed: 238, // BPM
        cappingSuccessRate: 99.94, // %
        vacuumDetection: -0.42, // Bar negative pressure seal
        fillPrecision: 99.85, // %
      }
    },
    {
      id: "line-4",
      name: "自动喷码后包套标线 (Labeling, Packing & Boxing)",
      status: "Running",
      controls: {
        conveyorSpeed: 1.5, // m/s
      },
      sensors: {
        boxingRate: 40, // Cartons/minute
        rejectsCount: 14, // rejected defective bottles in current batch
        labelingAccuracy: 99.75, // %
      }
    }
  ],
  maintenanceOrders: [
    { id: "order-1", title: "杀菌机蒸汽背压阀检修", area: "UHT杀菌区", priority: "High", date: "2026-05-27", status: "Ongoing", requester: "张工", comment: "温度波动比正常偏高0.5℃，在持续监视中。" },
    { id: "order-2", title: "调配罐电机润滑滑油液位补充", area: "调配罐一车间", priority: "Low", date: "2026-05-26", status: "Completed", requester: "李师傅", comment: "已加装润滑油，测试振动正常。" },
    { id: "order-3", title: "二氧化碳供气管路压力二次密封加固", area: "灌装二氧化碳区", priority: "Medium", date: "2026-05-27", status: "Pending", requester: "王质检", comment: "接头有气微漏风险，需在本次批次结束后维护。" }
  ],
  qualityTests: [
    { id: "test-1", time: "12:15", parameter: "糖度 Brix", value: "11.2%", status: "Passed", deviation: "0.0%" },
    { id: "test-2", time: "11:45", parameter: "酸度 pH", value: "2.81", status: "Passed", deviation: "+0.01" },
    { id: "test-3", time: "11:15", parameter: "无菌微量检测", value: "阴性 (0 CFU/ml)", status: "Passed", deviation: "0" },
    { id: "test-4", time: "10:45", parameter: "封盖严密性 (拉力测试)", value: "3.2 N·m", status: "Passed", deviation: "-0.1 N·m" },
    { id: "test-5", time: "10:15", parameter: "灌装净含量", value: "500.4 ml", status: "Passed", deviation: "+0.4 ml" }
  ]
};

// Simulation helper: let variables drift realistically around target range
setInterval(() => {
  // Drift volume
  if (factoryState.producedBatchVolume < factoryState.targetBatchVolume) {
    // 8500 liters/hour = ~2.3 liters/second. Every 5 seconds -> ~11 liters
    factoryState.producedBatchVolume += Math.floor(10 + Math.random() * 5);
    if (factoryState.producedBatchVolume > factoryState.targetBatchVolume) {
      factoryState.producedBatchVolume = factoryState.targetBatchVolume;
    }
  }

  // Drift OEE (88.5 - 91.5)
  factoryState.oee = +(88 + Math.random() * 3).toFixed(1);

  // Drift Energy
  factoryState.energyConsumption.electricity = +(445 + Math.random() * 15).toFixed(1);
  factoryState.energyConsumption.water = +(11.8 + Math.random() * 1.2).toFixed(1);
  factoryState.energyConsumption.steam = +(2.9 + Math.random() * 0.6).toFixed(1);

  // Drift sensors for Line 1 - Blend & Mix
  const l1 = factoryState.lines[0];
  if (l1.status === "Running") {
    l1.sensors.mixTemp = +(l1.controls.coolingTemp + (Math.random() * 0.6 - 0.3)).toFixed(1);
    l1.sensors.currentPH = +(factoryState.activeBeverage === "Cola" ? 2.8 + (Math.random() * 0.04 - 0.02) : 3.5 + (Math.random() * 0.04 - 0.02)).toFixed(2);
    l1.sensors.brixSugar = +(factoryState.activeBeverage === "Cola" ? 11.22 + (Math.random() * 0.1 - 0.05) : 8.5 + (Math.random() * 0.1 - 0.05)).toFixed(1);
    l1.sensors.tankLevel = +(80 + Math.random() * 5).toFixed(1);
  }

  // Drift sensors for Line 2 - UHT
  const l2 = factoryState.lines[1];
  if (l2.status === "Running") {
    l2.sensors.actualSterTemp = +(l2.controls.targetSterTemp + (Math.random() * 0.4 - 0.2)).toFixed(1);
    l2.sensors.steamPressure = +(3.2 + Math.random() * 0.4).toFixed(1);
    l2.sensors.inflowRate = Math.floor(8300 + Math.random() * 400);
  }

  // Drift sensors for Line 3 - Filling
  const l3 = factoryState.lines[2];
  if (l3.status === "Running") {
    l3.sensors.actualSpeed = Math.floor(l3.controls.targetSpeed + (Math.random() * 4 - 2));
    l3.sensors.cappingSuccessRate = +(99.9 + Math.random() * 0.09).toFixed(2);
    l3.sensors.vacuumDetection = +(-0.4 - Math.random() * 0.05).toFixed(2);
  }

  // Drift sensors for Line 4 - Labeling & packing
  const l4 = factoryState.lines[3];
  if (l4.status === "Running") {
    l4.sensors.boxingRate = Math.floor(38 + Math.random() * 4);
    if (Math.random() > 0.8) {
      l4.sensors.rejectsCount += 1;
    }
  }
}, 5000);

// API: Get Factory State
app.get("/api/factory/state", (req, res) => {
  res.json({ factoryState });
});

// API: Setup or Adjust Control Parameter
app.post("/api/factory/control", (req, res) => {
  const { lineId, controls, activeBeverage, targetBatchVolume } = req.body;

  if (activeBeverage) {
    factoryState.activeBeverage = activeBeverage;
    factoryState.producedBatchVolume = 0;
    factoryState.targetBatchVolume = targetBatchVolume || 50000;
    factoryState.batchId = `BATCH-20260527-${Math.floor(10 + Math.random() * 89)}`;
    
    // Adjust inventory slightly based on beverage product switch
    factoryState.inventory.forEach(inv => {
      if (inv.id === "inv-1") inv.quantity = Math.max(inv.minThreshold - 100, inv.quantity - Math.floor(Math.random() * 400 + 100));
      if (inv.id === "inv-2") inv.quantity = Math.max(inv.minThreshold - 200, inv.quantity - Math.floor(Math.random() * 800 + 200));
    });

    return res.json({ success: true, message: `已成功切换生产品种为 [${activeBeverage}]，开辟新批次: ${factoryState.batchId}` });
  }

  const targetLine = factoryState.lines.find(l => l.id === lineId);
  if (!targetLine) {
    return res.status(404).json({ success: false, message: "生产线未找到" });
  }

  if (controls) {
    targetLine.controls = { ...targetLine.controls, ...controls };
    return res.json({ success: true, message: `${targetLine.name} 参数调节成功`, updatedLine: targetLine });
  }

  res.status(400).json({ success: false, message: "无效参数" });
});

// API: Create new maintenance order
app.post("/api/factory/log-order", (req, res) => {
  const { title, area, priority, commenter } = req.body;
  
  if (!title || !area) {
    return res.status(400).json({ success: false, message: "标题与维检区域为必填项" });
  }

  const newOrder = {
    id: `order-${Date.now()}`,
    title,
    area,
    priority: priority || "Medium",
    date: new Date().toISOString().split("T")[0],
    status: "Pending",
    requester: commenter || "掌上中控车间",
    comment: "新提交的数智预警工单。请值班工程师尽快前往确认。"
  };

  factoryState.maintenanceOrders.unshift(newOrder);
  res.json({ success: true, message: "成功上报工单，并触发车间数智化警报播报！", order: newOrder });
});

// API: Gemini Intelligent Analysis and Optimizer
app.post("/api/gemini/analyze", async (req, res) => {
  const { promptContext } = req.body;

  try {
    const formattedData = `
    当前工厂生产品种(Active product): ${factoryState.activeBeverage} (批次号: ${factoryState.batchId})
    总目标灌装额度: ${factoryState.targetBatchVolume} L, 已完成量: ${factoryState.producedBatchVolume} L
    工厂综合稼动率(OEE): ${factoryState.oee}%
    当前时段能耗: 电力 ${factoryState.energyConsumption.electricity} kWh/h, 水耗 ${factoryState.energyConsumption.water} m³/h, 蒸汽耗量 ${factoryState.energyConsumption.steam} t/h
    
    [库存情况]:
    ${factoryState.inventory.map(inv => `- ${inv.name}: 剩余 ${inv.quantity} ${inv.unit} (最低安全水位 ${inv.minThreshold}) -> 状态: ${inv.status}`).join("\n")}
    
    [各工艺线关键传感数据]:
    ${factoryState.lines.map(line => `
    * 生产线ID: ${line.id} | 名称: ${line.name} | 状态: ${line.status}
      - 设定参数控制: ${JSON.stringify(line.controls)}
      - 感应器实时数据: ${JSON.stringify(line.sensors)}
    `).join("\n")}
    
    [用户车间反馈/提问疑问]:
    ${promptContext || "请帮我全局诊断工厂当前的生产线运行状态，特别是在产糖浆混合、杀菌及能耗效率方面，提出针对性的优化及降本方案，用中文清晰解答。"}
    `;

    // Prompt building
    const systemPrompt = `你是一位专门从事快消品(FMCG)饮料行业的数字化工厂制造总监与专家。请根据提供的饮料生产车间的传感器真实时序孪生数据以及用户提问，做出专业的生产效率诊断、能耗分析、配料比参数微调优化、库存极值预警及设备故障预测。
    
    请严格按照如下模块进行中文诊断输出，格式排版清爽，配合图标增加移动端B端APP的可读性：
    1. 🏭【饮料混合与配料诊断】：评估物料罐混合温度、pH、糖度(Brix)是否在合理范围。
    2. 🌡️【杀菌与无菌评估】：对UHT杀菌线设定与流入匹配做能效稳定性诊断。
    3. ⚡【绿色节能降本建言】：分析当前电力与蒸汽能耗，给出如何提升OEE的同时降低配料灌装损耗的方案。
    4. 🚨【异常与库存警报推送】：若CO2气体或其他库存低于安全警戒线，提出合理的物流补给排程和自控设备阀门预开度调整建议。
    
    字数保持在300-500字左右，重点聚焦工业物联网(IIoT)的实时反馈分析，展现极专业的快消轻工行业数智工厂视角。`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: formattedData,
      config: {
        systemInstruction: systemPrompt,
        temperature: 0.7,
      }
    });

    res.json({ success: true, report: response.text });
  } catch (error: any) {
    console.error("Gemini optimization error:", error);
    res.status(500).json({ success: false, error: error.message || "请求智能分析超时，请配置后台GEMINI_API_KEY" });
  }
});


// Serve files in production/development
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Smart Factory Server running on port ${PORT}`);
  });
}

startServer().catch((error) => {
  console.error("Failed to launch Express server:", error);
});
