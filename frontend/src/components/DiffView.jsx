export default function DiffView({ originalCode, fixedCode }) {
  return (
    <div className="diff-grid">
      <div className="diff-box">
        <div className="diff-box-header">Original Code (Redacted, Read-Only)</div>
        <pre className="diff-pre-removed">{originalCode || '// No snippet available'}</pre>
      </div>
      <div className="diff-box">
        <div className="diff-box-header">Suggested Fix (Read-Only)</div>
        <pre className="diff-pre-added">{fixedCode || '// No fix suggested'}</pre>
      </div>
    </div>
  );
}
