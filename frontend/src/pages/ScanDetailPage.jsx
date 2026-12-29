import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import FindingDrawer from '../components/FindingDrawer.jsx';
import { SeverityBadge, StatusBadge } from '../components/SeverityBadge.jsx';
import { api } from '../lib/api.js';

export default function ScanDetailPage() {
  const { id } = useParams();
  const [scan, setScan] = useState(null);
  const [findings, setFindings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [severity, setSeverity] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [fileFilter, setFileFilter] = useState('');
  const [selectedFinding, setSelectedFinding] = useState(null);

  const loadFindings = useCallback(async () => {
    try {
      const rows = await api.getScanFindings(id, {
        severity,
        status: statusFilter,
        file: fileFilter.trim(),
      });
      setFindings(rows);
    } catch (err) {
      setError(err.message);
    }
  }, [id, severity, statusFilter, fileFilter]);

  const loadScan = useCallback(async () => {
    try {
      const s = await api.getScan(id);
      setScan(s);
      setError('');
      return s;
    } catch (err) {
      setError(err.message);
      return null;
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    let timer = null;
    let unmounted = false;

    async function init() {
      setLoading(true);
      const s = await loadScan();
      if (unmounted || !s) return;

      if (s.status === 'Pending' || s.status === 'Running') {
        timer = setInterval(async () => {
          const updated = await loadScan();
          if (unmounted || !updated) return;
          if (updated.status === 'Completed' || updated.status === 'Failed') {
            clearInterval(timer);
            timer = null;
            if (updated.status === 'Completed') loadFindings();
          }
        }, 2000);
      } else if (s.status === 'Completed') {
        loadFindings();
      }
    }

    init();
    return () => {
      unmounted = true;
      if (timer) clearInterval(timer);
    };
  }, [id, loadScan, loadFindings]);

  useEffect(() => {
    if (scan?.status === 'Completed') {
      loadFindings();
    }
  }, [scan?.status, loadFindings]);

  function handleStatusUpdated(updated) {
    setFindings((prev) => prev.map((f) => (f.id === updated.id ? { ...f, ...updated } : f)));
    setSelectedFinding((prev) => (prev?.id === updated.id ? { ...prev, ...updated } : prev));
  }

  if (loading && !scan) {
    return (
      <div className="alert alert-info">
        <span>Loading scan...</span>
        <span className="spinner" />
      </div>
    );
  }

  if (error && !scan) {
    return (
      <div className="alert alert-error">
        <span>{error}</span>
        <button className="btn" onClick={loadScan}>Retry</button>
      </div>
    );
  }

  const sevCounts = scan.severity_counts || { Error: 0, Warning: 0, Info: 0 };
  const isPolling = scan.status === 'Pending' || scan.status === 'Running';

  return (
    <div>
      <div className="page-header">
        <div>
          <div style={{ fontSize: 12, marginBottom: 4 }}>
            <Link to="/projects">Projects</Link> / {scan.project_name}
          </div>
          <h1 className="page-title">{scan.original_filename}</h1>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginTop: 6, flexWrap: 'wrap' }}>
            <StatusBadge status={scan.status} />
            <span className="tabular" style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
              {scan.findings_count} findings (Error: {sevCounts.Error || 0}, Warning: {sevCounts.Warning || 0}, Info: {sevCounts.Info || 0})
            </span>
          </div>
        </div>
      </div>

      {isPolling && (
        <div className="alert alert-info" style={{ marginBottom: 16 }}>
          <span>Scan is {scan.status}. Refreshing every 2 seconds...</span>
          <span className="spinner" />
        </div>
      )}

      {scan.status === 'Failed' && (
        <div className="alert alert-error" style={{ marginBottom: 16 }}>
          <span>Scan failed: {scan.error_message || 'Unknown error'}</span>
        </div>
      )}

      {scan.status === 'Completed' && (
        <>
          <div className="card" style={{ marginBottom: 16 }}>
            <div className="form-row">
              <div className="field">
                <label className="field-label" htmlFor="sev-filter">Severity</label>
                <select
                  id="sev-filter"
                  className="select"
                  value={severity}
                  onChange={(e) => setSeverity(e.target.value)}
                >
                  <option value="">All Severities</option>
                  <option value="Error">Error</option>
                  <option value="Warning">Warning</option>
                  <option value="Info">Info</option>
                </select>
              </div>
              <div className="field">
                <label className="field-label" htmlFor="status-filter">Status</label>
                <select
                  id="status-filter"
                  className="select"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="">All Statuses</option>
                  <option value="Open">Open</option>
                  <option value="Resolved">Resolved</option>
                  <option value="Ignored">Ignored</option>
                </select>
              </div>
              <div className="field">
                <label className="field-label" htmlFor="file-filter">File Path</label>
                <input
                  id="file-filter"
                  className="input"
                  value={fileFilter}
                  onChange={(e) => setFileFilter(e.target.value)}
                  placeholder="Filter by file substring..."
                />
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <h2 className="card-title">Findings ({findings.length})</h2>
              <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                Click a finding for AI Explain &amp; Fix
              </span>
            </div>
            {findings.length ? (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Severity</th>
                      <th>Finding</th>
                      <th>Location</th>
                      <th>Status</th>
                      <th>AI</th>
                    </tr>
                  </thead>
                  <tbody>
                    {findings.map((f) => (
                      <tr
                        key={f.id}
                        className="clickable"
                        onClick={() => setSelectedFinding(f)}
                      >
                        <td><SeverityBadge severity={f.severity} /></td>
                        <td>
                          <div style={{ fontWeight: 500 }}>{f.title}</div>
                          <div className="mono" style={{ color: 'var(--text-muted)' }}>
                            {f.rule_id}
                          </div>
                        </td>
                        <td className="mono">{f.file_path}:{f.line_number}</td>
                        <td><StatusBadge status={f.status} /></td>
                        <td style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                          {f.has_ai_explanation || f.has_ai_fix ? 'Cached' : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="empty-state">No findings match the current filters.</div>
            )}
          </div>
        </>
      )}

      <FindingDrawer
        finding={selectedFinding}
        onClose={() => setSelectedFinding(null)}
        onStatusUpdated={handleStatusUpdated}
      />
    </div>
  );
}
