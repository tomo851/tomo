import { db } from './db';

/**
 * Export all data to a JSON object
 */
export const exportData = async () => {
    try {
        const subjects = await db.subjects.toArray();
        const cards = await db.cards.toArray();
        const studyLogs = await db.studyLogs.toArray();
        const relations = await db.relations.toArray();

        const data = {
            version: 1,
            timestamp: new Date().toISOString(),
            content: {
                subjects,
                cards,
                studyLogs,
                relations
            }
        };

        return data;
    } catch (error) {
        console.error('Export failed:', error);
        throw error;
    }
};

/**
 * Import data from a JSON object
 * WARNING: This will overwrite existing data
 */
/**
 * Import data from a JSON object
 * WARNING: This will overwrite existing data
 * @param {Object} jsonData - The backup data
 * @param {Function} onProgress - Callback for progress updates (percentage)
 */
export const importData = async (jsonData, onProgress) => {
    try {
        if (!jsonData || !jsonData.content) {
            throw new Error('Invalid data format');
        }

        const { subjects, cards, studyLogs, relations } = jsonData.content;
        const totalItems = (subjects?.length || 0) + (cards?.length || 0) + (studyLogs?.length || 0) + (relations?.length || 0);
        let processedItems = 0;

        const updateProgress = () => {
            if (onProgress) {
                const percentage = Math.round((processedItems / totalItems) * 100);
                onProgress(percentage);
            }
        };

        // Chunk size for batched operations
        const CHUNK_SIZE = 50; // Smaller chunk size to prevent UI freezing on mobile

        const processInChunks = async (table, items) => {
            if (!items || items.length === 0) return;

            for (let i = 0; i < items.length; i += CHUNK_SIZE) {
                const chunk = items.slice(i, i + CHUNK_SIZE);
                await table.bulkAdd(chunk);
                processedItems += chunk.length;
                updateProgress();

                // Allow UI to update
                await new Promise(resolve => setTimeout(resolve, 0));
            }
        };

        // We use a series of transactions or operations. 
        // Note: For massive imports, a single transaction might be too heavy, 
        // but for consistency, we try to keep it safe. 
        // If it still crashes, we might need to drop the transaction wrapper for chunks, 
        // but that risks partial states. 
        // For now, we clear first (one transaction), then add in chunks (separate async ops).
        // This is safer for browser memory than one huge transaction.

        // 1. Clear existing data
        await db.transaction('rw', db.subjects, db.cards, db.studyLogs, db.relations, async () => {
            await db.subjects.clear();
            await db.cards.clear();
            await db.studyLogs.clear();
            await db.relations.clear();
        });

        // 2. Add new data in chunks
        // We do this serially to manage memory and event loop
        await processInChunks(db.subjects, subjects);
        await processInChunks(db.cards, cards);
        await processInChunks(db.studyLogs, studyLogs);
        await processInChunks(db.relations, relations);

        return true;
    } catch (error) {
        console.error('Import failed:', error);
        throw error;
    }
};

/**
 * Trigger file download for exported data
 */
export const downloadBackup = async () => {
    const data = await exportData();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = url;
    a.download = `pharmamaster_backup_${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
};
