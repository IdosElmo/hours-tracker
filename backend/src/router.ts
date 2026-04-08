import { Router, Request, Response } from 'express';
import { randomUUID } from 'crypto';
import { readData, writeData } from './store';
import { TrackerData, ComputedSummary } from './types';

export const router = Router();

function computeSummary(data: TrackerData): ComputedSummary {
  const totalHours = data.sessions.reduce((acc, s) => {
    const ms = new Date(s.endTime).getTime() - new Date(s.startTime).getTime();
    return acc + ms / 3_600_000;
  }, 0);
  const sessionsPay = totalHours * data.payRatePerHour;
  const directTotal = data.directAmounts.reduce((acc, d) => acc + d.amount, 0);
  return { totalHours, sessionsPay, directTotal, grandTotal: sessionsPay + directTotal };
}

// GET /api/state
router.get('/state', (_req: Request, res: Response) => {
  const data = readData();
  res.json({ data: { ...data, computed: computeSummary(data) } });
});

// POST /api/sessions
router.post('/sessions', (req: Request, res: Response) => {
  const { startTime, endTime } = req.body as { startTime?: string; endTime?: string };
  if (!startTime || !endTime) {
    res.status(400).json({ error: 'startTime and endTime are required' });
    return;
  }
  const start = new Date(startTime);
  const end = new Date(endTime);
  if (isNaN(start.getTime()) || isNaN(end.getTime())) {
    res.status(400).json({ error: 'Invalid date format' });
    return;
  }
  if (end <= start) {
    res.status(400).json({ error: 'endTime must be after startTime' });
    return;
  }
  const data = readData();
  const session = { id: randomUUID(), startTime: start.toISOString(), endTime: end.toISOString() };
  data.sessions.push(session);
  writeData(data);
  res.status(201).json({ data: session });
});

// DELETE /api/sessions/:id
router.delete('/sessions/:id', (req: Request, res: Response) => {
  const data = readData();
  const index = data.sessions.findIndex(s => s.id === req.params.id);
  if (index === -1) {
    res.status(404).json({ error: 'Session not found' });
    return;
  }
  data.sessions.splice(index, 1);
  writeData(data);
  res.json({ data: { id: req.params.id } });
});

// PUT /api/pay-rate
router.put('/pay-rate', (req: Request, res: Response) => {
  const { payRatePerHour } = req.body as { payRatePerHour?: unknown };
  if (typeof payRatePerHour !== 'number' || isNaN(payRatePerHour) || payRatePerHour < 0) {
    res.status(400).json({ error: 'payRatePerHour must be a non-negative number' });
    return;
  }
  const data = readData();
  data.payRatePerHour = payRatePerHour;
  writeData(data);
  res.json({ data: { payRatePerHour } });
});

// POST /api/direct-amounts
router.post('/direct-amounts', (req: Request, res: Response) => {
  const { label, amount } = req.body as { label?: unknown; amount?: unknown };
  if (typeof amount !== 'number' || isNaN(amount) || amount <= 0) {
    res.status(400).json({ error: 'amount must be a positive number' });
    return;
  }
  const data = readData();
  const entry = { id: randomUUID(), label: typeof label === 'string' ? label.trim() : '', amount };
  data.directAmounts.push(entry);
  writeData(data);
  res.status(201).json({ data: entry });
});

// DELETE /api/direct-amounts/:id
router.delete('/direct-amounts/:id', (req: Request, res: Response) => {
  const data = readData();
  const index = data.directAmounts.findIndex(d => d.id === req.params.id);
  if (index === -1) {
    res.status(404).json({ error: 'Direct amount not found' });
    return;
  }
  data.directAmounts.splice(index, 1);
  writeData(data);
  res.json({ data: { id: req.params.id } });
});
