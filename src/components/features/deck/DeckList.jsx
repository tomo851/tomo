import React, { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../../services/db';
import { Book, Edit2, Trash2, FolderOpen } from 'lucide-react';
import styles from './Deck.module.css';
import DeckEditModal from './DeckEditModal';

const DeckList = ({ onSelectDeck }) => {
    const cards = useLiveQuery(() => db.cards.toArray()) || [];
    const [editingDeck, setEditingDeck] = useState(null);

    // Group cards by tag (Deck)
    const decks = cards.reduce((acc, card) => {
        if (card.tags && card.tags.length > 0) {
            card.tags.forEach(tag => {
                if (!acc[tag]) {
                    acc[tag] = { name: tag, count: 0, lastUpdated: card.createdAt };
                }
                acc[tag].count++;
                if (card.createdAt > acc[tag].lastUpdated) {
                    acc[tag].lastUpdated = card.createdAt;
                }
            });
        } else {
            // Uncategorized
            if (!acc['Uncategorized']) {
                acc['Uncategorized'] = { name: '未分類', count: 0, id: 'uncategorized' };
            }
            acc['Uncategorized'].count++;
        }
        return acc;
    }, {});

    const deckList = Object.values(decks);

    const handleRename = async (oldName, newName) => {
        if (!newName.trim() || oldName === newName) {
            setEditingDeck(null);
            return;
        }

        // Find all cards with old tag and update to new tag
        const cardsToUpdate = cards.filter(c => c.tags && c.tags.includes(oldName));

        await db.transaction('rw', db.cards, async () => {
            for (const card of cardsToUpdate) {
                const newTags = card.tags.map(t => t === oldName ? newName : t);
                await db.cards.update(card.id, { tags: newTags });
            }
        });

        setEditingDeck(null);
    };

    const handleDelete = async (deckName) => {
        if (!window.confirm(`「${deckName}」に含まれるカードをすべて削除しますか？\n（他のタグがついているカードは残りますが、このタグは外れます）`)) {
            return;
        }

        const cardsToDelete = cards.filter(c => c.tags && c.tags.includes(deckName));

        await db.transaction('rw', db.cards, async () => {
            for (const card of cardsToDelete) {
                // If it has only this tag, delete the card. If multiple, just remove the tag.
                if (card.tags.length === 1) {
                    await db.cards.delete(card.id);
                } else {
                    const newTags = card.tags.filter(t => t !== deckName);
                    await db.cards.update(card.id, { tags: newTags });
                }
            }
        });
    };

    return (
        <div className={styles.deckGrid}>
            {deckList.map(deck => (
                <div
                    key={deck.name}
                    className={styles.deckCard}
                    onClick={() => onSelectDeck(deck.name)}
                >
                    <div className={styles.deckName}>{deck.name}</div>
                    <div className={styles.deckInfo}>
                        <Book size={16} />
                        {deck.count} 枚のカード
                    </div>
                    {deck.name !== '未分類' && (
                        <div className={styles.deckActions} onClick={e => e.stopPropagation()}>
                            <button
                                className={`${styles.actionBtn} ${styles.editBtn}`}
                                onClick={() => setEditingDeck(deck)}
                                title="名前を変更"
                            >
                                <Edit2 size={16} />
                            </button>
                            <button
                                className={`${styles.actionBtn} ${styles.deleteBtn}`}
                                onClick={() => handleDelete(deck.name)}
                                title="単語帳を削除"
                            >
                                <Trash2 size={16} />
                            </button>
                        </div>
                    )}
                </div>
            ))}
            {deckList.length === 0 && (
                <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '40px', color: 'rgba(255,255,255,0.5)' }}>
                    <FolderOpen size={48} style={{ marginBottom: '10px' }} />
                    <p>単語帳がありません</p>
                </div>
            )}

            {editingDeck && (
                <DeckEditModal
                    isOpen={!!editingDeck}
                    onClose={() => setEditingDeck(null)}
                    currentName={editingDeck.name}
                    onSave={(newName) => handleRename(editingDeck.name, newName)}
                />
            )}
        </div>
    );
};

export default DeckList;
