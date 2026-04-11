import { useTracker } from './hooks/useTracker';
import { SessionForm } from './components/SessionForm';
import { SessionList } from './components/SessionList';
import { PayRateSelector } from './components/PayRateSelector';
import { DirectAmountForm } from './components/DirectAmountForm';
import { Summary } from './components/Summary';

export function App() {
  const tracker = useTracker();

  if (tracker.loading) {
    return <div className="loading">Loading…</div>;
  }

  if (tracker.error) {
    return (
      <div className="loading error">
        Failed to connect to backend: {tracker.error}
      </div>
    );
  }

  return (
    <div className="container">
      <header>
        <h1>Hours Tracker</h1>
      </header>

      <div className="layout">
        <div className="left-col">
          <SessionForm onAdd={tracker.addSession} />
          <SessionList sessions={tracker.sessions} onDelete={tracker.deleteSession} />
          <DirectAmountForm onAdd={tracker.addDirectAmount} />
        </div>

        <div className="right-col">
          <PayRateSelector
            payRatePerHour={tracker.payRatePerHour}
            onUpdate={tracker.updatePayRate}
          />
          <Summary
            computed={tracker.computed}
            payRatePerHour={tracker.payRatePerHour}
            directAmounts={tracker.directAmounts}
            onDeleteDirectAmount={tracker.deleteDirectAmount}
          />
        </div>
      </div>
    </div>
  );
}
