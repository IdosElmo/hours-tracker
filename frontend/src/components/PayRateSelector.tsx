import { useState, useEffect } from 'react';

interface Props {
  payRatePerHour: number;
  onUpdate: (rate: number) => Promise<void>;
}

export function PayRateSelector({ payRatePerHour, onUpdate }: Props) {
  const [value, setValue] = useState(String(payRatePerHour));

  useEffect(() => {
    setValue(String(payRatePerHour));
  }, [payRatePerHour]);

  const handleBlur = async () => {
    const num = parseFloat(value);
    if (!isNaN(num) && num >= 0 && num !== payRatePerHour) {
      await onUpdate(num);
    } else {
      setValue(String(payRatePerHour));
    }
  };

  return (
    <div className="card pay-rate-card">
      <h2>Hourly Pay Rate</h2>
      <div className="pay-rate-row">
        <span className="currency">$</span>
        <input
          type="number"
          min="0"
          step="0.01"
          value={value}
          onChange={e => setValue(e.target.value)}
          onBlur={handleBlur}
          className="pay-rate-input"
        />
        <span className="per-hour">/ hr</span>
      </div>
    </div>
  );
}
