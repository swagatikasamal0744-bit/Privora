
const STORAGE_KEY = "privora-analytics";
const VAULT_KEY = "privora-vault-documents";

export function getAnalytics() {
    try {
        const saved = JSON.parse(
            localStorage.getItem(STORAGE_KEY) || "{}"
        );

        return {
            scans: saved?.scans || [],
            activities: saved?.activities || [],
        };
    } catch {
        return { scans: [], activities: [] };
    }
}

function saveAnalytics(data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    window.dispatchEvent(new Event("privora-analytics-updated"));
}


export function recordScan(scanId, fileName) {
    const data = getAnalytics();

    // Prevent duplicate scan records.
    const existingScan = data.scans.some(
        (scan) => scan.id === scanId
    );

    if (existingScan) return;

    data.scans.push({
        id: scanId,
        fileName,
        scannedAt: new Date().toISOString(),
        detectionCount: 0,
        protected: false,
    });

    // Prevent duplicate activity entries.
    const activityExists = data.activities.some(
        (activity) => activity.id === `scan-${scanId}`
    );

    if (!activityExists) {
        data.activities.unshift({
            id: `scan-${scanId}`,
            description: `Scanned ${fileName}`,
            createdAt: new Date().toISOString(),
        });
    }

    saveAnalytics(data);
}

export function updateScanDetections(scanId, detectionCount) {
    const data = getAnalytics();
    const scan = data.scans.find((item) => item.id === scanId);

    if (!scan) return;

    scan.detectionCount = detectionCount;
    saveAnalytics(data);
}

export function recordProtection(scanId) {
    const data = getAnalytics();
    const scan = data.scans.find((item) => item.id === scanId);

    if (!scan || scan.protected) return;

    scan.protected = true;

    data.activities.unshift({
        id: `protect-${scanId}`,
        description: `Protected ${scan.fileName}`,
        createdAt: new Date().toISOString(),
    });

    saveAnalytics(data);
}

export function getAnalyticsData() {
    return getAnalytics();
}

export function getVaultDocuments() {
    try {
        const saved = JSON.parse(
            localStorage.getItem(VAULT_KEY) || "[]"
        );

        return Array.isArray(saved) ? saved : [];
    } catch {
        return [];
    }
}
