import * as fs from 'fs';
import * as path from 'path';
import { TrackerData } from './types';

const DATA_PATH = path.join(__dirname, '../src/data/data.json');

const DEFAULT_DATA: TrackerData = {
  sessions: [],
  payRatePerHour: 0,
  directAmounts: [],
};

export function readData(): TrackerData {
  try {
    const raw = fs.readFileSync(DATA_PATH, 'utf-8');
    return JSON.parse(raw) as TrackerData;
  } catch {
    return { ...DEFAULT_DATA, sessions: [], directAmounts: [] };
  }
}

export function writeData(data: TrackerData): void {
  const dir = path.dirname(DATA_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  fs.writeFileSync(DATA_PATH, JSON.stringify(data, null, 2), 'utf-8');
}
