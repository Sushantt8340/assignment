import { useEffect, useState } from 'react';
import { api } from '../lib/api.js';
import DiffView from './DiffView.jsx';
import { SeverityBadge, StatusBadge } from './SeverityBadge.jsx';

export default function FindingDrawer({ finding, onClose, onStatusUpdated }) {
  const [aiData, setAiData] = useState(null);
  const [loadingAi, setLoadingAi] = useState(false);
  const [explainBusy, setExplainBusy] = useState(false);
  const [fixBusy, setFixBusy] = useState(false);
  const [explainError, setExplainError] = useState(null);
  const [fixError, setFixError] = useState(null);
  const [explainCached, setExplainCached] = useState(false);
  const [fixCached, setFixCached] = useState(false);
  const [statusBusy, setStatusBusy] = useState(false);
  const [statusError, setStatusError] = useState('');

  useEffect(() => {
    if (!finding?.id) return;
    let cancelled = false;
    setAiData(null);
    setExplainError(null);
    setFixError(null);
    setExplainCached(false);
    setFixCached(false);
    setStatusError('');
    setLoadingAi(true);

    api
      .getFindingAi(finding.id)
      .then((res) => {
        if (cancelled) return;
        setAiData(res);
        if (res.explanation) setExplainCached(true);
        if (res.fixed_code) setFixCached(true);
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoadingAi(false);
      });

    return () => {
      cancelled = true;
    };
  }, [finding?.id]);

  if (!finding) return null;

  async function handleStatusChange(e) {
    const nextStatus = e.target.value;
    setStatusBusy(true);
    setStatusError('');
    try {
      const updated = await api.updateFindingStatus(finding.id, nextStatus);
      onStatusUpdated(updated);
    } catch (err) {
      setStatusError(err.message);
    } finally {
      setStatusBusy(false);
    }
  }

  async function handleExplain() {
    setExplainBusy(true);
    setExplainError(null);
    try {
      const res = await api.explainFinding(finding.id);
      setExplainCached(Boolean(res.cached));
      setAiData((prev) => ({ ...(prev || {}), ...res }));
    } catch (err) {
      setExplainError(err);
    } finally {
      setExplainBusy(false);
    }
  }

  async function handleFix() {
    setFixBusy(true);
    setFixError(null);
    try {
      const res = await api.fixFinding(finding.id);
      setFixCached(Boolean(res.cached));
      setAiData((prev) => ({ ...(prev || {}), ...res }));
    } catch (err) {
      setFixError(err);
    } finally {
      setFixBusy(false);
    }
  }

  return (
    <div className="drawer-backdrop" onClick={onClose}>
      <div className="drawer" onClick={(e) => e.stopPropagation()}>
        <div className="card-header" style={{ marginBottom: 0 }}>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
            <SeverityBadge severity={finding.severity} />
            <StatusBadge status={finding.status} />
            <span className="mono" style={{ color: 'var(--text-muted)' }}>
              {finding.rule_id}
            </span>
          </div>
          <button className="btn" onClick={onClose}>
            Close
          </button>
        </div>

        <div>
          <h2 style={{ margin: '0 0 6px', fontSize: 17 }}>{finding.title}</h2>
          <div className="mono" style={{ color: 'var(--text-secondary)' }}>
            {finding.file_path}:{finding.line_number}
          </div>
          {finding.description && (
            <p style={{ margin: '8px 0 0', color: 'var(--text-secondary)' }}>
              {finding.description}
            </p>
          )}
        </div>

        <div className="card" style={{ padding: '12px 14px' }}>
          <div className="form-row" style={{ alignItems: 'center', justifyContent: 'space-between' }}>
            <span className="field-label">Finding Status</span>
            <select
              className="select"
              value={finding.status}
              disabled={statusBusy}
              onChange={handleStatusChange}
            >
              <option value="Open">Open</option>
              <option value="Resolved">Resolved</option>
              <option value="Ignored">Ignored</option>
            </select>
          </div>
          {statusError && (
            <div className="alert alert-error" style={{ marginTop: 8 }}>
              {statusError}
            </div>
          )}
        </div>

        <div>
          <div className="field-label" style={{ marginBottom: 6 }}>
            Flagged Code Snippet
          </div>
          <pre className="code-block">{finding.code_snippet || '// No snippet captured'}</pre>
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button className="btn btn-primary" disabled={explainBusy} onClick={handleExplain}>
            {explainBusy && <span className="spinner" />}
            {aiData?.explanation ? 'View / Refresh Explanation' : 'Explain with AI'}
          </button>
          <button className="btn btn-olive" disabled={fixBusy} onClick={handleFix}>
            {fixBusy && <span className="spinner" />}
            {aiData?.fixed_code ? 'View / Refresh Fix' : 'Suggest Fix'}
          </button>
        </div>

        {loadingAi && (
          <div className="alert alert-info">
            <span>Loading saved AI insights...</span>
            <span className="spinner" />
          </div>
        )}

        {explainError && (
          <div className="alert alert-error">
            <span>
              {explainError.code === 'AI_UNAVAILABLE'
                ? 'AI unavailable right now. Semgrep details remain available.'
                : explainError.message}
            </span>
            <button className="btn" onClick={handleExplain}>
              Retry
            </button>
          </div>
        )}

        {aiData?.explanation && (
          <div className="card">
            <div className="card-header">
              <span className="card-title">AI Vulnerability Explanation</span>
              <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                {explainCached && <span className="badge badge-cached">cached</span>}
                {aiData.model_used && (
                  <span className="mono" style={{ color: 'var(--text-muted)' }}>
                    {aiData.model_used}
                  </span>
                )}
              </div>
            </div>
            <p style={{ margin: '0 0 10px' }}>{aiData.explanation}</p>
            <div style={{ display: 'grid', gap: 8, fontSize: 13 }}>
              <div>
                <strong>Why Dangerous: </strong>
                <span style={{ color: 'var(--text-secondary)' }}>{aiData.why_dangerous}</span>
              </div>
              <div>
                <strong>Exploit Scenario: </strong>
                <span style={{ color: 'var(--text-secondary)' }}>{aiData.exploit_scenario}</span>
              </div>
              <div>
                <strong>Impact: </strong>
                <span style={{ color: 'var(--text-secondary)' }}>{aiData.impact}</span>
              </div>
            </div>
          </div>
        )}

        {fixError && (
          <div className="alert alert-error">
            <span>
              {fixError.code === 'AI_UNAVAILABLE'
                ? 'AI unavailable right now. Semgrep details remain available.'
                : fixError.message}
            </span>
            <button className="btn" onClick={handleFix}>
              Retry
            </button>
          </div>
        )}

        {aiData?.fixed_code && (
          <div className="card">
            <div className="card-header">
              <span className="card-title">AI Suggested Fix</span>
              <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                {fixCached && <span className="badge badge-cached">cached</span>}
                {aiData.model_used && (
                  <span className="mono" style={{ color: 'var(--text-muted)' }}>
                    {aiData.model_used}
                  </span>
                )}
              </div>
            </div>
            {aiData.fix_rationale && (
              <p style={{ margin: '0 0 12px', color: 'var(--text-secondary)' }}>
                {aiData.fix_rationale}
              </p>
            )}
            <DiffView originalCode={aiData.original_code} fixedCode={aiData.fixed_code} />
            <div className="disclaimer" style={{ marginTop: 12 }}>
              AI-generated suggestion — requires human review before applying.
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
