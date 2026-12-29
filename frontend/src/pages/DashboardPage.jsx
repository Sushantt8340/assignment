import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { SeverityBadge, StatusBadge } from '../components/SeverityBadge.jsx';
import { api } from '../lib/api.js';

export default function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function loadStats() {
    setLoading(true);
    setError('');
    try {
      setStats(await api.getDashboardStats());
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadStats();
  }, []);

  if (loading) {
    return (
      <div className="alert alert-info">
        <span>Loading dashboard...</span>
        <span className="spinner" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="alert alert-error">
        <span>{error}</span>
        <button className="btn" onClick={loadStats}>Retry</button>
      </div>
    );
  }

  const sev = stats.severity_breakdown || { Error: 0, Warning: 0, Info: 0 };
  const totalSev = (sev.Error || 0) + (sev.Warning || 0) + (sev.Info || 0);
  const pct = (n) => (totalSev > 0 ? `${((n / totalSev) * 100).toFixed(1)}%` : '0%');

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">Security posture across projects and scans</p>
        </div>
        <Link to="/projects" className="btn btn-primary">
          New Scan / Projects
        </Link>
      </div>

      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-label">Total Projects</div>
          <div className="kpi-value">{stats.total_projects}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Total Scans</div>
          <div className="kpi-value">{stats.total_scans}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Completed Scans</div>
          <div className="kpi-value">{stats.completed_scans}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Failed Scans</div>
          <div className="kpi-value">{stats.failed_scans}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Total Vulnerabilities</div>
          <div className="kpi-value">{stats.total_vulnerabilities}</div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Severity Breakdown</h2>
          <span className="tabular" style={{ color: 'var(--text-muted)', fontSize: 12 }}>
            {totalSev} total findings
          </span>
        </div>
        <div className="severity-bar-track">
          <div className="severity-bar-seg-error" style={{ width: pct(sev.Error || 0) }} />
          <div className="severity-bar-seg-warn" style={{ width: pct(sev.Warning || 0) }} />
          <div className="severity-bar-seg-info" style={{ width: pct(sev.Info || 0) }} />
        </div>
        <div className="severity-legend">
          <span className="tabular">Error: <strong>{sev.Error || 0}</strong></span>
          <span className="tabular">Warning: <strong>{sev.Warning || 0}</strong></span>
          <span className="tabular">Info: <strong>{sev.Info || 0}</strong></span>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Recent Scans</h2>
          </div>
          {stats.recent_scans?.length ? (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Project</th>
                    <th>Archive</th>
                    <th>Status</th>
                    <th>Findings</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.recent_scans.map((s) => (
                    <tr key={s.id}>
                      <td><Link to={`/scans/${s.id}`}>{s.project_name}</Link></td>
                      <td className="mono">{s.original_filename}</td>
                      <td><StatusBadge status={s.status} /></td>
                      <td className="tabular">{s.findings_count}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="empty-state">No scans yet. Create a project to upload a ZIP.</div>
          )}
        </div>

        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Recent Findings</h2>
          </div>
          {stats.recent_findings?.length ? (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Severity</th>
                    <th>Finding</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.recent_findings.map((f) => (
                    <tr key={f.id}>
                      <td><SeverityBadge severity={f.severity} /></td>
                      <td>
                        <Link to={`/scans/${f.scan_id}`}>{f.title}</Link>
                        <div className="mono" style={{ color: 'var(--text-muted)' }}>
                          {f.file_path}:{f.line_number}
                        </div>
                      </td>
                      <td><StatusBadge status={f.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="empty-state">No findings recorded yet.</div>
          )}
        </div>
      </div>
    </div>
  );
}
