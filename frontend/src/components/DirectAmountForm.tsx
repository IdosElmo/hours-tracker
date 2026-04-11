import { useState, FormEvent } from 'react';

interface Props {
  onAdd: (label: string, amount: number) => Promise<void>;
}

export function DirectAmountForm({ onAdd }: Props) {
  const [label, setLabel] = useState('');
  const [amount, setAmount] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    const num = parseFloat(amount);
    if (isNaN(num) || num <= 0) {
      setError('Amount must be a positive number.');
      return;
    }
    setLoading(true);
    try {
      await onAdd(label.trim(), num);
      setLabel('');
      setAmount('');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="card" onSubmit={handleSubmit}>
      <h2>Add Direct Amount</h2>
      <div className="form-row">
        <label>
          Label (optional)
          <input
            type="text"
            placeholder="e.g. Bonus, Expense"
            value={label}
            onChange={e => setLabel(e.target.value)}
          />
        </label>
        <label>
          Amount ($)
          <input
            type="number"
            min="0.01"
            step="0.01"
            placeholder="0.00"
            value={amount}
            onChange={e => setAmount(e.target.value)}
            required
          />
        </label>
        <button type="submit" disabled={loading}>
          {loading ? 'Adding…' : 'Add Amount'}
        </button>
      </div>
      {error && <p className="error">{error}</p>}
    </form>
  );
}
