import { useState, FormEvent } from 'react';

interface Props {
  onAdd: (startTime: string, endTime: string) => Promise<void>;
}

export function SessionForm({ onAdd }: Props) {
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (!start || !end) {
      setError('Both start and end times are required.');
      return;
    }
    if (new Date(end) <= new Date(start)) {
      setError('End time must be after start time.');
      return;
    }
    setLoading(true);
    try {
      await onAdd(new Date(start).toISOString(), new Date(end).toISOString());
      setStart('');
      setEnd('');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="card" onSubmit={handleSubmit}>
      <h2>Add Work Session</h2>
      <div className="form-row">
        <label>
          Start
          <input
            type="datetime-local"
            value={start}
            onChange={e => setStart(e.target.value)}
            required
          />
        </label>
        <label>
          End
          <input
            type="datetime-local"
            value={end}
            onChange={e => setEnd(e.target.value)}
            required
          />
        </label>
        <button type="submit" disabled={loading}>
          {loading ? 'Adding…' : 'Add Session'}
        </button>
      </div>
      {error && <p className="error">{error}</p>}
    </form>
  );
}
