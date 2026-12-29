const SEVERITY_CLASS = {
  Error: 'badge badge-error',
  Warning: 'badge badge-warning',
  Info: 'badge badge-info',
};

const STATUS_CLASS = {
  Open: 'badge badge-open',
  Resolved: 'badge badge-resolved',
  Ignored: 'badge badge-ignored',
  Completed: 'badge badge-completed',
  Failed: 'badge badge-error',
  Pending: 'badge badge-pending',
  Running: 'badge badge-running',
};

export function SeverityBadge({ severity }) {
  return (
    <span className={SEVERITY_CLASS[severity] || 'badge badge-info'}>
      {severity || 'Info'}
    </span>
  );
}

export function StatusBadge({ status }) {
  return (
    <span className={STATUS_CLASS[status] || 'badge badge-ignored'}>
      {status || 'Unknown'}
    </span>
  );
}
