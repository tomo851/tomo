import Dexie from 'dexie';

export const db = new Dexie('PharmaMasterDB');

db.version(3).stores({
    subjects: '++id, name',
    cards: '++id, type, *tags, createdAt', // simplified
    studyLogs: '++id, cardId, timestamp, result',
    relations: '++id, fromCardId, toCardId, type',
});

// Seed data
db.on('populate', () => {
    db.subjects.bulkAdd([
        { name: '薬理', color: '#FF5252' },
        { name: '薬剤', color: '#FF4081' },
        { name: '病態', color: '#E040FB' },
        { name: '化学', color: '#7C4DFF' },
        { name: '生物', color: '#536DFE' },
        { name: '物理', color: '#448AFF' },
        { name: '衛生', color: '#40C4FF' },
        { name: '法規', color: '#18FFFF' },
        { name: '実務', color: '#64FFDA' },
    ]);
});
