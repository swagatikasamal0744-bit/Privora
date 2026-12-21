
const DB_NAME = "PrivoraVaultDB";
const STORE_NAME = "documents";
const DB_VERSION = 1;

function openVaultDB() {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open(DB_NAME, DB_VERSION);

        request.onupgradeneeded = () => {
            const db = request.result;

            if (!db.objectStoreNames.contains(STORE_NAME)) {
                const store = db.createObjectStore(STORE_NAME, {
                    keyPath: "id",
                });

                store.createIndex("userId", "userId", { unique: false });
            }
        };

        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}

export function getVaultUserId() {
    try {
        const user = JSON.parse(
            localStorage.getItem("privora-current-user") || "null"
        );

        return user?.id || user?.email || null;
    } catch {
        return null;
    }
}

export async function getVaultFiles(userId) {
    if (!userId) return [];

    const db = await openVaultDB();

    return new Promise((resolve, reject) => {
        const transaction = db.transaction(STORE_NAME, "readonly");
        const store = transaction.objectStore(STORE_NAME);
        const request = store.index("userId").getAll(userId);

        request.onsuccess = () => {
            const documents = request.result.map((document) => ({
                ...document,
                file: undefined,
            }));

            resolve(documents.sort(
                (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
            ));
        };

        request.onerror = () => reject(request.error);
        transaction.oncomplete = () => db.close();
    });
}

export async function saveVaultFiles(userId, files) {
    if (!userId) {
        throw new Error("Please log in before adding files to your Vault.");
    }

    const db = await openVaultDB();

    return new Promise((resolve, reject) => {
        const transaction = db.transaction(STORE_NAME, "readwrite");
        const store = transaction.objectStore(STORE_NAME);

        files.forEach((document) => {
            store.put({
                ...document,
                userId,
            });
        });

        transaction.oncomplete = () => {
            db.close();
            resolve(true);
        };

        transaction.onerror = () => {
            db.close();
            reject(transaction.error);
        };

        transaction.onabort = () => {
            db.close();
            reject(transaction.error);
        };
    });
}

export async function deleteVaultFile(userId, documentId) {
    if (!userId) return;

    const db = await openVaultDB();

    return new Promise((resolve, reject) => {
        const transaction = db.transaction(STORE_NAME, "readwrite");
        const store = transaction.objectStore(STORE_NAME);
        const request = store.get(documentId);

        request.onsuccess = () => {
            const document = request.result;

            // Prevent one account from deleting another account's file.
            if (document && document.userId === userId) {
                store.delete(documentId);
            }
        };

        transaction.oncomplete = () => {
            db.close();
            resolve(true);
        };

        transaction.onerror = () => {
            db.close();
            reject(transaction.error);
        };
    });
}
