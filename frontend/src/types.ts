export interface WorkSession {
  id: string;
  startTime: string;
  endTime: string;
}

export interface DirectAmount {
  id: string;
  label: string;
  amount: number;
}

export interface ComputedSummary {
  totalHours: number;
  sessionsPay: number;
  directTotal: number;
  grandTotal: number;
}

export interface TrackerState {
  sessions: WorkSession[];
  payRatePerHour: number;
  directAmounts: DirectAmount[];
  computed: ComputedSummary;
  loading: boolean;
  error: string | null;
}
