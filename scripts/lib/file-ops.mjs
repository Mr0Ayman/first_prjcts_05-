import fs from 'fs';
import path from 'path';

export function safeCopyFileSync(src, dest, retries = 10) {
  for (let i = 0; i < retries; i++) {
    try {
      return fs.copyFileSync(src, dest);
    } catch (err) {
      if (i === retries - 1) throw err;
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 150);
    }
  }
}

export function safeWriteFileSync(file, data, retries = 10) {
  for (let i = 0; i < retries; i++) {
    try {
      return fs.writeFileSync(file, data);
    } catch (err) {
      if (i === retries - 1) throw err;
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 150);
    }
  }
}

// Copy directory recursively
export function copyDirSync(src, dest) {
  if (!fs.existsSync(src)) return;
  fs.mkdirSync(dest, { recursive: true });
  const entries = fs.readdirSync(src, { withFileTypes: true });
  for (const entry of entries) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDirSync(srcPath, destPath);
    } else {
      safeCopyFileSync(srcPath, destPath);
    }
  }
}
