import React, { useState } from 'react';
import { db } from '../../services/db';
import { useLiveQuery } from 'dexie-react-hooks';
import { Trash2, Edit3, BookOpen, Plus } from 'lucide-react';
import styles from './LibraryPage.module.css';
import AddCardModal from '../../components/features/cards/AddCardModal';
import EditCardModal from '../../components/features/cards/EditCardModal';
import ConfirmModal from '../../components/common/ConfirmModal';

const LibraryPage = () => {
    const cards = useLiveQuery(() => db.cards.orderBy('createdAt').reverse().toArray()) || [];
    const [isAddCardModalOpen, setIsAddCardModalOpen] = useState(false);
    const [editingCard, setEditingCard] = useState(null);
    const [isDeleteAllModalOpen, setIsDeleteAllModalOpen] = useState(false);

    const handleDelete = async (id) => {
        // No confirmation for single card delete as requested
        await db.cards.delete(id);
    };

    const handleDeleteAll = async () => {
        await db.cards.clear();
        setIsDeleteAllModalOpen(false);
    };

    return (
        <div className={styles.container}>
            <header className={styles.header} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <h2 className="text-gradient">全カード一覧 ({cards.length})</h2>
                <div style={{ display: 'flex', gap: '10px' }}>
                    <button
                        onClick={() => setIsAddCardModalOpen(true)}
                        style={{
                            background: 'rgba(0, 198, 255, 0.1)',
                            color: '#00C6FF',
                            border: '1px solid currentColor',
                            padding: '8px 16px',
                            borderRadius: '20px',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px',
                            fontSize: '0.85rem',
                            fontWeight: 'bold'
                        }}
                    >
                        <Plus size={16} />
                        手動追加
                    </button>
                    {cards.length > 0 && (
                        <button
                            onClick={() => setIsDeleteAllModalOpen(true)}
                            style={{
                                background: 'rgba(255, 23, 68, 0.1)',
                                color: '#FF1744',
                                border: '1px solid currentColor',
                                padding: '8px 16px',
                                borderRadius: '20px',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '6px',
                                fontSize: '0.85rem',
                                fontWeight: 'bold',
                                transition: 'all 0.2s'
                            }}
                        >
                            <Trash2 size={16} />
                            全て削除
                        </button>
                    )}
                </div>
            </header>

            <div className={styles.scrollArea}>
                {cards.length === 0 ? (
                    <div className={styles.emptyState}>
                        <BookOpen size={48} className={styles.emptyIcon} />
                        <p>まだカードが登録されていません</p>
                    </div>
                ) : (
                    <div className={styles.grid}>
                        {cards.map(card => (
                            <div key={card.id} className={`${styles.card} glass-panel`}>
                                <div className={styles.content}>
                                    <div className={styles.front} style={{ fontWeight: 'bold' }}>{card.front}</div>
                                    <div className={styles.back} style={{
                                        color: 'var(--color-text-sub)',
                                        fontSize: '0.9rem',
                                        marginTop: '4px',
                                        opacity: 0.8
                                    }}>
                                        {card.back}
                                    </div>
                                    <div className={styles.tags}>
                                        {card.tags && card.tags.map(tag => (
                                            <span key={tag} className={styles.tag}>#{tag}</span>
                                        ))}
                                    </div>
                                </div>
                                <div className={styles.actions}>
                                    <button
                                        className={styles.editBtn}
                                        onClick={() => setEditingCard(card)}
                                        style={{
                                            background: 'none', border: 'none', cursor: 'pointer',
                                            color: '#40C4FF', marginRight: '8px', padding: '5px'
                                        }}
                                        title="編集"
                                    >
                                        <Edit3 size={18} />
                                    </button>
                                    <button className={styles.deleteBtn} onClick={() => handleDelete(card.id)}>
                                        <Trash2 size={18} />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            <AddCardModal
                isOpen={isAddCardModalOpen}
                onClose={() => setIsAddCardModalOpen(false)}
            />
            <EditCardModal
                isOpen={!!editingCard}
                onClose={() => setEditingCard(null)}
                card={editingCard}
            />
            <ConfirmModal
                isOpen={isDeleteAllModalOpen}
                onClose={() => setIsDeleteAllModalOpen(false)}
                onConfirm={handleDeleteAll}
                title="全てのカードを削除"
                message="本当に全てのカードを削除しますか？この操作は取り消せません。"
                type="danger"
            />
        </div>
    );
};

export default LibraryPage;
