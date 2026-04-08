import { WorkSession } from '../types';

interface Props {
  sessions: WorkSession[];
  onDelete: (id: string) => Promise<void>;
}

function formatDuration(startTime: string, endTime: string): string {
  const ms = new Date(endTime).getTime() - new Date(startTime).getTime();
  const totalMinutes = Math.floor(ms / 60_000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return `${hours}h ${minutes.toString().padStart(2, '0')}m`;
}

function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

export function SessionList({ sessions, onDelete }: Props) {
  if (sessions.length === 0) {
    return (
      <div className="card">
        <h2>Work Sessions</h2>
        <p className="empty">No sessions yet. Add one above.</p>
      </div>
    );
  }

  return (
    <div className="card">
      <h2>Work Sessions</h2>
      <table>
        <thead>
          <tr>
            <th>Start</th>
            <th>End</th>
            <th>Duration</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {sessions.map(s => (
            <tr key={s.id}>
              <td>{formatDateTime(s.startTime)}</td>
              <td>{formatDateTime(s.endTime)}</td>
              <td className="duration">{formatDuration(s.startTime, s.endTime)}</td>
              <td>
                <button
                  className="btn-delete"
                  onClick={() => onDelete(s.id)}
                  title="Remove session"
                >
                  &times;
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
