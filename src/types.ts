export interface SensorGroup {
  mixTemp?: number;
  currentPH?: number;
  brixSugar?: number;
  tankLevel?: number;
  actualSterTemp?: number;
  steamPressure?: number;
  inflowRate?: number;
  actualSpeed?: number;
  cappingSuccessRate?: number;
  vacuumDetection?: number;
  fillPrecision?: number;
  boxingRate?: number;
  rejectsCount?: number;
  labelingAccuracy?: number;
}

export interface LineControl {
  stirringSpeed?: number;
  coolingTemp?: number;
  pressureRatio?: number;
  targetSterTemp?: number;
  holdTime?: number;
  targetSpeed?: number;
  fillVolume?: number;
  conveyorSpeed?: number;
}

export interface ProductionLine {
  id: string;
  name: string;
  status: "Running" | "Standby" | "Maintenance" | "Error";
  controls: LineControl;
  sensors: SensorGroup;
}

export interface InventoryItem {
  id: string;
  name: string;
  quantity: number;
  unit: string;
  minThreshold: number;
  status: string;
}

export interface EnergyConsumption {
  electricity: number;
  water: number;
  steam: number;
}

export interface MaintenanceOrder {
  id: string;
  title: string;
  area: string;
  priority: "High" | "Medium" | "Low";
  date: string;
  status: "Pending" | "Ongoing" | "Completed";
  requester: string;
  comment: string;
}

export interface QualityTest {
  id: string;
  time: string;
  parameter: string;
  value: string;
  status: string;
  deviation: string;
}

export interface FactoryState {
  activeBeverage: "Cola" | "OrangeJuice" | "GreenTea" | "YogurtDrink" | string;
  targetBatchVolume: number;
  producedBatchVolume: number;
  batchId: string;
  oee: number;
  energyConsumption: EnergyConsumption;
  inventory: InventoryItem[];
  lines: ProductionLine[];
  maintenanceOrders: MaintenanceOrder[];
  qualityTests: QualityTest[];
}
