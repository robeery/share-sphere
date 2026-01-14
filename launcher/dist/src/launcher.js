import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';
import open from 'open';
import { composeDown, composeLogs, composeUp, ensureDockerRunning } from './docker.js';
import { waitForHttpOk } from './wait.js';
// ESM-safe __dirname
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
function findRepoRoot() {
    // 1) Explicit override for packaged apps
    const home = process.env.SHARESPHERE_HOME;
    if (home && fs.existsSync(path.join(home, 'docker-compose.yml'))) {
        return home;
    }
    // 2) If user launched from repo root, use cwd
    const cwd = process.cwd();
    if (fs.existsSync(path.join(cwd, 'docker-compose.yml'))) {
        return cwd;
    }
    // 3) Dev fallback: dist/src -> dist -> launcher -> repo root
    return path.resolve(__dirname, '..', '..', '..');
}
function getRepoRoot() {
    return findRepoRoot();
}
function getComposeFile() {
    // Keep using existing repo docker-compose.yml
    return path.join(getRepoRoot(), 'docker-compose.yml');
}
function getUiUrl() {
    return process.env.SHARESPHERE_URL || 'http://localhost:4200';
}
function getProjectName() {
    return process.env.COMPOSE_PROJECT_NAME || 'sharesphere';
}
function usage() {
    // eslint-disable-next-line no-console
    console.log('Usage: sharesphere-launcher <start|stop|logs|status>');
}
async function main() {
    const cmd = (process.argv[2] || 'start');
    const composeFile = getComposeFile();
    const projectName = getProjectName();
    if (!['start', 'stop', 'logs', 'status'].includes(cmd)) {
        usage();
        process.exit(1);
    }
    if (cmd === 'start') {
        await ensureDockerRunning();
        await composeUp({ composeFile, projectName });
        const uiUrl = getUiUrl();
        await waitForHttpOk(uiUrl, { timeoutMs: 180_000, intervalMs: 1_000 });
        await open(uiUrl);
        return;
    }
    if (cmd === 'stop') {
        await ensureDockerRunning();
        await composeDown({ composeFile, projectName });
        return;
    }
    if (cmd === 'logs') {
        await ensureDockerRunning();
        await composeLogs({ composeFile, projectName, tail: 200 });
        return;
    }
    if (cmd === 'status') {
        await ensureDockerRunning();
        // Simple status: rely on docker compose ps
        const { execa } = await import('execa');
        const { getComposeBinary } = await import('./docker.js');
        const bin = await getComposeBinary();
        const args = [...bin.argsPrefix, '-f', composeFile, '-p', projectName, 'ps'];
        await execa(bin.cmd, args, { stdio: 'inherit' });
    }
}
main().catch((err) => {
    // eslint-disable-next-line no-console
    console.error(err instanceof Error ? err.message : err);
    process.exit(1);
});
