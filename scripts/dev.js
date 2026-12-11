import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

const apiProc = spawn(process.execPath, ['--watch', 'src/index.js'], {
  cwd: path.join(rootDir, 'server'),
  stdio: 'inherit',
});

const webProc = spawn(process.execPath, ['node_modules/vite/bin/vite.js'], {
  cwd: path.join(rootDir, 'client'),
  stdio: 'inherit',
});

function shutdown(signal) {
  apiProc.kill(signal);
  webProc.kill(signal);
  process.exit(0);
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

apiProc.on('exit', (code) => {
  if (code !== null && code !== 0) {
    webProc.kill();
    process.exit(code);
  }
});

webProc.on('exit', (code) => {
  if (code !== null && code !== 0) {
    apiProc.kill();
    process.exit(code);
  }
});
