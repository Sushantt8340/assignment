import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { StatusBadge } from '../components/SeverityBadge.jsx';
import { api } from '../lib/api.js';

export default function ProjectsPage() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  async function loadProjects() {
    setLoading(true);
    setError('');
    try {
      setProjects(await api.getProjects());
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProjects();
  }, []);

  async function handleCreate(e) {
    e.preventDefault();
    if (!name.trim()) {
      setFormError('Project name is required.');
      return;
    }
    setSubmitting(true);
    setFormError('');
    try {
      await api.createProject({ name: name.trim(), description: description.trim() });
      setName('');
      setDescription('');
      await loadProjects();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Projects</h1>
          <p className="page-subtitle">Create a project and upload source archives for Semgrep scanning</p>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 20 }}>
        <div className="card-header">
          <h2 className="card-title">Create Project</h2>
        </div>
        <form onSubmit={handleCreate} className="form-row">
          <div className="field">
            <label className="field-label" htmlFor="proj-name">Project Name</label>
            <input
              id="proj-name"
              className="input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Demo API"
              required
            />
          </div>
          <div className="field">
            <label className="field-label" htmlFor="proj-desc">Description</label>
            <input
              id="proj-desc"
              className="input"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Optional service summary"
            />
          </div>
          <button className="btn btn-primary" type="submit" disabled={submitting}>
            {submitting && <span className="spinner" />}
            Create Project
          </button>
        </form>
        {formError && (
          <div className="alert alert-error" style={{ marginTop: 12 }}>
            {formError}
          </div>
        )}
      </div>

      {loading ? (
        <div className="alert alert-info">
          <span>Loading projects...</span>
          <span className="spinner" />
        </div>
      ) : error ? (
        <div className="alert alert-error">
          <span>{error}</span>
          <button className="btn" onClick={loadProjects}>Retry</button>
        </div>
      ) : (
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">All Projects ({projects.length})</h2>
          </div>
          {projects.length ? (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Scans</th>
                    <th>Last Scan</th>
                    <th>Open Findings</th>
                    <th>Created</th>
                  </tr>
                </thead>
                <tbody>
                  {projects.map((p) => (
                    <tr key={p.id}>
                      <td>
                        <Link to={`/projects/${p.id}`} style={{ fontWeight: 500 }}>
                          {p.name}
                        </Link>
                        {p.description && (
                          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                            {p.description}
                          </div>
                        )}
                      </td>
                      <td className="tabular">{p.scan_count}</td>
                      <td>
                        {p.last_scan_status ? (
                          <StatusBadge status={p.last_scan_status} />
                        ) : (
                          <span style={{ color: 'var(--text-muted)' }}>None</span>
                        )}
                      </td>
                      <td className="tabular">{p.open_findings_count}</td>
                      <td style={{ color: 'var(--text-secondary)' }}>
                        {new Date(p.created_at).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="empty-state">No projects yet. Create one above to get started.</div>
          )}
        </div>
      )}
    </div>
  );
}
