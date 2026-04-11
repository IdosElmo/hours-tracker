import { ComputedSummary, DirectAmount } from '../types';

interface Props {
  computed: ComputedSummary;
  payRatePerHour: number;
  directAmounts: DirectAmount[];
  onDeleteDirectAmount: (id: string) => Promise<void>;
}

function fmt(n: number): string {
  return n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function fmtHours(h: number): string {
  const hours = Math.floor(h);
  const minutes = Math.round((h - hours) * 60);
  return `${hours}h ${minutes.toString().padStart(2, '0')}m`;
}

export function Summary({ computed, payRatePerHour, directAmounts, onDeleteDirectAmount }: Props) {
  return (
    <div className="card summary-card">
      <h2>Summary</h2>

      <div className="summary-grid">
        <div className="summary-row">
          <span className="summary-label">Total Hours</span>
          <span className="summary-value">{fmtHours(computed.totalHours)}</span>
        </div>
        <div className="summary-row">
          <span className="summary-label">
            Hours Pay
            {payRatePerHour > 0 && (
              <span className="rate-hint"> @ ${fmt(payRatePerHour)}/hr</span>
            )}
          </span>
          <span className="summary-value">${fmt(computed.sessionsPay)}</span>
        </div>

        {directAmounts.length > 0 && (
          <>
            <div className="summary-row summary-divider">
              <span className="summary-label">Direct Amounts</span>
              <span className="summary-value">${fmt(computed.directTotal)}</span>
            </div>
            <ul className="direct-list">
              {directAmounts.map(d => (
                <li key={d.id} className="direct-item">
                  <span className="direct-label">{d.label || '—'}</span>
                  <span className="direct-amount">${fmt(d.amount)}</span>
                  <button
                    className="btn-delete"
                    onClick={() => onDeleteDirectAmount(d.id)}
                    title="Remove"
                  >
                    &times;
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}

        <div className="summary-row grand-total">
          <span className="summary-label">Grand Total</span>
          <span className="summary-value">${fmt(computed.grandTotal)}</span>
        </div>
      </div>
    </div>
  );
}
