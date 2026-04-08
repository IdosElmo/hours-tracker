import { useState, useEffect, useCallback } from 'react';
import { api } from '../api';
import { TrackerState, WorkSession, DirectAmount, ComputedSummary } from '../types';

const INITIAL_COMPUTED: ComputedSummary = {
  totalHours: 0,
  sessionsPay: 0,
  directTotal: 0,
  grandTotal: 0,
};

const INITIAL_STATE: TrackerState = {
  sessions: [],
  payRatePerHour: 0,
  directAmounts: [],
  computed: INITIAL_COMPUTED,
  loading: true,
  error: null,
};

export function useTracker() {
  const [state, setState] = useState<TrackerState>(INITIAL_STATE);

  const refresh = useCallback(async () => {
    try {
      const result = await api.getState() as {
        sessions: WorkSession[];
        payRatePerHour: number;
        directAmounts: DirectAmount[];
        computed: ComputedSummary;
      };
      setState({
        sessions: result.sessions,
        payRatePerHour: result.payRatePerHour,
        directAmounts: result.directAmounts,
        computed: result.computed,
        loading: false,
        error: null,
      });
    } catch (err) {
      setState(prev => ({ ...prev, loading: false, error: (err as Error).message }));
    }
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  const addSession = async (startTime: string, endTime: string) => {
    await api.addSession(startTime, endTime);
    await refresh();
  };

  const deleteSession = async (id: string) => {
    await api.deleteSession(id);
    await refresh();
  };

  const updatePayRate = async (payRatePerHour: number) => {
    await api.updatePayRate(payRatePerHour);
    await refresh();
  };

  const addDirectAmount = async (label: string, amount: number) => {
    await api.addDirectAmount(label, amount);
    await refresh();
  };

  const deleteDirectAmount = async (id: string) => {
    await api.deleteDirectAmount(id);
    await refresh();
  };

  return {
    ...state,
    addSession,
    deleteSession,
    updatePayRate,
    addDirectAmount,
    deleteDirectAmount,
  };
}
