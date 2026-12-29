import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import AdmZip from 'adm-zip';
import multer from 'multer';

export const MAX_ZIP_BYTES = 10 * 1024 * 1024;
const MAX_UNCOMPRESSED_BYTES = 25 * 1024 * 1024;
const MAX_FILES = 500;

export const upload = multer({
  dest: os.tmpdir(),
  limits: { fileSize: MAX_ZIP_BYTES },
  fileFilter: (_req, file, cb) => {
    const isZip = path.extname(file.originalname).toLowerCase() === '.zip';
    if (!isZip) {
      return cb(Object.assign(new Error('Only .zip files are allowed'), { status: 400 }));
    }
    cb(null, true);
  },
});

function isSymlink(entry) {
  const mode = (entry.header.attr >>> 16) & 0o170000;
  return mode === 0o120000;
}

function shouldSkip(relPath) {
  const parts = relPath.split('/');
  return parts.includes('node_modules') || parts.includes('.git');
}

export async function extractZipSafe(zipPath, extractDir) {
  const resolvedBase = path.resolve(extractDir);
  await fs.mkdir(resolvedBase, { recursive: true });

  const zip = new AdmZip(zipPath);
  const entries = zip.getEntries();
  let fileCount = 0;
  let totalBytes = 0;

  for (const entry of entries) {
    if (isSymlink(entry)) {
      throw new Error(`Rejected symlink in archive: ${entry.entryName}`);
    }

    const relPath = entry.entryName.replace(/\\/g, '/').replace(/^\/+/, '');
    if (!relPath || entry.isDirectory || shouldSkip(relPath)) continue;

    if (path.isAbsolute(entry.entryName) || relPath.split('/').includes('..')) {
      throw new Error(`Unsafe path in archive: ${entry.entryName}`);
    }

    const targetPath = path.resolve(resolvedBase, relPath);
    if (!targetPath.startsWith(resolvedBase + path.sep)) {
      throw new Error(`Zip-slip path rejected: ${entry.entryName}`);
    }

    fileCount += 1;
    if (fileCount > MAX_FILES) {
      throw new Error(`Archive exceeds max file limit (${MAX_FILES})`);
    }

    const data = entry.getData();
    totalBytes += data.length;
    if (totalBytes > MAX_UNCOMPRESSED_BYTES) {
      throw new Error('Archive exceeds max uncompressed size (25 MB)');
    }

    await fs.mkdir(path.dirname(targetPath), { recursive: true });
    await fs.writeFile(targetPath, data);
  }
}

export async function cleanupPaths(...paths) {
  await Promise.all(
    paths.filter(Boolean).map((p) => fs.rm(p, { recursive: true, force: true }).catch(() => {}))
  );
}
