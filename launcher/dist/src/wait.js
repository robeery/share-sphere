export async function waitForHttpOk(url, opts) {
    const timeoutMs = opts?.timeoutMs ?? 180_000;
    const intervalMs = opts?.intervalMs ?? 1_000;
    const deadline = Date.now() + timeoutMs;
    let lastErr;
    // Node 18+ has global fetch.
    // eslint-disable-next-line no-constant-condition
    while (true) {
        try {
            const res = await fetch(url, { method: 'GET' });
            if (res.ok)
                return;
            lastErr = new Error(`HTTP ${res.status}`);
        }
        catch (e) {
            lastErr = e;
        }
        if (Date.now() > deadline) {
            const msg = lastErr instanceof Error ? lastErr.message : String(lastErr);
            throw new Error(`Timed out waiting for ${url} to become available. Last error: ${msg}`);
        }
        await new Promise((r) => setTimeout(r, intervalMs));
    }
}
