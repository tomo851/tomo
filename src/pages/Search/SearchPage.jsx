import React, { useState } from 'react';
import { db } from '../../services/db';
import { useLiveQuery } from 'dexie-react-hooks';
import { Search as SearchIcon, Tag, Clock } from 'lucide-react';
import styles from './SearchPage.module.css';

const SearchPage = () => {
    const [searchTerm, setSearchTerm] = useState('');

    const searchResults = useLiveQuery(async () => {
        if (!searchTerm.trim()) return [];

        const lowerTerm = searchTerm.toLowerCase();
        return await db.cards
            .filter(card =>
                card.front.toLowerCase().includes(lowerTerm) ||
                card.back.toLowerCase().includes(lowerTerm) ||
                (card.tags && card.tags.some(t => t.toLowerCase().includes(lowerTerm)))
            )
            .toArray();
    }, [searchTerm]) || [];

    return (
        <div className={styles.container}>
            <div className={`${styles.searchBar} glass-panel`}>
                <SearchIcon size={20} className={styles.searchIcon} />
                <input
                    type="text"
                    placeholder="問題文、答え、またはタグで検索..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className={styles.input}
                />
            </div>

            <div className={styles.resultsArea}>
                {searchTerm.trim() === '' ? (
                    <div className={styles.emptyState}>キーワードを入力して検索</div>
                ) : searchResults.length === 0 ? (
                    <div className={styles.emptyState}>一致するカードが見つかりません</div>
                ) : (
                    <div className={styles.cardList}>
                        {searchResults.map(card => (
                            <div key={card.id} className={`${styles.resultCard} glass-panel`}>
                                <div style={{ flex: 1 }}>
                                    <div className={styles.cardFront} style={{ fontWeight: 'bold', fontSize: '1rem', marginBottom: '8px' }}>
                                        {card.front}
                                    </div>
                                    <div style={{
                                        color: 'var(--color-text-sub)',
                                        fontSize: '0.9rem',
                                        marginBottom: '10px',
                                        opacity: 0.8,
                                        whiteSpace: 'pre-wrap'
                                    }}>
                                        {card.back}
                                    </div>
                                    <div className={styles.cardTags}>
                                        {card.tags && card.tags.map(tag => (
                                            <span key={tag} className={styles.tagBadge}>#{tag}</span>
                                        ))}
                                    </div>
                                </div>
                                <div className={styles.cardMeta} style={{ alignSelf: 'flex-end', minWidth: 'fit-content' }}>
                                    <Clock size={12} />
                                    <span>{new Date(card.createdAt).toLocaleDateString()}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default SearchPage;
