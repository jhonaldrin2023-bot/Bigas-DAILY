import { daysBetween, today } from './dates';
import { Field } from './types';

export function stageOf(f: Field) {
  if (f.harvest) return { name: 'Harvested', icon: '🌾', progress: 1, daysLeft: 0 };
  const t = today();
  if (daysBetween(t, f.plantingDate) > 0)
    return { name: 'Not yet planted', icon: '🟤', progress: 0, daysLeft: daysBetween(t, f.expectedHarvest) };
  const total = Math.max(1, daysBetween(f.plantingDate, f.expectedHarvest));
  const progress = Math.min(1, Math.max(0, daysBetween(f.plantingDate, t) / total));
  const daysLeft = daysBetween(t, f.expectedHarvest);
  const name = progress < 0.2 ? 'Seedling' : progress < 0.4 ? 'Tillering' : progress < 0.62 ? 'Panicle formation'
    : progress < 0.8 ? 'Flowering' : progress < 1 ? 'Ripening (hinog na)' : 'Ready to harvest';
  const icon = progress < 0.2 ? '🌱' : progress < 0.62 ? '🌿' : progress < 0.8 ? '🌼' : '🌾';
  return { name, icon, progress, daysLeft };
}

export const VARIETIES = ['NSIC Rc222', 'NSIC Rc216', 'NSIC Rc160', 'PSB Rc82', 'Sinandomeng', 'Other'];
export const ACTIVITIES = ['Land preparation', 'Seed selection', 'Seedling preparation', 'Transplanting', 'Fertilizer',
  'Irrigation', 'Pest / disease check', 'Weed control', 'Harvesting', 'Drying / Husking'];
export const EVENT_TYPES: Record<string, string> = {
  Planting: '#78A66A', Irrigation: '#78A66A', Fertilizer: '#D9AC45', Harvest: '#D9AC45',
  'Pest check': '#806044', 'Drying / Husking': '#806044',
};
