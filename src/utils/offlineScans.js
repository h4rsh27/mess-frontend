const STORAGE_KEY = 'smartmess_offline_scans';

export function readOfflineScans() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
  } catch {
    return [];
  }
}

export function queueOfflineScan(scanPayload) {
  const queue = readOfflineScans();
  queue.push({ ...scanPayload, queuedAt: new Date().toISOString() });
  localStorage.setItem(STORAGE_KEY, JSON.stringify(queue));
}

export function clearOfflineScans() {
  localStorage.removeItem(STORAGE_KEY);
}
