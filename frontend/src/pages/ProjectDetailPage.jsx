import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { StatusBadge } from '../components/SeverityBadge.jsx';
import { api } from '../lib/api.js';

export default function ProjectDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');

  async function loadProject() {
    setLoading(true);
    setError('');
    try {
      setData(await api.getProject(id));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProject();
  }, [id]);

  async function handleUpload(e) {
    e.preventDefault();
    if (!file) {
      setUploadError('Please select a .zip archive.');
      return;
    }
    setUploading(true);
    setUploadError('');
    try {
      const scan = await api.uploadScan(id, file);
      navigate(`/scans/${scan.id}`);
    } catch (err) {
      setUploadError(err.message);
    } finally {
      setUploading(false);
    }
  }

  if (loading) {
    return (
      <div className="alert alert-info">
        <span>Loading project...</span>
        <span className="spinner" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="alert alert-error">
        <span>{error}</span>
        <button className="btn" onClick={loadProject}>Retry</button>
      </div>
    );
  }

  const { project, scans } = data;

  return (
    <div>
      <div className="page-header">
        <div>
          <div style={{ fontSize: 12, marginBottom: 4 }}>
            <Link to="/projects">Projects</Link> / {project.name}
          </div>
          <h1 className="page-title">{project.name}</h1>
          {project.description && <p className="page-subtitle">{project.description}</p>}
        </div>
      </div>

      <div className="card" style={{ marginBottom: 20 }}>
        <div className="card-header">
          <h2 className="card-title">Upload ZIP for Security Scan</h2>
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Max 10 MB (.zip only)</span>
        </div>
        <form onSubmit={handleUpload} className="form-row">
          <div className="field">
            <label className="field-label" htmlFor="zip-file">Source Archive (.zip)</label>
            <input
              id="zip-file"
              type="file"
              accept=".zip,application/zip"
              className="input"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
            />
          </div>
          <button className="btn btn-primary" type="submit" disabled={uploading}>
            {uploading && <span className="spinner" />}
            Start Scan
          </button>
        </form>
        {uploadError && (
          <div className="alert alert-error" style={{ marginTop: 12 }}>
            {uploadError}
          </div>
        )}
      </div>

      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Scan History ({scans.length})</h2>
        </div>
        {scans.length ? (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Archive</th>
                  <th>Size</th>
                  <th>Status</th>
                  <th>Findings</th>
                  <th>Created</th>
                </tr>
              </thead>
              <tbody>
                {scans.map((s) => (
                  <tr key={s.id}>
                    <td>
                      <Link to={`/scans/${s.id}`} className="mono" style={{ fontWeight: 500 }}>
                        {s.original_filename}
                      </Link>
                    </td>
                    <td className="tabular">{(s.zip_size_bytes / 1024).toFixed(1)} KB</td>
                    <td><StatusBadge status={s.status} /></td>
                    <td className="tabular">{s.findings_count}</td>
                    <td style={{ color: 'var(--text-secondary)' }}>
                      {new Date(s.created_at).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty-state">No scans yet. Upload a .zip archive above.</div>
        )}
      </div>
    </div>
  );
}
