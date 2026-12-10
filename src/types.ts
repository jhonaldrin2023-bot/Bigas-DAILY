export type Profile = { name: string; mobile: string; barangay: string; farmLocation: string; province: string };
export type Harvest = { date: string; kg: number; sacks: number; pricePerKg: number; quality: string };
export type Field = {
  id: string; name: string; sizeHa: number; variety: string;
  plantingDate: string; expectedHarvest: string; expectedKg?: number; harvest?: Harvest;
};
export type DailyRecord = { id: string; activity: string; date: string; fieldId?: string; materials: string; quantity: string; notes: string };
export type FarmEvent = { id: string; title: string; type: string; date: string };
export type Expense = { id: string; category: string; amount: number; date: string; note: string };
