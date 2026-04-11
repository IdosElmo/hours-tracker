export interface WorkSession {
  id: string;
  startTime: string; // ISO 8601
  endTime: string;   // ISO 8601
}

export interface DirectAmount {
  id: string;
  label: string;
  amount: number;
}

export interface TrackerData {
  sessions: WorkSession[];
  payRatePerHour: number;
  directAmounts: DirectAmount[];
}

export interface ComputedSummary {
  totalHours: number;
  sessionsPay: number;
  directTotal: number;
  grandTotal: number;
}
