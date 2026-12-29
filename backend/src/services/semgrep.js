import { execFile } from 'node:child_process';
import fsSync from 'node:fs';
import fs from 'node:fs/promises';
import path from 'node:path';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);
const SEMGREP_TIMEOUT_MS = 120_000;
const SEMGREP_MAX_BUFFER = 20 * 1024 * 1024;
const SNIPPET_CONTEXT_LINES = 8;

const SEVERITY_MAP = {
  ERROR: 'Error',
  WARNING: 'Warning',
  INFO: 'Info',
};

function formatRuleTitle(ruleId) {
  const last = String(ruleId || 'security-finding').split('.').pop();
  return last
    .replace(/[-_]+/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .slice(0, 255);
}

async function readSnippet(absFilePath, lineNumber) {
  try {
    const content = await fs.readFile(absFilePath, 'utf8');
    const lines = content.split(/\r?\n/);
    const idx = Math.max(0, lineNumber - 1);
    const start = Math.max(0, idx - SNIPPET_CONTEXT_LINES);
    const end = Math.min(lines.length, idx + SNIPPET_CONTEXT_LINES + 1);
    return lines.slice(start, end).join('\n');
  } catch {
    return '';
  }
}

export async function runSemgrep(extractDir) {
  const args = [
    '--json',
    '--metrics=off',
    '--jobs',
    '1',
    '--config',
    'p/javascript',
    '--config',
    'p/nodejs',
    extractDir,
  ];

  const localVenvSemgrep = path.resolve('.venv', 'bin', 'semgrep');
  const semgrepBin =
    process.env.SEMGREP_PATH || (fsSync.existsSync(localVenvSemgrep) ? localVenvSemgrep : 'semgrep');
  const env = { ...process.env };
  if (semgrepBin !== 'semgrep') {
    env.PATH = `${path.dirname(semgrepBin)}${path.delimiter}${env.PATH || ''}`;
  }

  let stdout = '';
  try {
    const res = await execFileAsync(semgrepBin, args, {
      timeout: SEMGREP_TIMEOUT_MS,
      maxBuffer: SEMGREP_MAX_BUFFER,
      env,
    });
    stdout = res.stdout;
  } catch (err) {
    if (err.killed || err.signal === 'SIGTERM') {
      throw new Error('Semgrep scan timed out');
    }
    if (err.code === 'ENOENT') {
      throw new Error('Semgrep binary not found on PATH');
    }
    // Semgrep exits with code 1 when findings are present or minor warnings occur
    if (typeof err.code === 'number' && err.code <= 1 && err.stdout) {
      stdout = err.stdout;
    } else {
      throw new Error(err.stderr || err.message || 'Semgrep execution failed');
    }
  }

  let parsed;
  try {
    parsed = JSON.parse(stdout);
  } catch {
    throw new Error('Semgrep returned invalid JSON output');
  }

  const results = Array.isArray(parsed.results) ? parsed.results : [];
  const findings = [];

  for (const r of results) {
    const rawPath = r.path || '';
    const absPath = path.isAbsolute(rawPath) ? rawPath : path.resolve(extractDir, rawPath);
    const relPath = path.relative(extractDir, absPath).replace(/\\/g, '/').slice(0, 500);
    const lineNumber = Math.max(1, Number(r.start?.line) || 1);
    const rawSeverity = String(r.extra?.severity || 'INFO').toUpperCase();
    const ruleId = String(r.check_id || 'semgrep.finding').slice(0, 255);

    findings.push({
      rule_id: ruleId,
      title: formatRuleTitle(ruleId),
      severity: SEVERITY_MAP[rawSeverity] || 'Info',
      file_path: relPath || 'unknown',
      line_number: lineNumber,
      description: String(r.extra?.message || 'Security issue detected by Semgrep'),
      code_snippet: await readSnippet(absPath, lineNumber),
    });
  }

  return findings;
}
